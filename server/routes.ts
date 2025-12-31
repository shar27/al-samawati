import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, crypto } from "./auth";
import passport from "passport";
import { insertUserSchema, insertPostSchema, insertCommentSchema, insertReactionSchema, insertJobSchema, insertJobApplicationSchema, insertSavedJobSchema, insertAdvertiserSchema, insertAdCampaignSchema, insertAdCreativeSchema, insertMosqueSchema, insertMosqueMembershipSchema, insertFundraisingCampaignSchema, insertDonationSchema } from "@shared/schema";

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

  return httpServer;
}
