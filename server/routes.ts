import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, crypto } from "./auth";
import passport from "passport";
import { insertUserSchema, insertPostSchema, insertCommentSchema, insertReactionSchema, insertJobSchema, insertJobApplicationSchema, insertSavedJobSchema, insertAdvertiserSchema, insertAdCampaignSchema, insertAdCreativeSchema, insertMosqueSchema, insertMosqueMembershipSchema, insertFundraisingCampaignSchema, insertDonationSchema, insertImamServiceSchema, insertImamAvailabilitySchema, insertImamBookingSchema, insertImamReviewSchema, insertNotificationSchema, insertListingSchema, insertSavedListingSchema } from "@shared/schema";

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

      if (!password) {
        return res.status(400).json({ message: "Password is required" });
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
      
      // Enrich posts with author info
      const postsWithAuthors = await Promise.all(
        posts.map(async (post) => {
          const author = await storage.getUser(post.authorId);
          return {
            ...post,
            author: author ? { id: author.id, name: author.name, title: author.title, avatar: author.avatar } : null,
          };
        })
      );
      
      res.json(postsWithAuthors);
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
      
      // Create notification for post author
      const post = await storage.getPost(result.data.postId);
      if (post && post.authorId !== req.user!.id) {
        await storage.createNotification({
          userId: post.authorId,
          actorId: req.user!.id,
          type: "comment",
          postId: result.data.postId,
          read: false,
        });
      }
      
      res.json(comment);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/posts/:postId/comments", async (req, res, next) => {
    try {
      const comments = await storage.getCommentsByPost(req.params.postId);
      
      // Enrich comments with author info
      const commentsWithAuthors = await Promise.all(
        comments.map(async (comment) => {
          const author = await storage.getUser(comment.authorId);
          return {
            ...comment,
            author: author ? { id: author.id, name: author.name, title: author.title, avatar: author.avatar } : null,
          };
        })
      );
      
      res.json(commentsWithAuthors);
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
      
      // Create notification for post author
      const post = await storage.getPost(result.data.postId);
      if (post && post.authorId !== req.user!.id) {
        await storage.createNotification({
          userId: post.authorId,
          actorId: req.user!.id,
          type: "like",
          postId: result.data.postId,
          read: false,
        });
      }
      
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

  // Mosque routes
  app.post("/api/mosques", requireAuth, async (req, res, next) => {
    try {
      const result = insertMosqueSchema.safeParse({
        ...req.body,
        adminUserId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const mosque = await storage.createMosque(result.data);
      
      // Auto-create admin membership
      await storage.createMosqueMembership({
        userId: req.user!.id,
        mosqueId: mosque.id,
        role: "admin",
        status: "approved",
      });
      
      res.json(mosque);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/mosques", async (req, res, next) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const mosques = await storage.getMosques(limit, offset);
      res.json(mosques);
    } catch (error) {
      next(error);
    }
  });

  // Search mosques via Google Places API - MUST be before /:id route
  app.get("/api/mosques/search", async (req, res, next) => {
    try {
      const { query } = req.query;
      if (!query) {
        return res.status(400).json({ message: "Query required" });
      }
      
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ message: "Google Places API not configured" });
      }
      
      // Use "mosque near [location]" for better results
      const searchQuery = `mosque near ${query}`;
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      // Log for debugging
      console.log("Google Places API status:", data.status);
      if (data.error_message) {
        console.log("Google Places API error:", data.error_message);
      }
      
      if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
        return res.status(500).json({ message: data.error_message || "Google Places API error", status: data.status });
      }
      
      const mosques = data.results?.map((place: any) => ({
        id: place.place_id,
        name: place.name,
        address: place.formatted_address,
        city: place.formatted_address?.split(",")[1]?.trim() || "",
      })) || [];
      
      res.json(mosques);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/mosques/:id", async (req, res, next) => {
    try {
      const mosque = await storage.getMosque(req.params.id);
      if (!mosque) {
        return res.status(404).json({ message: "Mosque not found" });
      }
      res.json(mosque);
    } catch (error) {
      next(error);
    }
  });

  // Mosque Membership routes
  app.post("/api/mosque-memberships", requireAuth, async (req, res, next) => {
    try {
      const result = insertMosqueMembershipSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
        status: "pending",
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      // Check if already a member
      const existing = await storage.getMosqueMembership(req.user!.id, result.data.mosqueId);
      if (existing) {
        return res.status(400).json({ message: "Already a member or pending" });
      }
      
      const membership = await storage.createMosqueMembership(result.data);
      res.json(membership);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/mosque-memberships/me", requireAuth, async (req, res, next) => {
    try {
      const memberships = await storage.getUserMosqueMemberships(req.user!.id);
      res.json(memberships);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/mosques/:mosqueId/members", async (req, res, next) => {
    try {
      const members = await storage.getMosqueMembers(req.params.mosqueId);
      res.json(members);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/mosque-memberships/:id/status", requireAuth, async (req, res, next) => {
    try {
      const { status, mosqueId } = req.body;
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      // Verify the current user is an admin/imam of this mosque
      const adminMembership = await storage.getMosqueMembership(req.user!.id, mosqueId);
      if (!adminMembership || adminMembership.status !== "approved" || 
          !["admin", "imam"].includes(adminMembership.role)) {
        return res.status(403).json({ message: "Only mosque admins or imams can approve memberships" });
      }
      
      const membership = await storage.updateMembershipStatus(req.params.id, status);
      res.json(membership);
    } catch (error) {
      next(error);
    }
  });

  // Fundraising Campaign routes
  app.post("/api/fundraising-campaigns", requireAuth, async (req, res, next) => {
    try {
      const result = insertFundraisingCampaignSchema.safeParse({
        ...req.body,
        ownerUserId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      // If linking to mosque, verify membership
      if (result.data.mosqueId) {
        const membership = await storage.getMosqueMembership(req.user!.id, result.data.mosqueId);
        if (!membership || membership.status !== "approved") {
          return res.status(403).json({ message: "You must be an approved mosque member to link this campaign" });
        }
      }
      
      const campaign = await storage.createFundraisingCampaign(result.data);
      res.json(campaign);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/fundraising-campaigns", async (req, res, next) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const campaigns = await storage.getFundraisingCampaigns(limit, offset);
      res.json(campaigns);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/fundraising-campaigns/:id", async (req, res, next) => {
    try {
      const campaign = await storage.getFundraisingCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      // Get mosque info if linked
      let mosque = null;
      if (campaign.mosqueId) {
        mosque = await storage.getMosque(campaign.mosqueId);
      }
      
      // Get owner info
      const owner = await storage.getUser(campaign.ownerUserId);
      
      // Get owner's mosque membership if applicable
      let ownerMembership = null;
      if (campaign.mosqueId) {
        ownerMembership = await storage.getMosqueMembership(campaign.ownerUserId, campaign.mosqueId);
      }
      
      res.json({ 
        ...campaign, 
        mosque, 
        owner: owner ? { id: owner.id, name: owner.name, avatar: owner.avatar } : null,
        ownerMembership 
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/fundraising-campaigns/:id/donations", async (req, res, next) => {
    try {
      const donations = await storage.getDonationsByCampaign(req.params.id);
      res.json(donations);
    } catch (error) {
      next(error);
    }
  });

  // Donation routes
  app.post("/api/donations", requireAuth, async (req, res, next) => {
    try {
      const result = insertDonationSchema.safeParse({
        ...req.body,
        donorId: req.body.isAnonymous ? null : req.user!.id,
        status: "completed", // For now, mark as completed (real implementation would use Stripe)
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const donation = await storage.createDonation(result.data);
      
      // Update campaign raised amount
      await storage.updateCampaignRaisedAmount(result.data.campaignId, result.data.amount);
      
      res.json(donation);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/donations/me", requireAuth, async (req, res, next) => {
    try {
      const donations = await storage.getDonationsByDonor(req.user!.id);
      res.json(donations);
    } catch (error) {
      next(error);
    }
  });

  // Conversation routes
  app.get("/api/conversations", requireAuth, async (req, res, next) => {
    try {
      const conversations = await storage.getUserConversations(req.user!.id);
      
      // Enrich with participant info
      const enriched = await Promise.all(
        conversations.map(async (conv) => {
          const otherUserId = conv.participant1Id === req.user!.id 
            ? conv.participant2Id 
            : conv.participant1Id;
          const otherUser = await storage.getUser(otherUserId);
          const messages = await storage.getMessagesByConversation(conv.id);
          const lastMessage = messages[0];
          
          return {
            ...conv,
            otherUser: otherUser ? { id: otherUser.id, name: otherUser.name, avatar: otherUser.avatar, title: otherUser.title } : null,
            lastMessage,
            unreadCount: messages.filter(m => !m.read && m.senderId !== req.user!.id).length,
          };
        })
      );
      
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/conversations/:id/messages", requireAuth, async (req, res, next) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      // Verify user is a participant
      if (conversation.participant1Id !== req.user!.id && conversation.participant2Id !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const messages = await storage.getMessagesByConversation(req.params.id);
      res.json(messages);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/conversations", requireAuth, async (req, res, next) => {
    try {
      const { recipientId } = req.body;
      if (!recipientId) {
        return res.status(400).json({ message: "Recipient ID required" });
      }
      
      // Check if conversation exists
      let conversation = await storage.getConversationByParticipants(req.user!.id, recipientId);
      if (!conversation) {
        conversation = await storage.createConversation({
          participant1Id: req.user!.id,
          participant2Id: recipientId,
        });
      }
      
      res.json(conversation);
    } catch (error) {
      next(error);
    }
  });

  // Users search for starting conversations
  app.get("/api/users/search", requireAuth, async (req, res, next) => {
    try {
      const users = await storage.getUsers(20);
      // Filter out current user and return minimal info
      const filtered = users
        .filter(u => u.id !== req.user!.id)
        .map(u => ({ id: u.id, name: u.name, title: u.title, avatar: u.avatar }));
      res.json(filtered);
    } catch (error) {
      next(error);
    }
  });

  // ==================== IMAM SERVICE ROUTES ====================
  
  // Get all available imam services
  app.get("/api/imam-services", async (req, res, next) => {
    try {
      const services = await storage.getImamServices();
      // Enrich with imam info
      const enriched = await Promise.all(
        services.map(async (service) => {
          const imam = await storage.getUser(service.userId);
          const mosque = service.mosqueId ? await storage.getMosque(service.mosqueId) : null;
          return {
            ...service,
            imam: imam ? { id: imam.id, name: imam.name, avatar: imam.avatar, title: imam.title } : null,
            mosque: mosque ? { id: mosque.id, name: mosque.name, isVerified: mosque.isVerified } : null,
          };
        })
      );
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  // Get a single imam service
  app.get("/api/imam-services/:id", async (req, res, next) => {
    try {
      const service = await storage.getImamService(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      const imam = await storage.getUser(service.userId);
      const mosque = service.mosqueId ? await storage.getMosque(service.mosqueId) : null;
      const availability = await storage.getImamAvailability(service.id);
      const reviews = await storage.getImamReviewsByService(service.id);
      
      // Enrich reviews with reviewer info
      const enrichedReviews = await Promise.all(
        reviews.map(async (review) => {
          const reviewer = await storage.getUser(review.reviewerId);
          return {
            ...review,
            reviewer: reviewer ? { id: reviewer.id, name: reviewer.name, avatar: reviewer.avatar } : null,
          };
        })
      );

      res.json({
        ...service,
        imam: imam ? { id: imam.id, name: imam.name, avatar: imam.avatar, title: imam.title, bio: imam.bio } : null,
        mosque: mosque ? { id: mosque.id, name: mosque.name, isVerified: mosque.isVerified } : null,
        availability,
        reviews: enrichedReviews,
      });
    } catch (error) {
      next(error);
    }
  });

  // Create a new imam service (for imams to offer their services)
  app.post("/api/imam-services", requireAuth, async (req, res, next) => {
    try {
      const result = insertImamServiceSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      const service = await storage.createImamService(result.data);
      res.status(201).json(service);
    } catch (error) {
      next(error);
    }
  });

  // Update imam service
  app.patch("/api/imam-services/:id", requireAuth, async (req, res, next) => {
    try {
      const service = await storage.getImamService(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      if (service.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateImamService(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Get imam's own services
  app.get("/api/imam-services/me/services", requireAuth, async (req, res, next) => {
    try {
      const services = await storage.getImamServicesByUser(req.user!.id);
      res.json(services);
    } catch (error) {
      next(error);
    }
  });

  // Add availability slot
  app.post("/api/imam-services/:id/availability", requireAuth, async (req, res, next) => {
    try {
      const service = await storage.getImamService(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      if (service.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const result = insertImamAvailabilitySchema.safeParse({
        ...req.body,
        serviceId: req.params.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      const availability = await storage.createImamAvailability(result.data);
      res.status(201).json(availability);
    } catch (error) {
      next(error);
    }
  });

  // Get availability for a service
  app.get("/api/imam-services/:id/availability", async (req, res, next) => {
    try {
      const availability = await storage.getImamAvailability(req.params.id);
      res.json(availability);
    } catch (error) {
      next(error);
    }
  });

  // Book an imam consultation
  app.post("/api/imam-bookings", requireAuth, async (req, res, next) => {
    try {
      const service = await storage.getImamService(req.body.serviceId);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      if (!service.isAvailable) {
        return res.status(400).json({ message: "Service is not available" });
      }
      
      const result = insertImamBookingSchema.safeParse({
        ...req.body,
        clientId: req.user!.id,
        duration: service.sessionDuration,
        amount: service.pricePerSession,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const booking = await storage.createImamBooking(result.data);
      res.status(201).json(booking);
    } catch (error) {
      next(error);
    }
  });

  // Get user's bookings as a client
  app.get("/api/imam-bookings/me", requireAuth, async (req, res, next) => {
    try {
      const bookings = await storage.getImamBookingsByClient(req.user!.id);
      // Enrich with service and imam info
      const enriched = await Promise.all(
        bookings.map(async (booking) => {
          const service = await storage.getImamService(booking.serviceId);
          const imam = service ? await storage.getUser(service.userId) : null;
          return {
            ...booking,
            service: service ? { id: service.id, title: service.title, pricePerSession: service.pricePerSession } : null,
            imam: imam ? { id: imam.id, name: imam.name, avatar: imam.avatar } : null,
          };
        })
      );
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  // Get bookings for imam's services
  app.get("/api/imam-bookings/imam", requireAuth, async (req, res, next) => {
    try {
      const services = await storage.getImamServicesByUser(req.user!.id);
      const allBookings = await Promise.all(
        services.map(async (service) => {
          const bookings = await storage.getImamBookingsByService(service.id);
          return Promise.all(
            bookings.map(async (booking) => {
              const client = await storage.getUser(booking.clientId);
              return {
                ...booking,
                service: { id: service.id, title: service.title },
                client: client ? { id: client.id, name: client.name, avatar: client.avatar } : null,
              };
            })
          );
        })
      );
      res.json(allBookings.flat());
    } catch (error) {
      next(error);
    }
  });

  // Update booking status (confirm/cancel)
  app.patch("/api/imam-bookings/:id", requireAuth, async (req, res, next) => {
    try {
      const booking = await storage.getImamBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      // Check if user is the client or the imam
      const service = await storage.getImamService(booking.serviceId);
      const isImam = service?.userId === req.user!.id;
      const isClient = booking.clientId === req.user!.id;
      
      if (!isImam && !isClient) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Only allow certain status updates based on role
      const { status, meetingUrl } = req.body;
      const updates: any = {};
      
      if (isImam && status === "confirmed") {
        updates.status = "confirmed";
        if (meetingUrl) updates.meetingUrl = meetingUrl;
      } else if (isImam && status === "completed") {
        updates.status = "completed";
      } else if (status === "cancelled") {
        updates.status = "cancelled";
      }
      
      const updated = await storage.updateImamBooking(req.params.id, updates);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Submit a review for a completed booking
  app.post("/api/imam-reviews", requireAuth, async (req, res, next) => {
    try {
      const booking = await storage.getImamBooking(req.body.bookingId);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.clientId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      if (booking.status !== "completed") {
        return res.status(400).json({ message: "Can only review completed bookings" });
      }
      
      const result = insertImamReviewSchema.safeParse({
        ...req.body,
        serviceId: booking.serviceId,
        reviewerId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      
      const review = await storage.createImamReview(result.data);
      res.status(201).json(review);
    } catch (error) {
      next(error);
    }
  });

  // ==================== LIVE STREAM ROUTES ====================
  
  // Get all active live streams
  app.get("/api/live-streams", async (req, res, next) => {
    try {
      const streams = await storage.getActiveLiveStreams();
      // Enrich with streamer info
      const enriched = await Promise.all(
        streams.map(async (stream) => {
          const streamer = await storage.getUser(stream.streamerId);
          return {
            ...stream,
            streamer: streamer ? { id: streamer.id, name: streamer.name, avatar: streamer.avatar, title: streamer.title } : null,
          };
        })
      );
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  // Get a single live stream
  app.get("/api/live-streams/:id", async (req, res, next) => {
    try {
      const stream = await storage.getLiveStream(req.params.id);
      if (!stream) {
        return res.status(404).json({ message: "Stream not found" });
      }
      const streamer = await storage.getUser(stream.streamerId);
      res.json({
        ...stream,
        streamer: streamer ? { id: streamer.id, name: streamer.name, avatar: streamer.avatar, title: streamer.title } : null,
      });
    } catch (error) {
      next(error);
    }
  });

  // Start a new live stream
  app.post("/api/live-streams", requireAuth, async (req, res, next) => {
    try {
      const stream = await storage.createLiveStream({
        streamerId: req.user!.id,
        title: req.body.title || "Live Stream",
        thumbnailUrl: req.body.thumbnailUrl,
        isLive: true,
        viewerCount: 0,
      });
      res.status(201).json(stream);
    } catch (error) {
      next(error);
    }
  });

  // Update viewer count
  app.patch("/api/live-streams/:id/viewers", async (req, res, next) => {
    try {
      const { count } = req.body;
      await storage.updateLiveStreamViewerCount(req.params.id, count);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // End a live stream
  app.post("/api/live-streams/:id/end", requireAuth, async (req, res, next) => {
    try {
      const stream = await storage.getLiveStream(req.params.id);
      if (!stream) {
        return res.status(404).json({ message: "Stream not found" });
      }
      if (stream.streamerId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.endLiveStream(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // ==================== SKILLS & ENDORSEMENTS ====================

  // Get skills for a user
  app.get("/api/users/:userId/skills", async (req, res, next) => {
    try {
      const userSkills = await storage.getSkillsByUser(req.params.userId);
      const skillsWithEndorsements = await Promise.all(
        userSkills.map(async (skill) => {
          const skillEndorsements = await storage.getEndorsementsBySkill(skill.id);
          return {
            ...skill,
            endorsementCount: skillEndorsements.length,
            endorsements: skillEndorsements,
          };
        })
      );
      res.json(skillsWithEndorsements);
    } catch (error) {
      next(error);
    }
  });

  // Add a skill
  app.post("/api/skills", requireAuth, async (req, res, next) => {
    try {
      const { name } = req.body;
      if (!name || typeof name !== "string") {
        return res.status(400).json({ message: "Skill name is required" });
      }
      const skill = await storage.createSkill({
        userId: req.user!.id,
        name: name.trim(),
      });
      res.status(201).json(skill);
    } catch (error) {
      next(error);
    }
  });

  // Delete a skill
  app.delete("/api/skills/:id", requireAuth, async (req, res, next) => {
    try {
      const userSkills = await storage.getSkillsByUser(req.user!.id);
      const skill = userSkills.find((s) => s.id === req.params.id);
      if (!skill) {
        return res.status(404).json({ message: "Skill not found or not owned by user" });
      }
      await storage.deleteSkill(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // Endorse a skill
  app.post("/api/skills/:skillId/endorse", requireAuth, async (req, res, next) => {
    try {
      const existingEndorsement = await storage.getEndorsementByUser(
        req.params.skillId,
        req.user!.id
      );
      if (existingEndorsement) {
        return res.status(400).json({ message: "Already endorsed this skill" });
      }
      const endorsement = await storage.createEndorsement({
        skillId: req.params.skillId,
        endorserId: req.user!.id,
      });
      res.status(201).json(endorsement);
    } catch (error) {
      next(error);
    }
  });

  // Remove endorsement from a skill
  app.delete("/api/skills/:skillId/endorse", requireAuth, async (req, res, next) => {
    try {
      await storage.deleteEndorsement(req.params.skillId, req.user!.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // ==================== CERTIFICATES ====================

  // Get certificates for a user
  app.get("/api/users/:userId/certificates", async (req, res, next) => {
    try {
      const userCertificates = await storage.getCertificatesByUser(req.params.userId);
      res.json(userCertificates);
    } catch (error) {
      next(error);
    }
  });

  // Add a certificate
  app.post("/api/certificates", requireAuth, async (req, res, next) => {
    try {
      const { name, issuer, credentialId, credentialUrl, issueDate, expiryDate } = req.body;
      if (!name || !issuer) {
        return res.status(400).json({ message: "Certificate name and issuer are required" });
      }
      const certificate = await storage.createCertificate({
        userId: req.user!.id,
        name,
        issuer,
        credentialId,
        credentialUrl,
        issueDate,
        expiryDate,
      });
      res.status(201).json(certificate);
    } catch (error) {
      next(error);
    }
  });

  // Update a certificate
  app.patch("/api/certificates/:id", requireAuth, async (req, res, next) => {
    try {
      const certificate = await storage.getCertificate(req.params.id);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }
      if (certificate.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateCertificate(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Delete a certificate
  app.delete("/api/certificates/:id", requireAuth, async (req, res, next) => {
    try {
      const certificate = await storage.getCertificate(req.params.id);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }
      if (certificate.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteCertificate(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // ==================== NOTIFICATION ROUTES ====================

  // Get notifications for current user
  app.get("/api/notifications", requireAuth, async (req, res, next) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const notifs = await storage.getNotificationsByUser(req.user!.id, limit);
      
      // Enrich with actor info
      const enriched = await Promise.all(
        notifs.map(async (notif) => {
          const actor = await storage.getUser(notif.actorId);
          return {
            ...notif,
            actor: actor ? { id: actor.id, name: actor.name, avatar: actor.avatar } : null,
          };
        })
      );
      
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  // Get unread notification count
  app.get("/api/notifications/unread-count", requireAuth, async (req, res, next) => {
    try {
      const count = await storage.getUnreadNotificationCount(req.user!.id);
      res.json({ count });
    } catch (error) {
      next(error);
    }
  });

  // Mark single notification as read
  app.patch("/api/notifications/:id/read", requireAuth, async (req, res, next) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // Mark all notifications as read
  app.patch("/api/notifications/read-all", requireAuth, async (req, res, next) => {
    try {
      await storage.markAllNotificationsAsRead(req.user!.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // ==================== MARKETPLACE LISTING ROUTES ====================

  // Get all listings with filters
  app.get("/api/listings", async (req, res, next) => {
    try {
      const { category, minPrice, maxPrice, city, search, status, limit, offset } = req.query;
      const listings = await storage.getListings({
        category: category as string,
        minPrice: minPrice ? parseInt(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseInt(maxPrice as string) : undefined,
        city: city as string,
        search: search as string,
        status: status as string,
        limit: limit ? parseInt(limit as string) : 50,
        offset: offset ? parseInt(offset as string) : 0,
      });
      
      // Enrich with seller info
      const enriched = await Promise.all(
        listings.map(async (listing) => {
          const seller = await storage.getUser(listing.sellerId);
          return {
            ...listing,
            seller: seller ? { id: seller.id, name: seller.name, avatar: seller.avatar } : null,
          };
        })
      );
      
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  // Get single listing
  app.get("/api/listings/:id", async (req, res, next) => {
    try {
      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      
      // Increment views
      await storage.incrementListingViews(req.params.id);
      
      const seller = await storage.getUser(listing.sellerId);
      res.json({
        ...listing,
        seller: seller ? { id: seller.id, name: seller.name, avatar: seller.avatar, title: seller.title } : null,
      });
    } catch (error) {
      next(error);
    }
  });

  // Create listing
  app.post("/api/listings", requireAuth, async (req, res, next) => {
    try {
      const result = insertListingSchema.safeParse({
        ...req.body,
        sellerId: req.user!.id,
      });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }
      const listing = await storage.createListing(result.data);
      res.json(listing);
    } catch (error) {
      next(error);
    }
  });

  // Update listing
  app.patch("/api/listings/:id", requireAuth, async (req, res, next) => {
    try {
      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      if (listing.sellerId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateListing(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  // Delete listing
  app.delete("/api/listings/:id", requireAuth, async (req, res, next) => {
    try {
      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      if (listing.sellerId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      await storage.deleteListing(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // Get my listings
  app.get("/api/my-listings", requireAuth, async (req, res, next) => {
    try {
      const listings = await storage.getListingsBySeller(req.user!.id);
      res.json(listings);
    } catch (error) {
      next(error);
    }
  });

  // Save/favorite a listing
  app.post("/api/saved-listings", requireAuth, async (req, res, next) => {
    try {
      const { listingId } = req.body;
      if (!listingId) {
        return res.status(400).json({ message: "Listing ID required" });
      }
      
      const already = await storage.isListingSaved(req.user!.id, listingId);
      if (already) {
        return res.status(400).json({ message: "Already saved" });
      }
      
      const saved = await storage.saveListing({ userId: req.user!.id, listingId });
      res.json(saved);
    } catch (error) {
      next(error);
    }
  });

  // Unsave a listing
  app.delete("/api/saved-listings/:listingId", requireAuth, async (req, res, next) => {
    try {
      await storage.unsaveListing(req.user!.id, req.params.listingId);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // Get saved listings
  app.get("/api/saved-listings-market", requireAuth, async (req, res, next) => {
    try {
      const listings = await storage.getSavedListings(req.user!.id);
      
      // Enrich with seller info
      const enriched = await Promise.all(
        listings.map(async (listing) => {
          const seller = await storage.getUser(listing.sellerId);
          return {
            ...listing,
            seller: seller ? { id: seller.id, name: seller.name, avatar: seller.avatar } : null,
          };
        })
      );
      
      res.json(enriched);
    } catch (error) {
      next(error);
    }
  });

  return httpServer;
}