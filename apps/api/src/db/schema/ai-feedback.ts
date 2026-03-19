// ============================================================
// schema/ai-feedback.ts — AI thumbs up/down feedback table
// Stores anonymised feedback for quality monitoring (FR-03.7)
// ============================================================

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
    sectionKey: text('section_key'),
    /** SHA-256 of the prompt — stored for dedup; raw prompt not persisted (privacy) */
    promptHash: text('prompt_hash').notNull(),
    /** 1 = thumbs up, -1 = thumbs down */
    rating: smallint('rating').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
  },
  (table) => [
    index('idx_ai_feedback_user').on(table.userId, table.createdAt),
    index('idx_ai_feedback_created').on(table.createdAt),
  ],
);

export type AiFeedback = typeof aiFeedback.$inferSelect;
export type NewAiFeedback = typeof aiFeedback.$inferInsert;
