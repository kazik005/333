import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth } from "./auth";
import { z } from "zod";
import { openai } from "./replit_integrations/image/client"; // Reuse existing client config

// Import integration routes
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerAudioRoutes } from "./replit_integrations/audio";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  setupAuth(app);

  // Register Integration Routes
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  // === OFFERS ===
  app.get(api.offers.list.path, async (req, res) => {
    const category = req.query.category;
    const offers = await storage.getOffers(typeof category === 'string' ? category : undefined);
    res.json(offers);
  });

  app.get(api.offers.get.path, async (req, res) => {
    const offer = await storage.getOffer(Number(req.params.id));
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    res.json(offer);
  });

  app.post(api.offers.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const offer = await storage.createOffer(req.body);
    res.status(201).json(offer);
  });

  app.patch(api.offers.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const offer = await storage.updateOffer(Number(req.params.id), req.body);
    res.json(offer);
  });

  app.delete(api.offers.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    await storage.deleteOffer(Number(req.params.id));
    res.status(204).send();
  });

  // === ARTICLES ===
  app.get(api.articles.list.path, async (req, res) => {
    const articles = await storage.getArticles();
    res.json(articles);
  });

  app.get(api.articles.get.path, async (req, res) => {
    const article = await storage.getArticle(req.params.slug);
    if (!article) return res.status(404).json({ message: "Article not found" });
    res.json(article);
  });

  app.post(api.articles.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const article = await storage.createArticle(req.body);
    res.status(201).json(article);
  });

  app.post(api.articles.generate.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const { topic, keywords } = req.body;
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a financial content expert. Generate a high-quality, SEO-optimized article in Russian based on the topic. Return JSON with title, summary, and content (HTML formatted)."
          },
          {
            role: "user",
            content: `Topic: ${topic}. Keywords: ${Array.isArray(keywords) ? keywords.join(", ") : ""}`
          }
        ],
        response_format: { type: "json_object" }
      });
      
      const result = JSON.parse(response.choices[0].message.content || "{}");
      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to generate article" });
    }
  });

  // === NEWS ===
  app.get("/api/news", async (req, res) => {
    const news = await storage.getNews();
    res.json(news);
  });

  app.get("/api/news/:slug", async (req, res) => {
    const newsItem = await storage.getNewsItem(req.params.slug);
    if (!newsItem) return res.status(404).json({ message: "News not found" });
    res.json(newsItem);
  });

  app.post("/api/news", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    const newsItem = await storage.createNews(req.body);
    res.status(201).json(newsItem);
  });

  app.patch("/api/news/:id", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    const newsItem = await storage.updateNews(Number(req.params.id), req.body);
    res.json(newsItem);
  });

  app.delete("/api/news/:id", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    await storage.deleteNews(Number(req.params.id));
    res.status(204).send();
  });

  app.post("/api/news/parse", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    try {
      const { url } = req.body;
      // Basic mock parsing for demonstration
      // In a real app, use axios + cheerio or similar
      const result = {
        title: "Спарсенный заголовок новости",
        summary: "Краткое содержание новости, полученное путем парсинга.",
        content: "<p>Полный текст новости, полученный с внешнего ресурса.</p>",
        sourceUrl: url,
        category: "Новости рынка"
      };
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Failed to parse news" });
    }
  });

  app.post("/api/news/rewrite", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    try {
      const { content } = req.body;
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a financial news editor. Rewrite the following news content in Russian to make it unique and engaging, while preserving all key facts. Return JSON with rewritten_content."
          },
          {
            role: "user",
            content: content
          }
        ],
        response_format: { type: "json_object" }
      });
      
      const result = JSON.parse(response.choices[0].message.content || "{}");
      res.json({ content: result.rewritten_content || content });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to rewrite news" });
    }
  });

  // === BUSINESS IDEAS ===
  app.get("/api/business-ideas", async (req, res) => {
    const ideas = await storage.getBusinessIdeas();
    res.json(ideas);
  });

  app.get("/api/business-ideas/:slug", async (req, res) => {
    const idea = await storage.getBusinessIdea(req.params.slug);
    if (!idea) return res.status(404).json({ message: "Idea not found" });
    res.json(idea);
  });

  app.post("/api/business-ideas", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    const idea = await storage.createBusinessIdea(req.body);
    res.status(201).json(idea);
  });

  app.delete("/api/business-ideas/:id", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    await storage.deleteBusinessIdea(Number(req.params.id));
    res.status(204).send();
  });

  app.post("/api/business-ideas/generate", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    try {
      const { topic } = req.body;
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a business consultant. Generate a unique business idea in Russian. Return JSON with title, summary, investmentAmount, profitability, and content (HTML)."
          },
          {
            role: "user",
            content: `Topic: ${topic}`
          }
        ],
        response_format: { type: "json_object" }
      });
      res.json(JSON.parse(response.choices[0].message.content || "{}"));
    } catch (err) {
      res.status(500).json({ message: "Failed to generate business idea" });
    }
  });

  // === FORUM ADMIN ===
  app.post("/api/forum/categories", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "admin") return res.status(401).json({ message: "Unauthorized" });
    const category = await storage.createForumCategory(req.body);
    res.status(201).json(category);
  });

  // === FORUM ===
  app.get(api.forum.categories.path, async (req, res) => {
    const categories = await storage.getForumCategories();
    res.json(categories);
  });

  app.get(api.forum.topics.path, async (req, res) => {
    const topics = await storage.getForumTopics(Number(req.params.categoryId));
    res.json(topics);
  });

  app.post(api.forum.createTopic.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const topic = await storage.createForumTopic({
      ...req.body,
      authorId: (req.user as any).id
    });
    // Create first post
    await storage.createForumPost({
      topicId: topic.id,
      authorId: (req.user as any).id,
      content: req.body.content
    });
    res.status(201).json(topic);
  });

  app.get(api.forum.posts.path, async (req, res) => {
    const posts = await storage.getForumPosts(Number(req.params.topicId));
    await storage.incrementTopicViews(Number(req.params.topicId));
    res.json(posts);
  });

  app.post(api.forum.createPost.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const post = await storage.createForumPost({
      ...req.body,
      authorId: (req.user as any).id
    });
    res.status(201).json(post);
  });

  // === REVIEWS ===
  app.get("/api/reviews/:targetType/:targetId", async (req, res) => {
    const reviews = await storage.getReviews(req.params.targetType, Number(req.params.targetId));
    res.json(reviews);
  });

  app.post("/api/reviews", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const review = await storage.createReview({
      ...req.body,
      userId: (req.user as any).id
    });
    res.status(201).json(review);
  });

  // === CURRENCY ===
  app.get(api.currency.get.path, async (req, res) => {
    const rates = await storage.getCurrencyRates();
    res.json(rates);
  });

  // Seed data function
  async function seed() {
    // Categories
    const categories = await storage.getForumCategories();
    if (categories.length === 0) {
      await db.insert(schema.forumCategories).values([
        { name: "General Financial Discussion", slug: "general", description: "Talk about anything finance related", order: 1 },
        { name: "Investment Strategies", slug: "investing", description: "Share your investment tips", order: 2 },
        { name: "Credit & Loans", slug: "credits", description: "Help with loans and mortgages", order: 3 },
      ]);
    }
    
    // Currency rates dummy data (real app would fetch from API)
    const rates = await storage.getCurrencyRates();
    if (rates.length === 0) {
      await storage.updateCurrencyRate("USD/RUB", "92.50");
      await storage.updateCurrencyRate("EUR/RUB", "101.20");
    }
  }

  // Run seed
  seed().catch(console.error);

  return httpServer;
}

import * as schema from "@shared/schema";
import { db } from "./db";
