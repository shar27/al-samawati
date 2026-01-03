import { db } from "./db";
import { 
  type User, type InsertUser,
  type Post, type InsertPost,
  type Comment, type InsertComment,
  type Reaction, type InsertReaction,
  type Job, type InsertJob,
  type JobApplication, type InsertJobApplication,
  type SavedJob, type InsertSavedJob,
  type Conversation, type InsertConversation,
  type Message, type InsertMessage,
  type LiveStream, type InsertLiveStream,
  type Advertiser, type InsertAdvertiser,
  type AdCampaign, type InsertAdCampaign,
  type AdCreative, type InsertAdCreative,
  type Mosque, type InsertMosque,
  type MosqueMembership, type InsertMosqueMembership,
  type FundraisingCampaign, type InsertFundraisingCampaign,
  type Donation, type InsertDonation,
  type ImamService, type InsertImamService,
  type ImamAvailability, type InsertImamAvailability,
  type ImamBooking, type InsertImamBooking,
  type ImamReview, type InsertImamReview,
  type Skill, type InsertSkill,
  type Endorsement, type InsertEndorsement,
  type Certificate, type InsertCertificate,
  type Notification, type InsertNotification,
  type Listing, type InsertListing,
  type SavedListing, type InsertSavedListing,
  users, posts, comments, reactions, jobs, jobApplications, savedJobs, conversations, messages, liveStreams,
  advertisers, adCampaigns, adCreatives, mosques, mosqueMemberships, fundraisingCampaigns, donations,
  imamServices, imamAvailability, imamBookings, imamReviews, skills, endorsements, certificates, notifications,
  listings, savedListings
} from "@shared/schema";
import { eq, and, desc, or, lte, gte, sql, ilike, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUsers(limit?: number, offset?: number): Promise<User[]>;
  searchUsers(query: string): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  
  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: string): Promise<Post | undefined>;
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getPostsByAuthor(authorId: string): Promise<Post[]>;
  deletePost(id: string): Promise<void>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByPost(postId: string): Promise<Comment[]>;
  deleteComment(id: string): Promise<void>;
  
  // Reaction operations
  createReaction(reaction: InsertReaction): Promise<Reaction>;
  getReactionsByPost(postId: string): Promise<Reaction[]>;
  deleteReaction(postId: string, userId: string): Promise<void>;
  getUserReaction(postId: string, userId: string): Promise<Reaction | undefined>;
  
  // Job operations
  createJob(job: InsertJob): Promise<Job>;
  getJob(id: string): Promise<Job | undefined>;
  getJobs(limit?: number, offset?: number): Promise<Job[]>;
  searchJobs(query: string): Promise<Job[]>;
  deleteJob(id: string): Promise<void>;
  
  // Job Application operations
  createJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  getJobApplicationsByJob(jobId: string): Promise<JobApplication[]>;
  getJobApplicationsByApplicant(applicantId: string): Promise<JobApplication[]>;
  updateJobApplicationStatus(id: string, status: string): Promise<JobApplication | undefined>;
  
  // Saved Jobs operations
  saveJob(savedJob: InsertSavedJob): Promise<SavedJob>;
  getSavedJobsByUser(userId: string): Promise<SavedJob[]>;
  unsaveJob(jobId: string, userId: string): Promise<void>;
  
  // Conversation operations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(id: string): Promise<Conversation | undefined>;
  getConversationByParticipants(user1Id: string, user2Id: string): Promise<Conversation | undefined>;
  getUserConversations(userId: string): Promise<Conversation[]>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByConversation(conversationId: string): Promise<Message[]>;
  markMessageAsRead(id: string): Promise<void>;
  
  // Live Stream operations
  createLiveStream(stream: InsertLiveStream): Promise<LiveStream>;
  getLiveStream(id: string): Promise<LiveStream | undefined>;
  getActiveLiveStreams(): Promise<LiveStream[]>;
  updateLiveStreamViewerCount(id: string, count: number): Promise<void>;
  endLiveStream(id: string): Promise<void>;
  
  // Advertiser operations
  createAdvertiser(advertiser: InsertAdvertiser): Promise<Advertiser>;
  getAdvertiser(id: string): Promise<Advertiser | undefined>;
  getAdvertiserByUserId(userId: string): Promise<Advertiser | undefined>;
  updateAdvertiser(id: string, updates: Partial<InsertAdvertiser>): Promise<Advertiser | undefined>;
  
  // Ad Campaign operations
  createAdCampaign(campaign: InsertAdCampaign): Promise<AdCampaign>;
  getAdCampaign(id: string): Promise<AdCampaign | undefined>;
  getAdCampaignsByAdvertiser(advertiserId: string): Promise<AdCampaign[]>;
  updateAdCampaign(id: string, updates: Partial<InsertAdCampaign>): Promise<AdCampaign | undefined>;
  updateCampaignSpend(id: string, amount: number): Promise<void>;
  
  // Ad Creative operations
  createAdCreative(creative: InsertAdCreative): Promise<AdCreative>;
  getAdCreative(id: string): Promise<AdCreative | undefined>;
  getAdCreativesByCampaign(campaignId: string): Promise<AdCreative[]>;
  getActiveAdsForFeed(limit?: number): Promise<AdCreative[]>;
  getActiveAdsForSidebar(limit?: number): Promise<AdCreative[]>;
  recordAdImpression(creativeId: string): Promise<void>;
  recordAdClick(creativeId: string): Promise<void>;
  
  // Mosque operations
  createMosque(mosque: InsertMosque): Promise<Mosque>;
  getMosque(id: string): Promise<Mosque | undefined>;
  getMosques(limit?: number, offset?: number): Promise<Mosque[]>;
  searchMosques(query: string): Promise<Mosque[]>;
  updateMosque(id: string, updates: Partial<InsertMosque>): Promise<Mosque | undefined>;
  
  // Mosque Membership operations
  createMosqueMembership(membership: InsertMosqueMembership): Promise<MosqueMembership>;
  getMosqueMembership(userId: string, mosqueId: string): Promise<MosqueMembership | undefined>;
  getUserMosqueMemberships(userId: string): Promise<MosqueMembership[]>;
  getMosqueMembers(mosqueId: string): Promise<MosqueMembership[]>;
  updateMembershipStatus(id: string, status: string): Promise<MosqueMembership | undefined>;
  
  // Fundraising Campaign operations
  createFundraisingCampaign(campaign: InsertFundraisingCampaign): Promise<FundraisingCampaign>;
  getFundraisingCampaign(id: string): Promise<FundraisingCampaign | undefined>;
  getFundraisingCampaigns(limit?: number, offset?: number): Promise<FundraisingCampaign[]>;
  getFundraisingCampaignsByUser(userId: string): Promise<FundraisingCampaign[]>;
  getFundraisingCampaignsByMosque(mosqueId: string): Promise<FundraisingCampaign[]>;
  updateFundraisingCampaign(id: string, updates: Partial<InsertFundraisingCampaign>): Promise<FundraisingCampaign | undefined>;
  updateCampaignRaisedAmount(id: string, amount: number): Promise<void>;
  
  // Donation operations
  createDonation(donation: InsertDonation): Promise<Donation>;
  getDonation(id: string): Promise<Donation | undefined>;
  getDonationsByCampaign(campaignId: string): Promise<Donation[]>;
  getDonationsByDonor(donorId: string): Promise<Donation[]>;
  updateDonationStatus(id: string, status: string): Promise<Donation | undefined>;
  
  // Imam Service operations
  createImamService(service: InsertImamService): Promise<ImamService>;
  getImamService(id: string): Promise<ImamService | undefined>;
  getImamServices(limit?: number, offset?: number): Promise<ImamService[]>;
  getImamServicesByUser(userId: string): Promise<ImamService[]>;
  updateImamService(id: string, updates: Partial<InsertImamService>): Promise<ImamService | undefined>;
  
  // Imam Availability operations
  createImamAvailability(availability: InsertImamAvailability): Promise<ImamAvailability>;
  getImamAvailability(serviceId: string): Promise<ImamAvailability[]>;
  updateImamAvailability(id: string, updates: Partial<InsertImamAvailability>): Promise<ImamAvailability | undefined>;
  deleteImamAvailability(id: string): Promise<void>;
  
  // Imam Booking operations
  createImamBooking(booking: InsertImamBooking): Promise<ImamBooking>;
  getImamBooking(id: string): Promise<ImamBooking | undefined>;
  getImamBookingsByService(serviceId: string): Promise<ImamBooking[]>;
  getImamBookingsByClient(clientId: string): Promise<ImamBooking[]>;
  updateImamBooking(id: string, updates: Partial<InsertImamBooking>): Promise<ImamBooking | undefined>;
  
  // Imam Review operations
  createImamReview(review: InsertImamReview): Promise<ImamReview>;
  getImamReviewsByService(serviceId: string): Promise<ImamReview[]>;
  
  // Skill operations
  createSkill(skill: InsertSkill): Promise<Skill>;
  getSkillsByUser(userId: string): Promise<Skill[]>;
  deleteSkill(id: string): Promise<void>;
  
  // Endorsement operations
  createEndorsement(endorsement: InsertEndorsement): Promise<Endorsement>;
  getEndorsementsBySkill(skillId: string): Promise<Endorsement[]>;
  getEndorsementByUser(skillId: string, endorserId: string): Promise<Endorsement | undefined>;
  deleteEndorsement(skillId: string, endorserId: string): Promise<void>;
  
  // Certificate operations
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  getCertificate(id: string): Promise<Certificate | undefined>;
  getCertificatesByUser(userId: string): Promise<Certificate[]>;
  updateCertificate(id: string, updates: Partial<InsertCertificate>): Promise<Certificate | undefined>;
  deleteCertificate(id: string): Promise<void>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUser(userId: string, limit?: number): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  
  // Listing operations
  createListing(listing: InsertListing): Promise<Listing>;
  getListing(id: string): Promise<Listing | undefined>;
  getListings(options?: { category?: string; minPrice?: number; maxPrice?: number; city?: string; status?: string; limit?: number; offset?: number }): Promise<Listing[]>;
  getListingsBySeller(sellerId: string): Promise<Listing[]>;
  updateListing(id: string, updates: Partial<InsertListing>): Promise<Listing | undefined>;
  deleteListing(id: string): Promise<void>;
  incrementListingViews(id: string): Promise<void>;
  
  // Saved Listing operations
  saveListing(savedListing: InsertSavedListing): Promise<SavedListing>;
  unsaveListing(userId: string, listingId: string): Promise<void>;
  getSavedListings(userId: string): Promise<Listing[]>;
  isListingSaved(userId: string, listingId: string): Promise<boolean>;
}

