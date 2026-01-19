import { 
  users, offers, articles, news, forumCategories, forumTopics, forumPosts, currencyRates, businessIdeas,
  type User, type InsertUser, type Offer, type InsertOffer, type Article, type InsertArticle,
  type News, type InsertNews, type BusinessIdea, type InsertBusinessIdea,
  type ForumCategory, type ForumTopic, type ForumPost, type CurrencyRate
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Offers
  getOffers(category?: string): Promise<Offer[]>;
  getOffer(id: number): Promise<Offer | undefined>;
  createOffer(offer: InsertOffer): Promise<Offer>;
  updateOffer(id: number, updates: Partial<InsertOffer>): Promise<Offer>;
  deleteOffer(id: number): Promise<void>;

  // Articles
  getArticles(): Promise<(Article & { author: User | null })[]>;
  getArticle(slug: string): Promise<(Article & { author: User | null }) | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: number, updates: Partial<InsertArticle>): Promise<Article>;
  deleteArticle(id: number): Promise<void>;

  // News
  getNews(): Promise<News[]>;
  getNewsItem(slug: string): Promise<News | undefined>;
  createNews(news: InsertNews): Promise<News>;
  updateNews(id: number, updates: Partial<InsertNews>): Promise<News>;
  deleteNews(id: number): Promise<void>;

  // Business Ideas
  getBusinessIdeas(): Promise<BusinessIdea[]>;
  getBusinessIdea(slug: string): Promise<BusinessIdea | undefined>;
  createBusinessIdea(idea: InsertBusinessIdea): Promise<BusinessIdea>;
  deleteBusinessIdea(id: number): Promise<void>;

  // Forum
  getForumCategories(): Promise<ForumCategory[]>;
  createForumCategory(category: { name: string; slug: string; description?: string }): Promise<ForumCategory>;
  getForumTopics(categoryId: number): Promise<(ForumTopic & { author: User })[]>;
  createForumTopic(topic: { title: string; categoryId: number; authorId: number }): Promise<ForumTopic>;
  getForumPosts(topicId: number): Promise<(ForumPost & { author: User })[]>;
  createForumPost(post: { topicId: number; authorId: number; content: string }): Promise<ForumPost>;
  incrementTopicViews(id: number): Promise<void>;

  // Currency
  getCurrencyRates(): Promise<CurrencyRate[]>;
  updateCurrencyRate(pair: string, rate: string): Promise<CurrencyRate>;

  // Reviews
  getReviews(targetType: string, targetId: number): Promise<(Review & { user: User })[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Offers
  async getOffers(category?: string): Promise<Offer[]> {
    if (category) {
      return db.select().from(offers).where(eq(offers.category, category));
    }
    return db.select().from(offers);
  }

  async getOffer(id: number): Promise<Offer | undefined> {
    const [offer] = await db.select().from(offers).where(eq(offers.id, id));
    return offer;
  }

  async createOffer(insertOffer: InsertOffer): Promise<Offer> {
    const [offer] = await db.insert(offers).values(insertOffer).returning();
    return offer;
  }

  async updateOffer(id: number, updates: Partial<InsertOffer>): Promise<Offer> {
    const [offer] = await db.update(offers).set(updates).where(eq(offers.id, id)).returning();
    return offer;
  }

  async deleteOffer(id: number): Promise<void> {
    await db.delete(offers).where(eq(offers.id, id));
  }

  // Articles
  async getArticles(): Promise<(Article & { author: User | null })[]> {
    const result = await db.select({
      article: articles,
      author: users
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .orderBy(desc(articles.createdAt));

    return result.map(r => ({ ...r.article, author: r.author }));
  }

  async getArticle(slug: string): Promise<(Article & { author: User | null }) | undefined> {
    const [result] = await db.select({
      article: articles,
      author: users
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(eq(articles.slug, slug));

    if (!result) return undefined;
    return { ...result.article, author: result.author };
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const [article] = await db.insert(articles).values(insertArticle).returning();
    return article;
  }

  async updateArticle(id: number, updates: Partial<InsertArticle>): Promise<Article> {
    const [article] = await db.update(articles).set(updates).where(eq(articles.id, id)).returning();
    return article;
  }

  async deleteArticle(id: number): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }

  // News
  async getNews(): Promise<News[]> {
    return db.select().from(news).orderBy(desc(news.createdAt));
  }

  async getNewsItem(slug: string): Promise<News | undefined> {
    const [item] = await db.select().from(news).where(eq(news.slug, slug));
    return item;
  }

  async createNews(insertNews: InsertNews): Promise<News> {
    const [item] = await db.insert(news).values(insertNews).returning();
    return item;
  }

  async updateNews(id: number, updates: Partial<InsertNews>): Promise<News> {
    const [item] = await db.update(news).set(updates).where(eq(news.id, id)).returning();
    return item;
  }

  async deleteNews(id: number): Promise<void> {
    await db.delete(news).where(eq(news.id, id));
  }

  // Business Ideas
  async getBusinessIdeas(): Promise<BusinessIdea[]> {
    return db.select().from(businessIdeas).orderBy(desc(businessIdeas.createdAt));
  }

  async getBusinessIdea(slug: string): Promise<BusinessIdea | undefined> {
    const [idea] = await db.select().from(businessIdeas).where(eq(businessIdeas.slug, slug));
    return idea;
  }

  async createBusinessIdea(insertIdea: InsertBusinessIdea): Promise<BusinessIdea> {
    const [idea] = await db.insert(businessIdeas).values(insertIdea).returning();
    return idea;
  }

  async deleteBusinessIdea(id: number): Promise<void> {
    await db.delete(businessIdeas).where(eq(businessIdeas.id, id));
  }

  // Forum
  async getForumCategories(): Promise<ForumCategory[]> {
    return db.select().from(forumCategories).orderBy(forumCategories.order);
  }

  async createForumCategory(category: { name: string; slug: string; description?: string }): Promise<ForumCategory> {
    const [newCategory] = await db.insert(forumCategories).values(category).returning();
    return newCategory;
  }

  async getForumTopics(categoryId: number): Promise<(ForumTopic & { author: User })[]> {
    const result = await db.select({
      topic: forumTopics,
      author: users
    })
    .from(forumTopics)
    .innerJoin(users, eq(forumTopics.authorId, users.id))
    .where(eq(forumTopics.categoryId, categoryId))
    .orderBy(desc(forumTopics.createdAt));

    return result.map(r => ({ ...r.topic, author: r.author }));
  }

  async createForumTopic(topic: { title: string; categoryId: number; authorId: number }): Promise<ForumTopic> {
    const [newTopic] = await db.insert(forumTopics).values(topic).returning();
    return newTopic;
  }

  async getForumPosts(topicId: number): Promise<(ForumPost & { author: User })[]> {
    const result = await db.select({
      post: forumPosts,
      author: users
    })
    .from(forumPosts)
    .innerJoin(users, eq(forumPosts.authorId, users.id))
    .where(eq(forumPosts.topicId, topicId))
    .orderBy(forumPosts.createdAt);

    return result.map(r => ({ ...r.post, author: r.author }));
  }

  async createForumPost(post: { topicId: number; authorId: number; content: string }): Promise<ForumPost> {
    const [newPost] = await db.insert(forumPosts).values(post).returning();
    return newPost;
  }

  async incrementTopicViews(id: number): Promise<void> {
    // Basic increment, could be improved with raw SQL
    const [topic] = await db.select().from(forumTopics).where(eq(forumTopics.id, id));
    if (topic) {
      await db.update(forumTopics).set({ views: (topic.views || 0) + 1 }).where(eq(forumTopics.id, id));
    }
  }

  // Currency
  async getCurrencyRates(): Promise<CurrencyRate[]> {
    return db.select().from(currencyRates);
  }

  async updateCurrencyRate(pair: string, rate: string): Promise<CurrencyRate> {
    // Upsert equivalent
    const existing = await db.select().from(currencyRates).where(eq(currencyRates.pair, pair));
    if (existing.length > 0) {
      const [updated] = await db.update(currencyRates)
        .set({ rate: rate, updatedAt: new Date() })
        .where(eq(currencyRates.pair, pair))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(currencyRates).values({ pair, rate }).returning();
      return created;
    }
  }

  // Reviews
  async getReviews(targetType: string, targetId: number): Promise<(Review & { user: User })[]> {
    const result = await db.select({
      review: reviews,
      user: users
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.targetType, targetType))
    .where(eq(reviews.targetId, targetId))
    .orderBy(desc(reviews.createdAt));

    return result.map(r => ({ ...r.review, user: r.user }));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();
    return review;
  }
}

export const storage = new DatabaseStorage();
