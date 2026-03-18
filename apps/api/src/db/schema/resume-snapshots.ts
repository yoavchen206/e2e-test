import {
  pgTable,
  uuid,
  jsonb,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { resumes } from './resumes';
import type { ResumeSections } from '@resumeapp/shared-types';

// ============================================================
// RESUME_SNAPSHOTS TABLE
// Auto-save recovery points — max 5 per resume (FR-07.2).
// A nightly BullMQ job trims extras beyond the cap.
// ============================================================
export const resumeSnapshots = pgTable(
  'resume_snapshots',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    resumeId: uuid('resume_id')
      .notNull()
      .references(() => resumes.id, { onDelete: 'cascade' }),
    /** Full resume section content at the point in time */
    snapshot: jsonb('snapshot').$type<ResumeSections>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('idx_snapshots_resume_id').on(table.resumeId),
    index('idx_snapshots_created_at').on(table.resumeId, table.createdAt),
  ],
);

export type ResumeSnapshot = typeof resumeSnapshots.$inferSelect;
export type NewResumeSnapshot = typeof resumeSnapshots.$inferInsert;
