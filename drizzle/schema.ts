import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Articles table - stores fetched Oracle news from RSS feeds and APIs
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  content: text("content"),
  source: varchar("source", { length: 255 }).notNull(), // e.g., "Oracle Press Releases"
  sourceUrl: varchar("sourceUrl", { length: 500 }).notNull().unique(),
  publishedAt: timestamp("publishedAt"),
  fetchedAt: timestamp("fetchedAt").defaultNow().notNull(),
  category: varchar("category", { length: 100 }), // e.g., "AI", "Cloud", "Database"
  imageUrl: varchar("imageUrl", { length: 500 }),
  isVerified: boolean("isVerified").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// User-generated posts about Oracle
export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  imageUrl: varchar("imageUrl", { length: 500 }),
  topic: varchar("topic", { length: 100 }),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  validationScore: decimal("validationScore", { precision: 5, scale: 2 }),
  validationFeedback: text("validationFeedback"),
  viewCount: int("viewCount").default(0).notNull(),
  shareCount: int("shareCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Validation results - detailed AI validation data for posts
export const validationResults = mysqlTable("validationResults", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  relevanceScore: decimal("relevanceScore", { precision: 5, scale: 2 }),
  authenticityScore: decimal("authenticityScore", { precision: 5, scale: 2 }),
  aiGeneratedProbability: decimal("aiGeneratedProbability", { precision: 5, scale: 2 }),
  moderationStatus: varchar("moderationStatus", { length: 50 }),
  moderationReason: text("moderationReason"),
  overallStatus: mysqlEnum("overallStatus", ["approved", "rejected", "pending_review"]).default("pending_review").notNull(),
  feedback: text("feedback"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Bookmarks - user saved articles
export const bookmarks = mysqlTable("bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  articleId: int("articleId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Export types
export type Article = typeof articles.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type ValidationResult = typeof validationResults.$inferSelect;
export type Bookmark = typeof bookmarks.$inferSelect;

export type InsertArticle = typeof articles.$inferInsert;
export type InsertPost = typeof posts.$inferInsert;
export type InsertValidationResult = typeof validationResults.$inferInsert;
export type InsertBookmark = typeof bookmarks.$inferInsert;
