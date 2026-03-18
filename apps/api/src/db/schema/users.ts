// ============================================================
// schema/users.ts — Users table (mirrors Supabase Auth users)
// ============================================================

import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const users = pgTable(
  'users',
  {
    /** Matches Supabase auth.users.id */
    id: uuid('id').primaryKey(),
    email: text('email').notNull().unique(),
    displayName: text('display_name'),
    /** R2 CDN URL or Google avatar URL */
    avatarUrl: text('avatar_url'),
    tier: text('tier', { enum: ['free', 'pro'] })
      .notNull()
      .default('free'),
    exportCount: integer('export_count').notNull().default(0),
    /** NFR-07.1: data training opt-out */
    aiOptOut: boolean('ai_opt_out').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
    /** Soft-delete for GDPR 30-day window */
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    index('idx_users_email').on(table.email),
    index('idx_users_deleted_at').on(table.deletedAt),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
