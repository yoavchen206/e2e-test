import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  index,
  unique,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { resumes } from './resumes';
import type {
  ContactContent,
  SummaryContent,
  ExperienceContent,
  EducationContent,
  SkillsContent,
  ProjectsContent,
} from '@resumeapp/shared-types';

// Union of all valid JSONB content shapes for resume_sections.content
export type SectionContentJson =
  | ContactContent
  | SummaryContent
  | ExperienceContent
  | EducationContent
  | SkillsContent
  | ProjectsContent;

// ============================================================
// RESUME_SECTIONS TABLE
// Flexible JSONB storage for each section's content.
// One row per section_key per resume (UNIQUE constraint).
// ============================================================
export const resumeSections = pgTable(
  'resume_sections',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    resumeId: uuid('resume_id')
      .notNull()
      .references(() => resumes.id, { onDelete: 'cascade' }),
    /**
     * One of: contact | summary | experience | education | skills | projects
     */
    sectionKey: text('section_key', {
      enum: ['contact', 'summary', 'experience', 'education', 'skills', 'projects'],
    }).notNull(),
    /** Flexible per-section schema stored as JSONB */
    content: jsonb('content').$type<SectionContentJson>().notNull().default(sql`'{}'::jsonb`),
    /** Optimistic concurrency version counter */
    version: integer('version').notNull().default(1),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('idx_resume_sections_resume_id').on(table.resumeId),
    // GIN index for full-text / JSONB queries on content
    index('idx_resume_sections_content_gin').using('gin', table.content),
    // Enforce one row per section per resume
    unique('uq_resume_sections_resume_section').on(table.resumeId, table.sectionKey),
  ],
);

export type ResumeSection = typeof resumeSections.$inferSelect;
export type NewResumeSection = typeof resumeSections.$inferInsert;
