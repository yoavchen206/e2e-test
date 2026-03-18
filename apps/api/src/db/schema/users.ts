import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';

// ============================================================
// USERS TABLE
// Mirrors Supabase Auth users; extended profile data lives here
// ============================================================
export const users = pgTable(
  'users',
  {
    /** Matches Supabase auth.users.id — set by profile-sync endpoint */
    id: uuid('id').primaryKey(),
    email: text('email').notNull().unique(),
    displayName: text('display_name'),
    /** R2 CDN URL or Google avatar URL */
    avatarUrl: text('avatar_url'),
    /** User subscription tier */
    tier: text('tier', { enum: ['free', 'pro'] })
      .notNull()
      .default('free'),
    exportCount: integer('export_count').notNull().default(0),
    /** NFR-07.1: data training opt-out */
    aiOptOut: boolean('ai_opt_out').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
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
