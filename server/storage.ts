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
  users, posts, comments, reactions, jobs, jobApplications, savedJobs, conversations, messages, liveStreams,
  advertisers, adCampaigns, adCreatives
} from "@shared/schema";
import { eq, and, desc, or, lte, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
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

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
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
}

export const storage = new DrizzleStorage();
