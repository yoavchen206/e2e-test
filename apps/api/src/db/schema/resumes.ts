// ============================================================
// schema/resumes.ts — Resumes, sections, and snapshots tables
// ============================================================

import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
  unique,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';
import type {
  ContactContent,
  SummaryContent,
  ExperienceContent,
  EducationContent,
  SkillsContent,
  ProjectsContent,
  SectionKey,
} from '@resumeapp/shared-types';

// ---- Resumes ----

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
    /** References template catalog (e.g. 'T01', 'T02') */
    templateId: text('template_id').notNull().default('T01'),
    /** User-controlled section ordering */
    sectionOrder: text('section_order')
      .array()
      .notNull()
      .default(
        sql`ARRAY['contact','summary','experience','education','skills','projects']::text[]`,
      ),
    /** Soft-delete with 7-day recovery window */
    isDeleted: boolean('is_deleted').notNull().default(false),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
  },
  (table) => [
    index('idx_resumes_user_id').on(table.userId),
    index('idx_resumes_user_active').on(table.userId, table.isDeleted),
    index('idx_resumes_updated_at').on(table.updatedAt),
  ],
);

export type Resume = typeof resumes.$inferSelect;
export type NewResume = typeof resumes.$inferInsert;

// ---- Resume Sections ----

/**
 * JSONB content type union — flexible per-section schema.
 * The TypeScript union enforces which content shape maps to which section_key.
 */
export type SectionContentMap = {
  contact: ContactContent;
  summary: SummaryContent;
  experience: ExperienceContent;
  education: EducationContent;
  skills: SkillsContent;
  projects: ProjectsContent;
};

export const resumeSections = pgTable(
  'resume_sections',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    resumeId: uuid('resume_id')
      .notNull()
      .references(() => resumes.id, { onDelete: 'cascade' }),
    sectionKey: text('section_key', {
      enum: ['contact', 'summary', 'experience', 'education', 'skills', 'projects'],
    })
      .notNull()
      .$type<SectionKey>(),
    /** Flexible per-section JSONB content */
    content: jsonb('content').notNull().default(sql`'{}'::jsonb`),
    /** Optimistic concurrency version counter */
    version: integer('version').notNull().default(1),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
  },
  (table) => [
    index('idx_resume_sections_resume_id').on(table.resumeId),
    unique('uq_resume_sections_key').on(table.resumeId, table.sectionKey),
  ],
);

export type ResumeSection = typeof resumeSections.$inferSelect;
export type NewResumeSection = typeof resumeSections.$inferInsert;

// ---- Resume Snapshots ----

export const resumeSnapshots = pgTable(
  'resume_snapshots',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    resumeId: uuid('resume_id')
      .notNull()
      .references(() => resumes.id, { onDelete: 'cascade' }),
    /** Full resume content at point in time (all sections serialised) */
    snapshot: jsonb('snapshot').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .default(sql`NOW()`),
  },
  (table) => [
    index('idx_snapshots_resume_id').on(table.resumeId),
    index('idx_snapshots_created_at').on(table.resumeId, table.createdAt),
  ],
);

export type ResumeSnapshot = typeof resumeSnapshots.$inferSelect;
export type NewResumeSnapshot = typeof resumeSnapshots.$inferInsert;
