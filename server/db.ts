import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, articles, posts, validationResults, bookmarks, InsertArticle, InsertPost, InsertValidationResult, InsertBookmark, Article, Post, ValidationResult, Bookmark } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * ARTICLES - News aggregation
 */

export async function createArticle(data: InsertArticle): Promise<Article | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.insert(articles).values(data);
    // Fetch the newly created article by sourceUrl
    if (data.sourceUrl) {
      const article = await db.select().from(articles).where(eq(articles.sourceUrl, data.sourceUrl));
      return article[0] || null;
    }
  } catch (error) {
    console.error("Error creating article:", error);
  }
  return null;
}

export async function getArticles(limit = 20, offset = 0): Promise<Article[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(articles)
    .orderBy(desc(articles.publishedAt), desc(articles.fetchedAt))
    .limit(limit)
    .offset(offset);
}

export async function getArticlesByCategory(
  category: string,
  limit = 20,
  offset = 0
): Promise<Article[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(articles)
    .where(eq(articles.category, category))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function getArticleById(id: number): Promise<Article | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(articles).where(eq(articles.id, id));
  return result[0] || null;
}

export async function getArticleByUrl(sourceUrl: string): Promise<Article | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(articles).where(eq(articles.sourceUrl, sourceUrl));
  return result[0] || null;
}

/**
 * POSTS - User-generated content
 */

export async function createPost(data: InsertPost): Promise<Post | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.insert(posts).values(data);
    // Fetch the most recent post by this user
    const userPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.userId, data.userId))
      .orderBy(desc(posts.createdAt))
      .limit(1);
    return userPosts[0] || null;
  } catch (error) {
    console.error("Error creating post:", error);
  }
  return null;
}

export async function getPostById(id: number): Promise<Post | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(posts).where(eq(posts.id, id));
  return result[0] || null;
}

export async function getUserPosts(userId: number, limit = 20, offset = 0): Promise<Post[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getApprovedPosts(limit = 20, offset = 0): Promise<Post[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(posts)
    .where(eq(posts.status, "approved"))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getPendingPosts(limit = 20, offset = 0): Promise<Post[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(posts)
    .where(eq(posts.status, "pending"))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updatePost(
  id: number,
  data: Partial<InsertPost>
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.update(posts).set(data).where(eq(posts.id, id));
}

export async function updatePostStatus(
  id: number,
  status: "pending" | "approved" | "rejected",
  validationScore?: number,
  feedback?: string
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .update(posts)
    .set({
      status,
      validationScore: validationScore ? validationScore.toString() : undefined,
      validationFeedback: feedback,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id));
}

export async function incrementPostViewCount(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const post = await getPostById(id);
  if (post) {
    await db
      .update(posts)
      .set({ viewCount: (post.viewCount || 0) + 1 })
      .where(eq(posts.id, id));
  }
}

export async function incrementPostShareCount(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const post = await getPostById(id);
  if (post) {
    await db
      .update(posts)
      .set({ shareCount: (post.shareCount || 0) + 1 })
      .where(eq(posts.id, id));
  }
}

/**
 * VALIDATION RESULTS
 */

export async function createValidationResult(
  data: InsertValidationResult
): Promise<ValidationResult | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.insert(validationResults).values(data);
    // Fetch the most recent validation result for this post
    const validations = await db
      .select()
      .from(validationResults)
      .where(eq(validationResults.postId, data.postId))
      .orderBy(desc(validationResults.createdAt))
      .limit(1);
    return validations[0] || null;
  } catch (error) {
    console.error("Error creating validation result:", error);
  }
  return null;
}

export async function getValidationResultByPostId(postId: number): Promise<ValidationResult | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(validationResults)
    .where(eq(validationResults.postId, postId));
  return result[0] || null;
}

export async function updateValidationResult(
  id: number,
  data: Partial<InsertValidationResult>
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.update(validationResults).set(data).where(eq(validationResults.id, id));
}

/**
 * BOOKMARKS
 */

export async function addBookmark(userId: number, articleId: number): Promise<Bookmark | null> {
  const db = await getDb();
  if (!db) return null;

  const existing = await db
    .select()
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)));

  if (existing.length > 0) {
    return existing[0];
  }

  try {
    await db.insert(bookmarks).values({ userId, articleId });
    // Fetch the newly created bookmark
    const newBookmarks = await db
      .select()
      .from(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)))
      .orderBy(desc(bookmarks.createdAt))
      .limit(1);
    return newBookmarks[0] || null;
  } catch (error) {
    console.error("Error adding bookmark:", error);
  }
  return null;
}

export async function removeBookmark(userId: number, articleId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .delete(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)));
}

export async function isArticleBookmarked(userId: number, articleId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)));
  return result.length > 0;
}
