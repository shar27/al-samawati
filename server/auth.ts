import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { type Express } from "express";
import session from "express-session";
import createMemoryStore from "memorystore";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { lookupBusinessByDomain } from "./google-places";

const scryptAsync = promisify(scrypt);
const crypto = {
  hash: async (password: string) => {
    const salt = randomBytes(16).toString("hex");
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${buf.toString("hex")}.${salt}`;
  },
  compare: async (suppliedPassword: string, storedPassword: string) => {
    const [hashedPassword, salt] = storedPassword.split(".");
    const hashedPasswordBuf = Buffer.from(hashedPassword, "hex");
    const suppliedPasswordBuf = (await scryptAsync(
      suppliedPassword,
      salt,
      64
    )) as Buffer;
    return timingSafeEqual(hashedPasswordBuf, suppliedPasswordBuf);
  },
};

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      name: string;
      title: string;
      avatar: string | null;
    }
  }
}

export function setupAuth(app: Express) {
  const MemoryStore = createMemoryStore(session);
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || process.env.REPL_ID || "ummah-connect-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {},
    store: new MemoryStore({
      checkPeriod: 86400000,
    }),
  };

  if (app.get("env") === "production") {
    app.set("trust proxy", 1);
    sessionSettings.cookie = {
      secure: true,
    };
  }

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Local Strategy (email/password)
  passport.use(
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user) {
            return done(null, false, { message: "Incorrect email or password" });
          }
          if (!user.password) {
            return done(null, false, { message: "Please sign in with Google" });
          }
          const isPasswordValid = await crypto.compare(password, user.password);
          if (!isPasswordValid) {
            return done(null, false, { message: "Incorrect email or password" });
          }
          return done(null, {
            id: user.id,
            email: user.email,
            name: user.name,
            title: user.title,
            avatar: user.avatar,
          });
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  // Google OAuth Strategy
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (googleClientId && googleClientSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: googleClientId,
          clientSecret: googleClientSecret,
          callbackURL: "/api/auth/google/callback",
          scope: ["profile", "email"],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(null, false, { message: "No email found in Google profile" });
            }

            // Extract domain from email
            const domain = email.split("@")[1];

            // Check if user exists by Google ID or email
            let user = await storage.getUserByGoogleId(profile.id);
            if (!user) {
              user = await storage.getUserByEmail(email);
            }

            if (user) {
              // Update Google ID if not set
              if (!user.googleId) {
                await storage.updateUser(user.id, { 
                  googleId: profile.id,
                  googleDomain: domain,
                  avatar: profile.photos?.[0]?.value || user.avatar,
                });
              }
              return done(null, {
                id: user.id,
                email: user.email,
                name: user.name,
                title: user.title,
                avatar: user.avatar,
              });
            }

            // New user - try to lookup business info
            let businessInfo: any = {};
            try {
              const business = await lookupBusinessByDomain(domain);
              if (business) {
                businessInfo = {
                  businessName: business.name,
                  businessAddress: business.address,
                  businessPhone: business.phone,
                  businessWebsite: business.website,
                  title: business.name ? `Professional at ${business.name}` : "Professional",
                };
              }
            } catch (err) {
              console.error("Failed to lookup business:", err);
            }

            // Create new user
            const newUser = await storage.createUser({
              email,
              name: profile.displayName || `${profile.name?.givenName || ""} ${profile.name?.familyName || ""}`.trim() || "User",
              title: businessInfo.title || "Professional",
              avatar: profile.photos?.[0]?.value || null,
              googleId: profile.id,
              googleDomain: domain,
              businessName: businessInfo.businessName,
              businessAddress: businessInfo.businessAddress,
              businessPhone: businessInfo.businessPhone,
              businessWebsite: businessInfo.businessWebsite,
              password: null,
            });

            return done(null, {
              id: newUser.id,
              email: newUser.email,
              name: newUser.name,
              title: newUser.title,
              avatar: newUser.avatar,
            });
          } catch (err) {
            return done(err as Error);
          }
        }
      )
    );

    // Google OAuth routes
    app.get("/api/auth/google", passport.authenticate("google", {
      scope: ["profile", "email"],
    }));

    app.get("/api/auth/google/callback",
      passport.authenticate("google", {
        failureRedirect: "/login?error=google_auth_failed",
      }),
      (req, res) => {
        res.redirect("/feed");
      }
    );
  }

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, {
        id: user.id,
        email: user.email,
        name: user.name,
        title: user.title,
        avatar: user.avatar,
      });
    } catch (err) {
      done(err);
    }
  });
}

export { crypto };