export class DrizzleStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getUsers(limit: number = 50, offset: number = 0): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt)).limit(limit).offset(offset);
  }

  async searchUsers(query: string): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt)).limit(50);
  }

  // Post operations
  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(insertPost).returning();
    return post;
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getPosts(limit: number = 50, offset: number = 0): Promise<Post[]> {
    return db.select().from(posts).orderBy(desc(posts.createdAt)).limit(limit).offset(offset);
  }

  async getPostsByAuthor(authorId: string): Promise<Post[]> {
    return db.select().from(posts).where(eq(posts.authorId, authorId)).orderBy(desc(posts.createdAt));
  }

  async deletePost(id: string): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  // Comment operations
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments).values(insertComment).returning();
    return comment;
  }

  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return db.select().from(comments).where(eq(comments.postId, postId)).orderBy(desc(comments.createdAt));
  }

  async deleteComment(id: string): Promise<void> {
    await db.delete(comments).where(eq(comments.id, id));
  }

  // Reaction operations
  async createReaction(insertReaction: InsertReaction): Promise<Reaction> {
    const [reaction] = await db.insert(reactions).values(insertReaction).returning();
    return reaction;
  }

  async getReactionsByPost(postId: string): Promise<Reaction[]> {
    return db.select().from(reactions).where(eq(reactions.postId, postId));
  }

  async deleteReaction(postId: string, userId: string): Promise<void> {
    await db.delete(reactions).where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)));
  }

  async getUserReaction(postId: string, userId: string): Promise<Reaction | undefined> {
    const [reaction] = await db.select().from(reactions).where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)));
    return reaction;
  }

  // Job operations
  async createJob(insertJob: InsertJob): Promise<Job> {
    const [job] = await db.insert(jobs).values(insertJob).returning();
    return job;
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async getJobs(limit: number = 50, offset: number = 0): Promise<Job[]> {
    return db.select().from(jobs).orderBy(desc(jobs.createdAt)).limit(limit).offset(offset);
  }

  async searchJobs(query: string): Promise<Job[]> {
    // Simple search implementation - can be enhanced with full-text search
    return db.select().from(jobs).orderBy(desc(jobs.createdAt)).limit(50);
  }

  async deleteJob(id: string): Promise<void> {
    await db.delete(jobs).where(eq(jobs.id, id));
  }

  // Job Application operations
  async createJobApplication(insertApplication: InsertJobApplication): Promise<JobApplication> {
    const [application] = await db.insert(jobApplications).values(insertApplication).returning();
    return application;
  }

  async getJobApplicationsByJob(jobId: string): Promise<JobApplication[]> {
    return db.select().from(jobApplications).where(eq(jobApplications.jobId, jobId)).orderBy(desc(jobApplications.createdAt));
  }

  async getJobApplicationsByApplicant(applicantId: string): Promise<JobApplication[]> {
    return db.select().from(jobApplications).where(eq(jobApplications.applicantId, applicantId)).orderBy(desc(jobApplications.createdAt));
  }

  async updateJobApplicationStatus(id: string, status: string): Promise<JobApplication | undefined> {
    const [application] = await db.update(jobApplications).set({ status }).where(eq(jobApplications.id, id)).returning();
    return application;
  }

  // Saved Jobs operations
  async saveJob(insertSavedJob: InsertSavedJob): Promise<SavedJob> {
    const [savedJob] = await db.insert(savedJobs).values(insertSavedJob).returning();
    return savedJob;
  }

  async getSavedJobsByUser(userId: string): Promise<SavedJob[]> {
    return db.select().from(savedJobs).where(eq(savedJobs.userId, userId)).orderBy(desc(savedJobs.createdAt));
  }

  async unsaveJob(jobId: string, userId: string): Promise<void> {
    await db.delete(savedJobs).where(and(eq(savedJobs.jobId, jobId), eq(savedJobs.userId, userId)));
  }

  // Conversation operations
  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const [conversation] = await db.insert(conversations).values(insertConversation).returning();
    return conversation;
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  }

  async getConversationByParticipants(user1Id: string, user2Id: string): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(
      or(
        and(eq(conversations.participant1Id, user1Id), eq(conversations.participant2Id, user2Id)),
        and(eq(conversations.participant1Id, user2Id), eq(conversations.participant2Id, user1Id))
      )
    );
    return conversation;
  }

  async getUserConversations(userId: string): Promise<Conversation[]> {
    return db.select().from(conversations).where(
      or(eq(conversations.participant1Id, userId), eq(conversations.participant2Id, userId))
    ).orderBy(desc(conversations.createdAt));
  }

  // Message operations
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(desc(messages.createdAt));
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db.update(messages).set({ read: true }).where(eq(messages.id, id));
  }

  // Live Stream operations
  async createLiveStream(insertStream: InsertLiveStream): Promise<LiveStream> {
    const [stream] = await db.insert(liveStreams).values(insertStream).returning();
    return stream;
  }

  async getLiveStream(id: string): Promise<LiveStream | undefined> {
    const [stream] = await db.select().from(liveStreams).where(eq(liveStreams.id, id));
    return stream;
  }

  async getActiveLiveStreams(): Promise<LiveStream[]> {
    return db.select().from(liveStreams).where(eq(liveStreams.isLive, true)).orderBy(desc(liveStreams.startedAt));
  }

  async updateLiveStreamViewerCount(id: string, count: number): Promise<void> {
    await db.update(liveStreams).set({ viewerCount: count }).where(eq(liveStreams.id, id));
  }

  async endLiveStream(id: string): Promise<void> {
    await db.update(liveStreams).set({ isLive: false, endedAt: new Date() }).where(eq(liveStreams.id, id));
  }

  // Advertiser operations
  async createAdvertiser(insertAdvertiser: InsertAdvertiser): Promise<Advertiser> {
    const [advertiser] = await db.insert(advertisers).values(insertAdvertiser).returning();
    return advertiser;
  }

  async getAdvertiser(id: string): Promise<Advertiser | undefined> {
    const [advertiser] = await db.select().from(advertisers).where(eq(advertisers.id, id));
    return advertiser;
  }

  async getAdvertiserByUserId(userId: string): Promise<Advertiser | undefined> {
    const [advertiser] = await db.select().from(advertisers).where(eq(advertisers.userId, userId));
    return advertiser;
  }

  async updateAdvertiser(id: string, updates: Partial<InsertAdvertiser>): Promise<Advertiser | undefined> {
    const [advertiser] = await db.update(advertisers).set(updates).where(eq(advertisers.id, id)).returning();
    return advertiser;
  }

  // Ad Campaign operations
  async createAdCampaign(insertCampaign: InsertAdCampaign): Promise<AdCampaign> {
    const [campaign] = await db.insert(adCampaigns).values(insertCampaign).returning();
    return campaign;
  }

  async getAdCampaign(id: string): Promise<AdCampaign | undefined> {
    const [campaign] = await db.select().from(adCampaigns).where(eq(adCampaigns.id, id));
    return campaign;
  }

  async getAdCampaignsByAdvertiser(advertiserId: string): Promise<AdCampaign[]> {
    return db.select().from(adCampaigns).where(eq(adCampaigns.advertiserId, advertiserId)).orderBy(desc(adCampaigns.createdAt));
  }

  async updateAdCampaign(id: string, updates: Partial<InsertAdCampaign>): Promise<AdCampaign | undefined> {
    const [campaign] = await db.update(adCampaigns).set(updates).where(eq(adCampaigns.id, id)).returning();
    return campaign;
  }

  async updateCampaignSpend(id: string, amount: number): Promise<void> {
    await db.update(adCampaigns).set({ 
      budgetSpent: sql`${adCampaigns.budgetSpent} + ${amount}` 
    }).where(eq(adCampaigns.id, id));
  }

  // Ad Creative operations
  async createAdCreative(insertCreative: InsertAdCreative): Promise<AdCreative> {
    const [creative] = await db.insert(adCreatives).values(insertCreative).returning();
    return creative;
  }

  async getAdCreative(id: string): Promise<AdCreative | undefined> {
    const [creative] = await db.select().from(adCreatives).where(eq(adCreatives.id, id));
    return creative;
  }

  async getAdCreativesByCampaign(campaignId: string): Promise<AdCreative[]> {
    return db.select().from(adCreatives).where(eq(adCreatives.campaignId, campaignId)).orderBy(desc(adCreatives.createdAt));
  }

  async getActiveAdsForFeed(limit: number = 3): Promise<AdCreative[]> {
    const now = new Date();
    return db.select()
      .from(adCreatives)
      .innerJoin(adCampaigns, eq(adCreatives.campaignId, adCampaigns.id))
      .where(
        and(
          eq(adCreatives.isActive, true),
          eq(adCreatives.placement, "feed"),
          eq(adCampaigns.status, "active"),
          or(lte(adCampaigns.startsAt, now), sql`${adCampaigns.startsAt} IS NULL`),
          or(gte(adCampaigns.expiresAt, now), sql`${adCampaigns.expiresAt} IS NULL`)
        )
      )
      .limit(limit)
      .then(rows => rows.map(r => r.ad_creatives));
  }

  async getActiveAdsForSidebar(limit: number = 2): Promise<AdCreative[]> {
    const now = new Date();
    return db.select()
      .from(adCreatives)
      .innerJoin(adCampaigns, eq(adCreatives.campaignId, adCampaigns.id))
      .where(
        and(
          eq(adCreatives.isActive, true),
          eq(adCreatives.placement, "sidebar"),
          eq(adCampaigns.status, "active"),
          or(lte(adCampaigns.startsAt, now), sql`${adCampaigns.startsAt} IS NULL`),
          or(gte(adCampaigns.expiresAt, now), sql`${adCampaigns.expiresAt} IS NULL`)
        )
      )
      .limit(limit)
      .then(rows => rows.map(r => r.ad_creatives));
  }

  async recordAdImpression(creativeId: string): Promise<void> {
    await db.update(adCreatives).set({ 
      impressions: sql`${adCreatives.impressions} + 1` 
    }).where(eq(adCreatives.id, creativeId));
  }

  async recordAdClick(creativeId: string): Promise<void> {
    await db.update(adCreatives).set({ 
      clicks: sql`${adCreatives.clicks} + 1` 
    }).where(eq(adCreatives.id, creativeId));
  }

  // Mosque operations
  async createMosque(insertMosque: InsertMosque): Promise<Mosque> {
    const [mosque] = await db.insert(mosques).values(insertMosque).returning();
    return mosque;
  }

  async getMosque(id: string): Promise<Mosque | undefined> {
    const [mosque] = await db.select().from(mosques).where(eq(mosques.id, id));
    return mosque;
  }

  async getMosques(limit: number = 50, offset: number = 0): Promise<Mosque[]> {
    return db.select().from(mosques).orderBy(desc(mosques.createdAt)).limit(limit).offset(offset);
  }

  async searchMosques(query: string): Promise<Mosque[]> {
    return db.select().from(mosques).orderBy(desc(mosques.createdAt)).limit(50);
  }

  async updateMosque(id: string, updates: Partial<InsertMosque>): Promise<Mosque | undefined> {
    const [mosque] = await db.update(mosques).set(updates).where(eq(mosques.id, id)).returning();
    return mosque;
  }

  // Mosque Membership operations
  async createMosqueMembership(insertMembership: InsertMosqueMembership): Promise<MosqueMembership> {
    const [membership] = await db.insert(mosqueMemberships).values(insertMembership).returning();
    return membership;
  }

  async getMosqueMembership(userId: string, mosqueId: string): Promise<MosqueMembership | undefined> {
    const [membership] = await db.select().from(mosqueMemberships)
      .where(and(eq(mosqueMemberships.userId, userId), eq(mosqueMemberships.mosqueId, mosqueId)));
    return membership;
  }

  async getUserMosqueMemberships(userId: string): Promise<MosqueMembership[]> {
    return db.select().from(mosqueMemberships)
      .where(eq(mosqueMemberships.userId, userId))
      .orderBy(desc(mosqueMemberships.createdAt));
  }

  async getMosqueMembers(mosqueId: string): Promise<MosqueMembership[]> {
    return db.select().from(mosqueMemberships)
      .where(eq(mosqueMemberships.mosqueId, mosqueId))
      .orderBy(desc(mosqueMemberships.createdAt));
  }

  async updateMembershipStatus(id: string, status: string): Promise<MosqueMembership | undefined> {
    const [membership] = await db.update(mosqueMemberships)
      .set({ status, verifiedAt: status === "approved" ? new Date() : null })
      .where(eq(mosqueMemberships.id, id))
      .returning();
    return membership;
  }

  // Fundraising Campaign operations
  async createFundraisingCampaign(insertCampaign: InsertFundraisingCampaign): Promise<FundraisingCampaign> {
    const [campaign] = await db.insert(fundraisingCampaigns).values(insertCampaign).returning();
    return campaign;
  }

  async getFundraisingCampaign(id: string): Promise<FundraisingCampaign | undefined> {
    const [campaign] = await db.select().from(fundraisingCampaigns).where(eq(fundraisingCampaigns.id, id));
    return campaign;
  }

  async getFundraisingCampaigns(limit: number = 50, offset: number = 0): Promise<FundraisingCampaign[]> {
    return db.select().from(fundraisingCampaigns)
      .where(eq(fundraisingCampaigns.status, "active"))
      .orderBy(desc(fundraisingCampaigns.createdAt))
      .limit(limit).offset(offset);
  }

  async getFundraisingCampaignsByUser(userId: string): Promise<FundraisingCampaign[]> {
    return db.select().from(fundraisingCampaigns)
      .where(eq(fundraisingCampaigns.ownerUserId, userId))
      .orderBy(desc(fundraisingCampaigns.createdAt));
  }

  async getFundraisingCampaignsByMosque(mosqueId: string): Promise<FundraisingCampaign[]> {
    return db.select().from(fundraisingCampaigns)
      .where(eq(fundraisingCampaigns.mosqueId, mosqueId))
      .orderBy(desc(fundraisingCampaigns.createdAt));
  }

  async updateFundraisingCampaign(id: string, updates: Partial<InsertFundraisingCampaign>): Promise<FundraisingCampaign | undefined> {
    const [campaign] = await db.update(fundraisingCampaigns)
      .set(updates)
      .where(eq(fundraisingCampaigns.id, id))
      .returning();
    return campaign;
  }

  async updateCampaignRaisedAmount(id: string, amount: number): Promise<void> {
    await db.update(fundraisingCampaigns).set({
      raisedAmount: sql`${fundraisingCampaigns.raisedAmount} + ${amount}`
    }).where(eq(fundraisingCampaigns.id, id));
  }

  // Donation operations
  async createDonation(insertDonation: InsertDonation): Promise<Donation> {
    const [donation] = await db.insert(donations).values(insertDonation).returning();
    return donation;
  }

  async getDonation(id: string): Promise<Donation | undefined> {
    const [donation] = await db.select().from(donations).where(eq(donations.id, id));
    return donation;
  }

  async getDonationsByCampaign(campaignId: string): Promise<Donation[]> {
    return db.select().from(donations)
      .where(and(eq(donations.campaignId, campaignId), eq(donations.status, "completed")))
      .orderBy(desc(donations.createdAt));
  }

  async getDonationsByDonor(donorId: string): Promise<Donation[]> {
    return db.select().from(donations)
      .where(eq(donations.donorId, donorId))
      .orderBy(desc(donations.createdAt));
  }

  async updateDonationStatus(id: string, status: string): Promise<Donation | undefined> {
    const [donation] = await db.update(donations)
      .set({ status })
      .where(eq(donations.id, id))
      .returning();
    return donation;
  }

  // Imam Service operations
  async createImamService(insertService: InsertImamService): Promise<ImamService> {
    const [service] = await db.insert(imamServices).values(insertService).returning();
    return service;
  }

  async getImamService(id: string): Promise<ImamService | undefined> {
    const [service] = await db.select().from(imamServices).where(eq(imamServices.id, id));
    return service;
  }

  async getImamServices(limit: number = 50, offset: number = 0): Promise<ImamService[]> {
    return db.select().from(imamServices)
      .where(eq(imamServices.isAvailable, true))
      .orderBy(desc(imamServices.createdAt))
      .limit(limit).offset(offset);
  }

  async getImamServicesByUser(userId: string): Promise<ImamService[]> {
    return db.select().from(imamServices)
      .where(eq(imamServices.userId, userId))
      .orderBy(desc(imamServices.createdAt));
  }

  async updateImamService(id: string, updates: Partial<InsertImamService>): Promise<ImamService | undefined> {
    const [service] = await db.update(imamServices)
      .set(updates)
      .where(eq(imamServices.id, id))
      .returning();
    return service;
  }

  // Imam Availability operations
  async createImamAvailability(insertAvailability: InsertImamAvailability): Promise<ImamAvailability> {
    const [availability] = await db.insert(imamAvailability).values(insertAvailability).returning();
    return availability;
  }

  async getImamAvailability(serviceId: string): Promise<ImamAvailability[]> {
    return db.select().from(imamAvailability)
      .where(and(eq(imamAvailability.serviceId, serviceId), eq(imamAvailability.isActive, true)));
  }

  async updateImamAvailability(id: string, updates: Partial<InsertImamAvailability>): Promise<ImamAvailability | undefined> {
    const [availability] = await db.update(imamAvailability)
      .set(updates)
      .where(eq(imamAvailability.id, id))
      .returning();
    return availability;
  }

  async deleteImamAvailability(id: string): Promise<void> {
    await db.delete(imamAvailability).where(eq(imamAvailability.id, id));
  }

  // Imam Booking operations
  async createImamBooking(insertBooking: InsertImamBooking): Promise<ImamBooking> {
    const [booking] = await db.insert(imamBookings).values(insertBooking).returning();
    // Increment total sessions for the service
    await db.update(imamServices).set({
      totalSessions: sql`${imamServices.totalSessions} + 1`
    }).where(eq(imamServices.id, insertBooking.serviceId));
    return booking;
  }

  async getImamBooking(id: string): Promise<ImamBooking | undefined> {
    const [booking] = await db.select().from(imamBookings).where(eq(imamBookings.id, id));
    return booking;
  }

  async getImamBookingsByService(serviceId: string): Promise<ImamBooking[]> {
    return db.select().from(imamBookings)
      .where(eq(imamBookings.serviceId, serviceId))
      .orderBy(desc(imamBookings.scheduledAt));
  }

  async getImamBookingsByClient(clientId: string): Promise<ImamBooking[]> {
    return db.select().from(imamBookings)
      .where(eq(imamBookings.clientId, clientId))
      .orderBy(desc(imamBookings.scheduledAt));
  }

  async updateImamBooking(id: string, updates: Partial<InsertImamBooking>): Promise<ImamBooking | undefined> {
    const [booking] = await db.update(imamBookings)
      .set(updates)
      .where(eq(imamBookings.id, id))
      .returning();
    return booking;
  }

  // Imam Review operations
  async createImamReview(insertReview: InsertImamReview): Promise<ImamReview> {
    const [review] = await db.insert(imamReviews).values(insertReview).returning();
    // Update average rating for the service
    const reviews = await this.getImamReviewsByService(insertReview.serviceId);
    const avgRating = Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length);
    await db.update(imamServices).set({ rating: avgRating }).where(eq(imamServices.id, insertReview.serviceId));
    return review;
  }

  async getImamReviewsByService(serviceId: string): Promise<ImamReview[]> {
    return db.select().from(imamReviews)
      .where(eq(imamReviews.serviceId, serviceId))
      .orderBy(desc(imamReviews.createdAt));
  }

  // Skill operations
  async createSkill(insertSkill: InsertSkill): Promise<Skill> {
    const [skill] = await db.insert(skills).values(insertSkill).returning();
    return skill;
  }

  async getSkillsByUser(userId: string): Promise<Skill[]> {
    return db.select().from(skills)
      .where(eq(skills.userId, userId))
      .orderBy(desc(skills.createdAt));
  }

  async deleteSkill(id: string): Promise<void> {
    await db.delete(skills).where(eq(skills.id, id));
  }

  // Endorsement operations
  async createEndorsement(insertEndorsement: InsertEndorsement): Promise<Endorsement> {
    const [endorsement] = await db.insert(endorsements).values(insertEndorsement).returning();
    return endorsement;
  }

  async getEndorsementsBySkill(skillId: string): Promise<Endorsement[]> {
    return db.select().from(endorsements)
      .where(eq(endorsements.skillId, skillId));
  }

  async getEndorsementByUser(skillId: string, endorserId: string): Promise<Endorsement | undefined> {
    const [endorsement] = await db.select().from(endorsements)
      .where(and(eq(endorsements.skillId, skillId), eq(endorsements.endorserId, endorserId)));
    return endorsement;
  }

  async deleteEndorsement(skillId: string, endorserId: string): Promise<void> {
    await db.delete(endorsements)
      .where(and(eq(endorsements.skillId, skillId), eq(endorsements.endorserId, endorserId)));
  }

  // Certificate operations
  async createCertificate(insertCertificate: InsertCertificate): Promise<Certificate> {
    const [certificate] = await db.insert(certificates).values(insertCertificate).returning();
    return certificate;
  }

  async getCertificate(id: string): Promise<Certificate | undefined> {
    const [certificate] = await db.select().from(certificates).where(eq(certificates.id, id));
    return certificate;
  }

  async getCertificatesByUser(userId: string): Promise<Certificate[]> {
    return db.select().from(certificates)
      .where(eq(certificates.userId, userId))
      .orderBy(desc(certificates.createdAt));
  }

  async updateCertificate(id: string, updates: Partial<InsertCertificate>): Promise<Certificate | undefined> {
    const [certificate] = await db.update(certificates)
      .set(updates)
      .where(eq(certificates.id, id))
      .returning();
    return certificate;
  }

  async deleteCertificate(id: string): Promise<void> {
    await db.delete(certificates).where(eq(certificates.id, id));
  }

  // Notification operations
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    // Don't notify yourself
    if (insertNotification.userId === insertNotification.actorId) {
      return {} as Notification;
    }
    const [notification] = await db.insert(notifications).values(insertNotification).returning();
    return notification;
  }

  async getNotificationsByUser(userId: string, limit: number = 20): Promise<Notification[]> {
    return db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));
    return result[0]?.count || 0;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.userId, userId));
  }

  // Listing operations
  async createListing(listing: InsertListing): Promise<Listing> {
    const [newListing] = await db.insert(listings).values(listing).returning();
    return newListing;
  }

  async getListing(id: string): Promise<Listing | undefined> {
    const [listing] = await db.select().from(listings).where(eq(listings.id, id));
    return listing;
  }

  async getListings(options?: { 
    category?: string; 
    minPrice?: number; 
    maxPrice?: number; 
    city?: string; 
    status?: string;
    search?: string;
    limit?: number; 
    offset?: number 
  }): Promise<Listing[]> {
    const conditions = [];
    
    if (options?.status) {
      conditions.push(eq(listings.status, options.status));
    } else {
      conditions.push(eq(listings.status, "active"));
    }
    
    if (options?.category) {
      conditions.push(eq(listings.category, options.category));
    }
    
    if (options?.minPrice !== undefined) {
      conditions.push(gte(listings.price, options.minPrice));
    }
    
    if (options?.maxPrice !== undefined) {
      conditions.push(lte(listings.price, options.maxPrice));
    }
    
    if (options?.city) {
      conditions.push(ilike(listings.city, `%${options.city}%`));
    }
    
    if (options?.search) {
      conditions.push(
        or(
          ilike(listings.title, `%${options.search}%`),
          ilike(listings.description, `%${options.search}%`)
        )
      );
    }
    
    return db.select().from(listings)
      .where(and(...conditions))
      .orderBy(desc(listings.createdAt))
      .limit(options?.limit || 50)
      .offset(options?.offset || 0);
  }

  async getListingsBySeller(sellerId: string): Promise<Listing[]> {
    return db.select().from(listings)
      .where(eq(listings.sellerId, sellerId))
      .orderBy(desc(listings.createdAt));
  }

  async updateListing(id: string, updates: Partial<InsertListing>): Promise<Listing | undefined> {
    const [listing] = await db.update(listings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(listings.id, id))
      .returning();
    return listing;
  }

  async deleteListing(id: string): Promise<void> {
    await db.update(listings)
      .set({ status: "deleted" })
      .where(eq(listings.id, id));
  }

  async incrementListingViews(id: string): Promise<void> {
    await db.update(listings)
      .set({ views: sql`${listings.views} + 1` })
      .where(eq(listings.id, id));
  }

  // Saved Listing operations
  async saveListing(savedListing: InsertSavedListing): Promise<SavedListing> {
    const [saved] = await db.insert(savedListings).values(savedListing).returning();
    return saved;
  }

  async unsaveListing(userId: string, listingId: string): Promise<void> {
    await db.delete(savedListings)
      .where(and(eq(savedListings.userId, userId), eq(savedListings.listingId, listingId)));
  }

  async getSavedListings(userId: string): Promise<Listing[]> {
    const saved = await db.select({ listingId: savedListings.listingId })
      .from(savedListings)
      .where(eq(savedListings.userId, userId));
    
    if (saved.length === 0) return [];
    
    const listingIds = saved.map(s => s.listingId);
    return db.select().from(listings)
      .where(inArray(listings.id, listingIds))
      .orderBy(desc(listings.createdAt));
  }

  async isListingSaved(userId: string, listingId: string): Promise<boolean> {
    const [saved] = await db.select().from(savedListings)
      .where(and(eq(savedListings.userId, userId), eq(savedListings.listingId, listingId)));
    return !!saved;
  }
}

export const storage = new DrizzleStorage();