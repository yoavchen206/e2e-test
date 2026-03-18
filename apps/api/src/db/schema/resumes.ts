import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';

// ============================================================
// RESUMES TABLE
// Each row is a distinct resume document owned by a user
// ============================================================
export const resumes = pgTable(
  'resumes',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull().default('My Resume'),
    /** References templates.id */
    templateId: text('template_id').notNull().default('T01'),
    /**
     * User-controlled section ordering.
     * Stored as text[] — Drizzle represents as string[].
     */
    sectionOrder: text('section_order')
      .array()
      .notNull()
      .default(
        sql`ARRAY['contact','summary','experience','education','skills','projects']::text[]`,
      ),
    /** Soft-delete flag (7-day recovery window) */
    isDeleted: boolean('is_deleted').notNull().default(false),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('idx_resumes_user_id').on(table.userId),
    index('idx_resumes_user_active').on(table.userId, table.isDeleted),
    index('idx_resumes_updated_at').on(table.updatedAt),
  ],
);

export type Resume = typeof resumes.$inferSelect;
export type NewResume = typeof resumes.$inferInsert;
