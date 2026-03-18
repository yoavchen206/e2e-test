import {
  pgTable,
  uuid,
  text,
  smallint,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';
import { resumes } from './resumes';

// ============================================================
// AI_FEEDBACK TABLE
// Stores thumbs-up / thumbs-down feedback for quality monitoring (FR-03.7).
// The raw prompt is never stored — only a SHA-256 hash (privacy).
// ============================================================
export const aiFeedback = pgTable(
  'ai_feedback',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    resumeId: uuid('resume_id').references(() => resumes.id, {
      onDelete: 'set null',
    }),
    /** One of: contact | summary | experience | education | skills | projects */
    sectionKey: text('section_key'),
    /** SHA-256 of prompt (raw prompt not stored — privacy) */
    promptHash: text('prompt_hash').notNull(),
    /** 1 = thumbs_up, -1 = thumbs_down */
    rating: smallint('rating').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('idx_ai_feedback_user').on(table.userId, table.createdAt),
    index('idx_ai_feedback_created').on(table.createdAt),
  ],
);

export type AiFeedback = typeof aiFeedback.$inferSelect;
export type NewAiFeedback = typeof aiFeedback.$inferInsert;
