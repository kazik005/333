import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import chat models to export them
export * from "./models/chat";

// === USERS ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"), // 'admin' | 'user'
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });

// === OFFERS (Financial products) ===
export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  link: text("link").notNull(),
  imageUrl: text("image_url"),
  category: text("category").notNull(), // e.g., 'Credit Cards', 'Loans'
  interestRate: text("interest_rate"), // e.g., "from 5.9%"
  amountRange: text("amount_range"), // e.g., "10k - 5M"
  termRange: text("term_range"), // e.g., "1 - 5 years"
  isPromoted: boolean("is_promoted").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertOfferSchema = createInsertSchema(offers).omit({ id: true, createdAt: true });

// === ARTICLES (CMS) ===
export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  summary: text("summary"),
  imageUrl: text("image_url"),
  category: text("category").notNull(),
  authorId: integer("author_id").references(() => users.id),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertArticleSchema = createInsertSchema(articles).omit({ id: true, createdAt: true });

// === FORUM ===
export const forumCategories = pgTable("forum_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  order: integer("order").default(0),
});

export const forumTopics = pgTable("forum_topics", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  categoryId: integer("category_id").references(() => forumCategories.id).notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id").references(() => forumTopics.id).notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === CURRENCY RATES ===
export const currencyRates = pgTable("currency_rates", {
  id: serial("id").primaryKey(),
  pair: text("pair").notNull().unique(), // USD/RUB, EUR/RUB
  rate: decimal("rate").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// === NEWS ===
export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  summary: text("summary"),
  imageUrl: text("image_url"),
  sourceUrl: text("source_url"),
  category: text("category").notNull(),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNewsSchema = createInsertSchema(news).omit({ id: true, createdAt: true });

// === BUSINESS IDEAS ===
export const businessIdeas = pgTable("business_ideas", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  summary: text("summary"),
  imageUrl: text("image_url"),
  sourceUrl: text("source_url"),
  category: text("category").notNull(),
  investmentAmount: text("investment_amount"), // e.g., "от 100 000 руб."
  profitability: text("profitability"), // e.g., "20-30% в год"
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBusinessIdeaSchema = createInsertSchema(businessIdeas).omit({ id: true, createdAt: true });

// === REVIEWS ===
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  targetType: text("target_type").notNull(), // 'offer' | 'article'
  targetId: integer("target_id").notNull(),
  rating: integer("rating").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

// === TYPES ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Offer = typeof offers.$inferSelect;
export type InsertOffer = z.infer<typeof insertOfferSchema>;

export type Article = typeof articles.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;

export type News = typeof news.$inferSelect;
export type InsertNews = z.infer<typeof insertNewsSchema>;

export type BusinessIdea = typeof businessIdeas.$inferSelect;
export type InsertBusinessIdea = z.infer<typeof insertBusinessIdeaSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type ForumCategory = typeof forumCategories.$inferSelect;
export type ForumTopic = typeof forumTopics.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;

export type CurrencyRate = typeof currencyRates.$inferSelect;

// === API CONTRACT TYPES ===
export type CreateOfferRequest = InsertOffer;
export type UpdateOfferRequest = Partial<InsertOffer>;

export type CreateArticleRequest = InsertArticle;
export type UpdateArticleRequest = Partial<InsertArticle>;
export type GenerateArticleRequest = { topic: string; keywords?: string[] };

export type CreateNewsRequest = InsertNews;
export type UpdateNewsRequest = Partial<InsertNews>;
export type ParseNewsRequest = { url: string };
export type RewriteNewsRequest = { content: string };

export type CreateTopicRequest = { title: string; categoryId: number; content: string };
export type CreatePostRequest = { topicId: number; content: string };

export type AuthResponse = User;
