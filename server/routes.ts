import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, crypto } from "./auth";
import passport from "passport";
import { insertUserSchema, insertPostSchema, insertCommentSchema, insertReactionSchema, insertJobSchema, insertJobApplicationSchema, insertSavedJobSchema, insertAdvertiserSchema, insertAdCampaignSchema, insertAdCreativeSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/signup", async (req, res, next) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }

      const { email, password, name, title } = result.data;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await crypto.hash(password);

      // Create user
      const user = await storage.createUser({
        ...result.data,
        password: hashedPassword,
      });

      // Login the user
      req.login({ id: user.id, email: user.email, name: user.name, title: user.title, avatar: user.avatar }, (err) => {
        if (err) return next(err);
        res.json({ id: user.id, email: user.email, name: user.name, title: user.title, avatar: user.avatar });
      });
    } catch (error: any) {
      next(error);
    }
  });

  app.post("/api/auth/login", passport.authenticate("local"), (req, res) => {
    res.json(req.user);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/user", (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Post routes
  app.post("/api/posts", requireAuth, async (req, res, next) => {
    try {
      const result = insertPostSchema.safeParse({
        ...req.body,
        authorId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const post = await storage.createPost(result.data);
      res.json(post);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/posts", async (req, res, next) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const posts = await storage.getPosts(limit, offset);
      res.json(posts);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/posts/:id", async (req, res, next) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/posts/:id", requireAuth, async (req, res, next) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      if (post.authorId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deletePost(req.params.id);
      res.json({ message: "Post deleted" });
    } catch (error) {
      next(error);
    }
  });

  // Comment routes
  app.post("/api/comments", requireAuth, async (req, res, next) => {
    try {
      const result = insertCommentSchema.safeParse({
        ...req.body,
        authorId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const comment = await storage.createComment(result.data);
      res.json(comment);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/posts/:postId/comments", async (req, res, next) => {
    try {
      const comments = await storage.getCommentsByPost(req.params.postId);
      res.json(comments);
    } catch (error) {
      next(error);
    }
  });

  // Reaction routes
  app.post("/api/reactions", requireAuth, async (req, res, next) => {
    try {
      const result = insertReactionSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      // Check if reaction already exists
      const existing = await storage.getUserReaction(result.data.postId, req.user!.id);
      if (existing) {
        // Update reaction type or delete if same
        if (existing.type === result.data.type) {
          await storage.deleteReaction(result.data.postId, req.user!.id);
          return res.json({ message: "Reaction removed" });
        }
        await storage.deleteReaction(result.data.postId, req.user!.id);
      }
      
      const reaction = await storage.createReaction(result.data);
      res.json(reaction);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/posts/:postId/reactions", async (req, res, next) => {
    try {
      const reactions = await storage.getReactionsByPost(req.params.postId);
      res.json(reactions);
    } catch (error) {
      next(error);
    }
  });

  // Job routes
  app.post("/api/jobs", requireAuth, async (req, res, next) => {
    try {
      const result = insertJobSchema.safeParse({
        ...req.body,
        postedById: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const job = await storage.createJob(result.data);
      res.json(job);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/jobs", async (req, res, next) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const jobs = await storage.getJobs(limit, offset);
      res.json(jobs);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/jobs/:id", async (req, res, next) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      next(error);
    }
  });

  // Job Application routes
  app.post("/api/job-applications", requireAuth, async (req, res, next) => {
    try {
      const result = insertJobApplicationSchema.safeParse({
        ...req.body,
        applicantId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const application = await storage.createJobApplication(result.data);
      res.json(application);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/job-applications/applicant/:applicantId", requireAuth, async (req, res, next) => {
    try {
      if (req.params.applicantId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const applications = await storage.getJobApplicationsByApplicant(req.params.applicantId);
      res.json(applications);
    } catch (error) {
      next(error);
    }
  });

  // Saved Jobs routes
  app.post("/api/saved-jobs", requireAuth, async (req, res, next) => {
    try {
      const result = insertSavedJobSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const savedJob = await storage.saveJob(result.data);
      res.json(savedJob);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/saved-jobs", requireAuth, async (req, res, next) => {
    try {
      const savedJobs = await storage.getSavedJobsByUser(req.user!.id);
      res.json(savedJobs);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/saved-jobs/:jobId", requireAuth, async (req, res, next) => {
    try {
      await storage.unsaveJob(req.params.jobId, req.user!.id);
      res.json({ message: "Job unsaved" });
    } catch (error) {
      next(error);
    }
  });

  // Advertiser routes
  app.post("/api/advertisers", requireAuth, async (req, res, next) => {
    try {
      const result = insertAdvertiserSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const advertiser = await storage.createAdvertiser(result.data);
      res.json(advertiser);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/advertisers/me", requireAuth, async (req, res, next) => {
    try {
      const advertiser = await storage.getAdvertiserByUserId(req.user!.id);
      if (!advertiser) {
        return res.status(404).json({ message: "Advertiser profile not found" });
      }
      res.json(advertiser);
    } catch (error) {
      next(error);
    }
  });

  // Ad Campaign routes
  app.post("/api/ad-campaigns", requireAuth, async (req, res, next) => {
    try {
      const advertiser = await storage.getAdvertiserByUserId(req.user!.id);
      if (!advertiser) {
        return res.status(403).json({ message: "You must be an advertiser to create campaigns" });
      }

      const result = insertAdCampaignSchema.safeParse({
        ...req.body,
        advertiserId: advertiser.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const campaign = await storage.createAdCampaign(result.data);
      res.json(campaign);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/ad-campaigns", requireAuth, async (req, res, next) => {
    try {
      const advertiser = await storage.getAdvertiserByUserId(req.user!.id);
      if (!advertiser) {
        return res.status(403).json({ message: "You must be an advertiser" });
      }
      const campaigns = await storage.getAdCampaignsByAdvertiser(advertiser.id);
      res.json(campaigns);
    } catch (error) {
      next(error);
    }
  });

  // Ad Creative routes
  app.post("/api/ad-creatives", requireAuth, async (req, res, next) => {
    try {
      const result = insertAdCreativeSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      // Verify user owns the campaign
      const campaign = await storage.getAdCampaign(result.data.campaignId);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      const advertiser = await storage.getAdvertiser(campaign.advertiserId);
      if (!advertiser || advertiser.userId !== req.user!.id) {
        return res.status(403).json({ message: "You do not own this campaign" });
      }
      
      const creative = await storage.createAdCreative(result.data);
      res.json(creative);
    } catch (error) {
      next(error);
    }
  });

  // Public ads endpoint for feed
  app.get("/api/ads/feed", async (req, res, next) => {
    try {
      const ads = await storage.getActiveAdsForFeed(3);
      res.json(ads);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/ads/sidebar", async (req, res, next) => {
    try {
      const ads = await storage.getActiveAdsForSidebar(2);
      res.json(ads);
    } catch (error) {
      next(error);
    }
  });

  // Track ad impressions and clicks
  app.post("/api/ads/:id/impression", async (req, res, next) => {
    try {
      await storage.recordAdImpression(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ads/:id/click", async (req, res, next) => {
    try {
      await storage.recordAdClick(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  return httpServer;
}
