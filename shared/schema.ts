import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password"),
  name: text("name").notNull(),
  title: text("title").notNull(),
  avatar: text("avatar"),
  bio: text("bio"),
  location: text("location"),
  skills: text("skills").array(),
  googleId: text("google_id").unique(),
  googleDomain: text("google_domain"),
  businessName: text("business_name"),
  businessAddress: text("business_address"),
  businessPhone: text("business_phone"),
  businessWebsite: text("business_website"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Posts table
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
});

export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// Comments table
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

// Reactions table (likes, loves, etc.)
export const reactions = pgTable("reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // "like", "love", "interesting", "celebrate"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertReactionSchema = createInsertSchema(reactions).omit({
  id: true,
  createdAt: true,
});

export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Reaction = typeof reactions.$inferSelect;

// Jobs table
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  type: text("type").notNull(), // "full-time", "part-time", "contract", "freelance"
  salary: text("salary"),
  description: text("description").notNull(),
  requirements: text("requirements").array(),
  postedById: varchar("posted_by_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdAt: true,
});

export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;

// Job Applications table
export const jobApplications = pgTable("job_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  applicantId: varchar("applicant_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("pending"), // "pending", "reviewed", "accepted", "rejected"
  coverLetter: text("cover_letter"),
  resumeUrl: text("resume_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobApplicationSchema = createInsertSchema(jobApplications).omit({
  id: true,
  createdAt: true,
});

export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;
export type JobApplication = typeof jobApplications.$inferSelect;

// Saved Jobs table
export const savedJobs = pgTable("saved_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSavedJobSchema = createInsertSchema(savedJobs).omit({
  id: true,
  createdAt: true,
});

export type InsertSavedJob = z.infer<typeof insertSavedJobSchema>;
export type SavedJob = typeof savedJobs.$inferSelect;

// Conversations table
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participant1Id: varchar("participant1_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  participant2Id: varchar("participant2_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Live Streams table
export const liveStreams = pgTable("live_streams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  streamerId: varchar("streamer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  isLive: boolean("is_live").notNull().default(true),
  viewerCount: integer("viewer_count").notNull().default(0),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  endedAt: timestamp("ended_at"),
});

export const insertLiveStreamSchema = createInsertSchema(liveStreams).omit({
  id: true,
  startedAt: true,
});

export type InsertLiveStream = z.infer<typeof insertLiveStreamSchema>;
export type LiveStream = typeof liveStreams.$inferSelect;

// Advertisers table - businesses/organizations that can run ads
export const advertisers = pgTable("advertisers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  companyName: text("company_name").notNull(),
  website: text("website"),
  industry: text("industry"),
  isVerified: boolean("is_verified").notNull().default(false),
  isHalalCertified: boolean("is_halal_certified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAdvertiserSchema = createInsertSchema(advertisers).omit({
  id: true,
  createdAt: true,
});

export type InsertAdvertiser = z.infer<typeof insertAdvertiserSchema>;
export type Advertiser = typeof advertisers.$inferSelect;

// Ad Campaigns table - campaign settings with budget and targeting
export const adCampaigns = pgTable("ad_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  advertiserId: varchar("advertiser_id").notNull().references(() => advertisers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  status: text("status").notNull().default("draft"), // "draft", "pending_review", "active", "paused", "completed"
  pricingModel: text("pricing_model").notNull().default("cpm"), // "cpm", "cpc", "flat_rate"
  budgetTotal: integer("budget_total").notNull(), // in cents
  budgetDaily: integer("budget_daily"), // in cents
  budgetSpent: integer("budget_spent").notNull().default(0), // in cents
  cpmRate: integer("cpm_rate"), // cost per 1000 impressions in cents
  cpcRate: integer("cpc_rate"), // cost per click in cents
  targetIndustries: text("target_industries").array(),
  targetLocations: text("target_locations").array(),
  targetKeywords: text("target_keywords").array(),
  startsAt: timestamp("starts_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAdCampaignSchema = createInsertSchema(adCampaigns).omit({
  id: true,
  createdAt: true,
  budgetSpent: true,
});

export type InsertAdCampaign = z.infer<typeof insertAdCampaignSchema>;
export type AdCampaign = typeof adCampaigns.$inferSelect;

