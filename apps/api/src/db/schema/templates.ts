import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// ============================================================
// TEMPLATES TABLE
// Server-side configurable template catalog (FR-04, FS-03).
// Allows pushing new templates without app update.
// ============================================================
export const templates = pgTable(
  'templates',
  {
    /** e.g. 'T01', 'T02' */
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    /** Style descriptors e.g. ['minimal', 'ats-friendly'] */
    styleTags: text('style_tags')
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    /** Target persona labels e.g. ['software-engineer', 'student'] */
    targetPersonas: text('target_personas')
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    tier: text('tier', { enum: ['free', 'pro'] })
      .notNull()
      .default('free'),
    /** R2 CDN URL */
    thumbnailUrl: text('thumbnail_url').notNull(),
    /** Handlebars/Mustache HTML template for PDF rendering */
    htmlTemplate: text('html_template').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('idx_templates_tier').on(table.tier),
    index('idx_templates_active').on(table.isActive),
  ],
);

export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;
