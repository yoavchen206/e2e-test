import { eq, and, desc, sql, count } from 'drizzle-orm';
import type { DrizzleDb } from '../db.provider';
import {
  inspirationItems,
  savedInspiration,
  type InspirationItem,
  type NewInspirationItem,
  type SavedInspiration,
} from '../schema';
import type { InspirationCategory } from '@resumeapp/shared-types';

// ============================================================
// Inspiration Repository
// ============================================================

export interface ListInspirationOptions {
  category?: InspirationCategory;
  page: number;
  limit: number;
  userId?: string;
}

export interface InspirationItemWithSaved extends InspirationItem {
  isSaved: boolean;
}

export interface PaginatedInspirationResult {
  items: InspirationItemWithSaved[];
  total: number;
}

/** List published inspiration items with optional category filter + pagination */
export async function listInspirationItems(
  db: DrizzleDb,
  opts: ListInspirationOptions,
): Promise<PaginatedInspirationResult> {
  const { category, page, limit, userId } = opts;
  const offset = (page - 1) * limit;

  // Build where conditions
  const conditions = [eq(inspirationItems.isPublished, true)];
  if (category) {
    conditions.push(eq(inspirationItems.category, category));
  }

  const whereClause = and(...conditions);

  // Fetch items
  const rows = await db
    .select()
    .from(inspirationItems)
    .where(whereClause)
    .orderBy(
      sql`${inspirationItems.sortOrder} ASC`,
      desc(inspirationItems.createdAt),
    )
    .limit(limit)
    .offset(offset);

  // Count total (for pagination meta)
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(inspirationItems)
    .where(whereClause);

  // Resolve isSaved per item if userId provided
  let savedSet = new Set<string>();
  if (userId && rows.length > 0) {
    const saved = await db
      .select({ inspirationId: savedInspiration.inspirationId })
      .from(savedInspiration)
      .where(
        and(
          eq(savedInspiration.userId, userId),
          sql`${savedInspiration.inspirationId} = ANY(ARRAY[${sql.join(
            rows.map((r) => sql`${r.id}::uuid`),
            sql`, `,
          )}])`,
        ),
      );
    savedSet = new Set(saved.map((s) => s.inspirationId));
  }

  const items: InspirationItemWithSaved[] = rows.map((item) => ({
    ...item,
    isSaved: savedSet.has(item.id),
  }));

  return { items, total: Number(total) };
}

/** Get a single inspiration item */
export async function findInspirationById(
  db: DrizzleDb,
  id: string,
  userId?: string,
): Promise<InspirationItemWithSaved | undefined> {
  const [item] = await db
    .select()
    .from(inspirationItems)
    .where(eq(inspirationItems.id, id))
    .limit(1);

  if (!item) return undefined;

  let isSaved = false;
  if (userId) {
    const [saved] = await db
      .select()
      .from(savedInspiration)
      .where(
        and(
          eq(savedInspiration.userId, userId),
          eq(savedInspiration.inspirationId, id),
        ),
      )
      .limit(1);
    isSaved = !!saved;
  }

  return { ...item, isSaved };
}

/** Bookmark an inspiration item for a user */
export async function saveInspiration(
  db: DrizzleDb,
  userId: string,
  inspirationId: string,
): Promise<SavedInspiration> {
  const [saved] = await db
    .insert(savedInspiration)
    .values({ userId, inspirationId })
    .onConflictDoNothing()
    .returning();
  // onConflictDoNothing may return empty if already exists — re-fetch
  if (saved) return saved;
  const [existing] = await db
    .select()
    .from(savedInspiration)
    .where(
      and(
        eq(savedInspiration.userId, userId),
        eq(savedInspiration.inspirationId, inspirationId),
      ),
    )
    .limit(1);
  return existing;
}

/** Remove a bookmark */
export async function unsaveInspiration(
  db: DrizzleDb,
  userId: string,
  inspirationId: string,
): Promise<void> {
  await db
    .delete(savedInspiration)
    .where(
      and(
        eq(savedInspiration.userId, userId),
        eq(savedInspiration.inspirationId, inspirationId),
      ),
    );
}

/** List all bookmarked items for a user, newest bookmark first */
export async function listSavedInspiration(
  db: DrizzleDb,
  userId: string,
): Promise<InspirationItemWithSaved[]> {
  const rows = await db
    .select({
      item: inspirationItems,
    })
    .from(savedInspiration)
    .innerJoin(
      inspirationItems,
      eq(savedInspiration.inspirationId, inspirationItems.id),
    )
    .where(eq(savedInspiration.userId, userId))
    .orderBy(desc(savedInspiration.createdAt));

  return rows.map(({ item }) => ({ ...item, isSaved: true }));
}

/** Upsert an inspiration item (used by admin seed) */
export async function upsertInspirationItem(
  db: DrizzleDb,
  data: NewInspirationItem,
): Promise<InspirationItem> {
  const [item] = await db
    .insert(inspirationItems)
    .values(data)
    .onConflictDoUpdate({
      target: inspirationItems.id,
      set: {
        title: data.title,
        description: data.description,
        category: data.category,
        imageUrl: data.imageUrl,
        thumbnailUrl: data.thumbnailUrl,
        closestTemplateId: data.closestTemplateId,
        tags: data.tags,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
      },
    })
    .returning();
  return item;
}
