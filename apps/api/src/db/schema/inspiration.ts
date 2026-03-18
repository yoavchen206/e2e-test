import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';
import { templates } from './templates';

// ============================================================
// INSPIRATION_ITEMS TABLE
// Curated portfolio / resume examples for the inspiration board
// ============================================================
export const inspirationItems = pgTable(
  'inspiration_items',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: text('title'),
    /** 1-3 sentence style description */
    description: text('description'),
    /**
     * Category: tech | design | business | healthcare | creative | finance
     */
    category: text('category', {
      enum: ['tech', 'design', 'business', 'healthcare', 'creative', 'finance'],
    }).notNull(),
    /** R2 CDN URL (high-res preview) */
    imageUrl: text('image_url').notNull(),
    /** R2 CDN URL (optimized card thumbnail) */
    thumbnailUrl: text('thumbnail_url').notNull(),
    closestTemplateId: text('closest_template_id').references(
      () => templates.id,
    ),
    /** Searchable tags e.g. ['minimal', 'ats-friendly', 'engineering'] */
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    isPublished: boolean('is_published').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('idx_inspiration_category').on(table.category),
    index('idx_inspiration_published').on(table.isPublished, table.sortOrder),
    // GIN index for array-contains queries on tags
    index('idx_inspiration_tags_gin').using('gin', table.tags),
  ],
);

export type InspirationItem = typeof inspirationItems.$inferSelect;
export type NewInspirationItem = typeof inspirationItems.$inferInsert;

// ============================================================
// SAVED_INSPIRATION TABLE
// User bookmarks of inspiration items (FR-06.7)
// ============================================================
export const savedInspiration = pgTable(
  'saved_inspiration',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    inspirationId: uuid('inspiration_id')
      .notNull()
      .references(() => inspirationItems.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.inspirationId] }),
    index('idx_saved_inspiration_user').on(table.userId, table.createdAt),
  ],
);

export type SavedInspiration = typeof savedInspiration.$inferSelect;
export type NewSavedInspiration = typeof savedInspiration.$inferInsert;
