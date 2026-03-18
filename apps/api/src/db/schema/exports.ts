// ============================================================
// schema/exports.ts — Export jobs table (async PDF/PNG tracking)
// ============================================================

import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';
import { resumes } from './resumes';

export const exportJobs = pgTable(
  'export_jobs',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    resumeId: uuid('resume_id')
      .notNull()
      .references(() => resumes.id, { onDelete: 'cascade' }),
    format: text('format', { enum: ['pdf', 'png'] }).notNull(),
    status: text('status', {
      enum: ['pending', 'processing', 'complete', 'failed'],
    })
      .notNull()
      .default('pending'),
    /** Signed R2 URL — populated on completion */
    fileUrl: text('file_url'),
    /** e.g. "Maya_Chen_Resume_2025-09.pdf" */
    fileName: text('file_name'),
    errorMessage: text('error_message'),
    /** BullMQ job ID for status correlation */
    bullJobId: text('bull_job_id'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (table) => [
    index('idx_export_jobs_user_id').on(table.userId, table.createdAt),
    index('idx_export_jobs_status').on(table.status),
  ],
);

export type ExportJob = typeof exportJobs.$inferSelect;
export type NewExportJob = typeof exportJobs.$inferInsert;
