// ============================================================
// schema/templates.ts — Template catalog table
// Server-side configurable; allows new templates without app update
// ============================================================

import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const templates = pgTable(
  'templates',
  {
    /** e.g. 'T01', 'T02' */
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    styleTags: text('style_tags').array().notNull().default(sql`'{}'::text[]`),
    targetPersonas: text('target_personas')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    tier: text('tier', { enum: ['free', 'pro'] })
      .notNull()
      .default('free'),
    /** R2 CDN URL */
    thumbnailUrl: text('thumbnail_url').notNull(),
    /** Handlebars/Mustache HTML for PDF renderer */
    htmlTemplate: text('html_template').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
  },
  (table) => [
    index('idx_templates_tier').on(table.tier),
    index('idx_templates_active').on(table.isActive),
  ],
);

export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;