// Ad Creatives table - the actual ad content
export const adCreatives = pgTable("ad_creatives", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => adCampaigns.id, { onDelete: "cascade" }),
  placement: text("placement").notNull().default("feed"), // "feed", "sidebar", "banner"
  headline: text("headline").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  ctaText: text("cta_text").default("Learn More"), // call to action
  ctaUrl: text("cta_url").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAdCreativeSchema = createInsertSchema(adCreatives).omit({
  id: true,
  createdAt: true,
  impressions: true,
  clicks: true,
});

export type InsertAdCreative = z.infer<typeof insertAdCreativeSchema>;
export type AdCreative = typeof adCreatives.$inferSelect;

// Ad Metrics table - daily aggregates for reporting
export const adMetrics = pgTable("ad_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creativeId: varchar("creative_id").notNull().references(() => adCreatives.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  spend: integer("spend").notNull().default(0), // in cents
});

// Mosques table - mosque organizations
export const mosques = pgTable("mosques", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address"),
  city: text("city"),
  country: text("country"),
  website: text("website"),
  phone: text("phone"),
  description: text("description"),
  imageUrl: text("image_url"),
  isVerified: boolean("is_verified").notNull().default(false),
  adminUserId: varchar("admin_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMosqueSchema = createInsertSchema(mosques).omit({
  id: true,
  createdAt: true,
  isVerified: true,
});

export type InsertMosque = z.infer<typeof insertMosqueSchema>;
export type Mosque = typeof mosques.$inferSelect;

// Mosque Memberships table - links users to mosques with roles
export const mosqueMemberships = pgTable("mosque_memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mosqueId: varchar("mosque_id").notNull().references(() => mosques.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"), // "member", "volunteer", "board", "imam", "admin"
  status: text("status").notNull().default("pending"), // "pending", "approved", "rejected"
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMosqueMembershipSchema = createInsertSchema(mosqueMemberships).omit({
  id: true,
  createdAt: true,
  verifiedAt: true,
});

export type InsertMosqueMembership = z.infer<typeof insertMosqueMembershipSchema>;
export type MosqueMembership = typeof mosqueMemberships.$inferSelect;

// Fundraising Campaigns table
export const fundraisingCampaigns = pgTable("fundraising_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerUserId: varchar("owner_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mosqueId: varchar("mosque_id").references(() => mosques.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  story: text("story"),
  imageUrl: text("image_url"),
  goalAmount: integer("goal_amount").notNull(), // in cents
  raisedAmount: integer("raised_amount").notNull().default(0), // in cents
  currency: text("currency").notNull().default("USD"),
  category: text("category").notNull(), // "education", "healthcare", "mosque", "emergency", "community", "other"
  status: text("status").notNull().default("pending"), // "pending", "active", "completed", "cancelled"
  deadline: timestamp("deadline"),
  launchGoodUrl: text("launch_good_url"), // Link to LaunchGood campaign
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFundraisingCampaignSchema = createInsertSchema(fundraisingCampaigns).omit({
  id: true,
  createdAt: true,
  raisedAmount: true,
});

export type InsertFundraisingCampaign = z.infer<typeof insertFundraisingCampaignSchema>;
export type FundraisingCampaign = typeof fundraisingCampaigns.$inferSelect;

// Donations table
export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => fundraisingCampaigns.id, { onDelete: "cascade" }),
  donorId: varchar("donor_id").references(() => users.id, { onDelete: "set null" }),
  donorName: text("donor_name"), // for anonymous or guest donations
  amount: integer("amount").notNull(), // in cents
  currency: text("currency").notNull().default("USD"),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  message: text("message"),
  status: text("status").notNull().default("pending"), // "pending", "completed", "refunded"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDonationSchema = createInsertSchema(donations).omit({
  id: true,
  createdAt: true,
});

export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donations.$inferSelect;

// Imam Services table - Profiles for imams offering consultation services
export const imamServices = pgTable("imam_services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mosqueId: varchar("mosque_id").references(() => mosques.id, { onDelete: "set null" }),
  title: text("title").notNull(), // "Marriage Counseling", "Spiritual Guidance", etc.
  description: text("description").notNull(),
  specializations: text("specializations").array(), // ["marriage", "fiqh", "quran", "youth"]
  languages: text("languages").array(), // ["english", "arabic", "urdu"]
  pricePerSession: integer("price_per_session").notNull(), // in cents
  sessionDuration: integer("session_duration").notNull().default(30), // in minutes
  isAvailable: boolean("is_available").notNull().default(true),
  rating: integer("rating"), // 1-5 stars, null if no reviews
  totalSessions: integer("total_sessions").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertImamServiceSchema = createInsertSchema(imamServices).omit({
  id: true,
  createdAt: true,
  totalSessions: true,
});

export type InsertImamService = z.infer<typeof insertImamServiceSchema>;
export type ImamService = typeof imamServices.$inferSelect;

// Imam Availability Slots table
export const imamAvailability = pgTable("imam_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").notNull().references(() => imamServices.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0-6 (Sunday-Saturday)
  startTime: text("start_time").notNull(), // "09:00"
  endTime: text("end_time").notNull(), // "17:00"
  isActive: boolean("is_active").notNull().default(true),
});

