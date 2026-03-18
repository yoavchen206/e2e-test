import { eq, desc } from 'drizzle-orm';
import type { DrizzleDb } from '../db.provider';
import { aiFeedback, type AiFeedback, type NewAiFeedback } from '../schema';

// ============================================================
// AI Feedback Repository
// ============================================================

/** Record a thumbs-up or thumbs-down rating */
export async function createAiFeedback(
  db: DrizzleDb,
  data: NewAiFeedback,
): Promise<AiFeedback> {
  const [feedback] = await db.insert(aiFeedback).values(data).returning();
  return feedback;
}

/** List recent feedback for a user (for admin dashboards / quality review) */
export async function listFeedbackByUser(
  db: DrizzleDb,
  userId: string,
  limit = 50,
): Promise<AiFeedback[]> {
  return db
    .select()
    .from(aiFeedback)
    .where(eq(aiFeedback.userId, userId))
    .orderBy(desc(aiFeedback.createdAt))
    .limit(limit);
}

/** List all feedback ordered by newest (admin analytics) */
export async function listAllFeedback(
  db: DrizzleDb,
  limit = 200,
): Promise<AiFeedback[]> {
  return db
    .select()
    .from(aiFeedback)
    .orderBy(desc(aiFeedback.createdAt))
    .limit(limit);
}
