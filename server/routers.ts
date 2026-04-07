import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // News Feed API
  news: router({
    getFeed: publicProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(50).default(20),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        const articles = await db.getArticles(input.limit, input.offset);
        return { articles, count: articles.length };
      }),

    getByCategory: publicProcedure
      .input(
        z.object({
          category: z.string(),
          limit: z.number().min(1).max(50).default(20),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        const articles = await db.getArticlesByCategory(input.category, input.limit, input.offset);
        return { articles, count: articles.length };
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getArticleById(input.id);
      }),
  }),

  // User Posts API
  posts: router({
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(500),
          content: z.string().min(1).max(5000),
          topic: z.string().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const post = await db.createPost({
          userId: ctx.user.id,
          title: input.title,
          content: input.content,
          topic: input.topic,
          imageUrl: input.imageUrl,
          status: "pending",
        });

        if (!post) {
          throw new Error("Failed to create post");
        }

        // Trigger AI validation asynchronously
        validatePostContent(post.id, input.content, ctx.user.id).catch((error) => {
          console.error("Error validating post:", error);
        });

        return post;
      }),

    getMyPosts: protectedProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(50).default(20),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        const posts = await db.getUserPosts(ctx.user.id, input.limit, input.offset);
        return { posts, count: posts.length };
      }),

    getApproved: publicProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(50).default(20),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        const posts = await db.getApprovedPosts(input.limit, input.offset);
        return { posts, count: posts.length };
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const post = await db.getPostById(input.id);
        if (post) {
          await db.incrementPostViewCount(input.id);
        }
        return post;
      }),

    share: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.incrementPostShareCount(input.id);
        return { success: true };
      }),

    getValidationStatus: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .query(async ({ input }) => {
        const validation = await db.getValidationResultByPostId(input.postId);
        return validation;
      }),
  }),

  // Bookmarks API
  bookmarks: router({
    add: protectedProcedure
      .input(z.object({ articleId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const bookmark = await db.addBookmark(ctx.user.id, input.articleId);
        return bookmark;
      }),

    remove: protectedProcedure
      .input(z.object({ articleId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeBookmark(ctx.user.id, input.articleId);
        return { success: true };
      }),

    isBookmarked: protectedProcedure
      .input(z.object({ articleId: z.number() }))
      .query(async ({ ctx, input }) => {
        const bookmarked = await db.isArticleBookmarked(ctx.user.id, input.articleId);
        return { bookmarked };
      }),
  }),
});

export type AppRouter = typeof appRouter;

/**
 * AI Validation Helper Function
 * Runs asynchronously to validate post content
 */
async function validatePostContent(postId: number, content: string, userId: number) {
  try {
    // Step 1: Check if content is about Oracle using LLM
    const relevanceResponse = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert at identifying Oracle Corporation-related content. Respond with ONLY a JSON object.",
        },
        {
          role: "user",
          content: `Analyze this text and determine if it's about Oracle Corporation (the technology/cloud company). Respond with JSON: {"isOracleRelated": boolean, "confidence": 0-100, "reason": "brief explanation"}. Text: "${content}"`,
        },
      ],
      response_format: { type: "json_object" } as any,
    });

    let relevanceScore = 0;
    let relevanceReason = "Unable to parse relevance check";

    try {
      const content = relevanceResponse.choices[0].message.content;
      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const relevanceData = JSON.parse(contentStr);
      relevanceScore = relevanceData.isOracleRelated ? relevanceData.confidence : 0;
      relevanceReason = relevanceData.reason;
    } catch (parseError) {
      console.error("Error parsing relevance response:", parseError);
    }

    // Step 2: Check for AI-generated content
    const aiCheckResponse = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an AI content detector. Analyze if the text appears to be AI-generated. Respond with ONLY a JSON object.",
        },
        {
          role: "user",
          content: `Analyze this text for signs of AI generation. Respond with JSON: {"likelyAIGenerated": boolean, "probability": 0-100, "indicators": ["list", "of", "indicators"]}. Text: "${content}"`,
        },
      ],
      response_format: { type: "json_object" } as any,
    });

    let aiProbability = 0;
    try {
      const content = aiCheckResponse.choices[0].message.content;
      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const aiData = JSON.parse(contentStr);
      aiProbability = aiData.probability || 0;
    } catch (parseError) {
      console.error("Error parsing AI check response:", parseError);
    }

    // Step 3: Check content safety and authenticity
    const authenticityResponse = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a content authenticity checker. Respond with ONLY a JSON object.",
        },
        {
          role: "user",
          content: `Evaluate this Oracle-related content for authenticity and potential misinformation. Respond with JSON: {"authenticityScore": 0-100, "issues": ["list", "of", "issues"], "recommendation": "approve|reject|review"}. Text: "${content}"`,
        },
      ],
      response_format: { type: "json_object" } as any,
    });

    let authenticityScore = 50;
    let recommendation = "review";
    try {
      const content = authenticityResponse.choices[0].message.content;
      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const authData = JSON.parse(contentStr);
      authenticityScore = authData.authenticityScore || 50;
      recommendation = authData.recommendation || "review";
    } catch (parseError) {
      console.error("Error parsing authenticity response:", parseError);
    }

    // Step 4: Determine final status
    let overallStatus: "pending" | "approved" | "rejected" = "pending";
    let feedback = "";

    if (relevanceScore < 50) {
      overallStatus = "rejected";
      feedback = "Content does not appear to be about Oracle Corporation.";
    } else if (aiProbability > 80) {
      overallStatus = "rejected";
      feedback = "Content appears to be AI-generated. Please submit original content.";
    } else if (authenticityScore > 75 && recommendation === "approve") {
      overallStatus = "approved";
      feedback = "Content approved. Thank you for contributing!";
    } else if (authenticityScore < 40 || recommendation === "reject") {
      overallStatus = "rejected";
      feedback = "Content failed authenticity checks. Please verify your information.";
    } else {
      overallStatus = "pending";
      feedback = "Content is under review by our moderation team.";
    }

    // Step 5: Save validation result
    const validationScore = (relevanceScore + authenticityScore) / 2;
    const validationOverallStatus: "approved" | "rejected" | "pending_review" = 
      overallStatus === "approved" ? "approved" : 
      overallStatus === "rejected" ? "rejected" : 
      "pending_review";
    
    await db.createValidationResult({
      postId: postId,
      userId: userId,
      relevanceScore: relevanceScore.toString(),
      authenticityScore: authenticityScore.toString(),
      aiGeneratedProbability: aiProbability.toString(),
      moderationStatus: "safe",
      overallStatus: validationOverallStatus,
      feedback: feedback,
    });

    // Step 6: Update post status
    await db.updatePostStatus(postId, overallStatus, validationScore, feedback);

    console.log(`Post ${postId} validation complete: ${overallStatus}`);
  } catch (error) {
    console.error("Error during post validation:", error);
    // Mark as pending if validation fails
    await db.updatePostStatus(postId, "pending", 50, "Validation error - pending manual review");
    // Also create a validation result for tracking
    await db.createValidationResult({
      postId: postId,
      userId: userId,
      relevanceScore: "0",
      authenticityScore: "0",
      aiGeneratedProbability: "0",
      moderationStatus: "safe",
      overallStatus: "pending_review",
      feedback: "Validation error - pending manual review",
    });
  }
}