export const insertImamAvailabilitySchema = createInsertSchema(imamAvailability).omit({
  id: true,
});

export type InsertImamAvailability = z.infer<typeof insertImamAvailabilitySchema>;
export type ImamAvailability = typeof imamAvailability.$inferSelect;

// Imam Bookings table
export const imamBookings = pgTable("imam_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").notNull().references(() => imamServices.id, { onDelete: "cascade" }),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").notNull(), // in minutes
  topic: text("topic"), // brief description of what they want to discuss
  notes: text("notes"),
  status: text("status").notNull().default("pending"), // "pending", "confirmed", "completed", "cancelled"
  paymentStatus: text("payment_status").notNull().default("pending"), // "pending", "paid", "refunded"
  amount: integer("amount").notNull(), // in cents
  meetingUrl: text("meeting_url"), // for video calls
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertImamBookingSchema = createInsertSchema(imamBookings).omit({
  id: true,
  createdAt: true,
});

export type InsertImamBooking = z.infer<typeof insertImamBookingSchema>;
export type ImamBooking = typeof imamBookings.$inferSelect;

// Imam Reviews table
export const imamReviews = pgTable("imam_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").notNull().references(() => imamServices.id, { onDelete: "cascade" }),
  bookingId: varchar("booking_id").notNull().references(() => imamBookings.id, { onDelete: "cascade" }),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertImamReviewSchema = createInsertSchema(imamReviews).omit({
  id: true,
  createdAt: true,
});

export type InsertImamReview = z.infer<typeof insertImamReviewSchema>;
export type ImamReview = typeof imamReviews.$inferSelect;

// Skills table - Professional skills that users can add to their profile
export const skills = pgTable("skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSkillSchema = createInsertSchema(skills).omit({
  id: true,
  createdAt: true,
});

export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skills.$inferSelect;

// Endorsements table - Users can endorse other users' skills
export const endorsements = pgTable("endorsements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  skillId: varchar("skill_id").notNull().references(() => skills.id, { onDelete: "cascade" }),
  endorserId: varchar("endorser_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEndorsementSchema = createInsertSchema(endorsements).omit({
  id: true,
  createdAt: true,
});

export type InsertEndorsement = z.infer<typeof insertEndorsementSchema>;
export type Endorsement = typeof endorsements.$inferSelect;

// Certificates table - Professional certifications
export const certificates = pgTable("certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  issuer: text("issuer").notNull(),
  credentialId: text("credential_id"),
  credentialUrl: text("credential_url"),
  issueDate: text("issue_date"),
  expiryDate: text("expiry_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCertificateSchema = createInsertSchema(certificates).omit({
  id: true,
  createdAt: true,
});

export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = typeof certificates.$inferSelect;

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  actorId: varchar("actor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // "like", "comment", "follow", "job_application"
  postId: varchar("post_id").references(() => posts.id, { onDelete: "cascade" }),
  jobId: varchar("job_id").references(() => jobs.id, { onDelete: "cascade" }),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Marketplace Listings table
export const listings = pgTable("listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // in pence/cents
  category: text("category").notNull(),
  condition: text("condition").notNull(), // "new", "like_new", "good", "fair", "poor"
  images: text("images").array().default([]), // array of image URLs
  location: text("location"),
  city: text("city"),
  postcode: text("postcode"),
  status: text("status").notNull().default("active"), // "active", "sold", "reserved", "deleted"
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertListingSchema = createInsertSchema(listings).omit({
  id: true,
  views: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listings.$inferSelect;

// Saved Listings (favorites)
export const savedListings = pgTable("saved_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  listingId: varchar("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSavedListingSchema = createInsertSchema(savedListings).omit({
  id: true,
  createdAt: true,
});

export type InsertSavedListing = z.infer<typeof insertSavedListingSchema>;
export type SavedListing = typeof savedListings.$inferSelect;