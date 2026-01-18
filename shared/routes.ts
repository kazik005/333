import { z } from 'zod';
import { insertUserSchema, insertOfferSchema, insertArticleSchema, users, offers, articles, forumCategories, forumTopics, forumPosts, currencyRates } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<typeof users.$inferSelect | null>(), // Can be null if not logged in
      },
    },
  },
  offers: {
    list: {
      method: 'GET' as const,
      path: '/api/offers',
      input: z.object({ category: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof offers.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/offers/:id',
      responses: {
        200: z.custom<typeof offers.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/offers',
      input: insertOfferSchema,
      responses: {
        201: z.custom<typeof offers.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/offers/:id',
      input: insertOfferSchema.partial(),
      responses: {
        200: z.custom<typeof offers.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/offers/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  articles: {
    list: {
      method: 'GET' as const,
      path: '/api/articles',
      responses: {
        200: z.array(z.custom<typeof articles.$inferSelect & { author: typeof users.$inferSelect | null }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/articles/:slug',
      responses: {
        200: z.custom<typeof articles.$inferSelect & { author: typeof users.$inferSelect | null }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/articles',
      input: insertArticleSchema,
      responses: {
        201: z.custom<typeof articles.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/articles/generate',
      input: z.object({ topic: z.string(), keywords: z.array(z.string()).optional() }),
      responses: {
        200: z.object({ content: z.string(), title: z.string(), summary: z.string() }),
        500: errorSchemas.internal,
      },
    },
  },
  forum: {
    categories: {
      method: 'GET' as const,
      path: '/api/forum/categories',
      responses: {
        200: z.array(z.custom<typeof forumCategories.$inferSelect>()),
      },
    },
    topics: {
      method: 'GET' as const,
      path: '/api/forum/categories/:categoryId/topics',
      responses: {
        200: z.array(z.custom<typeof forumTopics.$inferSelect & { author: typeof users.$inferSelect }>()),
      },
    },
    createTopic: {
      method: 'POST' as const,
      path: '/api/forum/topics',
      input: z.object({ title: z.string(), categoryId: z.number(), content: z.string() }),
      responses: {
        201: z.custom<typeof forumTopics.$inferSelect>(),
      },
    },
    posts: {
      method: 'GET' as const,
      path: '/api/forum/topics/:topicId/posts',
      responses: {
        200: z.array(z.custom<typeof forumPosts.$inferSelect & { author: typeof users.$inferSelect }>()),
      },
    },
    createPost: {
      method: 'POST' as const,
      path: '/api/forum/posts',
      input: z.object({ topicId: z.number(), content: z.string() }),
      responses: {
        201: z.custom<typeof forumPosts.$inferSelect>(),
      },
    },
  },
  currency: {
    get: {
      method: 'GET' as const,
      path: '/api/currency',
      responses: {
        200: z.array(z.custom<typeof currencyRates.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
