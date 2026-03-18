import { eq, and, desc, sql } from 'drizzle-orm';
import type { DrizzleDb } from '../db.provider';
import {
  resumes,
  resumeSections,
  type Resume,
  type NewResume,
  type ResumeSection,
  type NewResumeSection,
} from '../schema';
import type { SectionKey, ResumeSections, SectionContent } from '@resumeapp/shared-types';

// ============================================================
// Resumes Repository
// ============================================================

/** List active (non-deleted) resumes for a user, newest first */
export async function listResumesByUser(
  db: DrizzleDb,
  userId: string,
): Promise<Resume[]> {
  return db
    .select()
    .from(resumes)
    .where(and(eq(resumes.userId, userId), eq(resumes.isDeleted, false)))
    .orderBy(desc(resumes.updatedAt));
}

/** Get a single resume by id (any delete state — callers filter as needed) */
export async function findResumeById(
  db: DrizzleDb,
  id: string,
): Promise<Resume | undefined> {
  const [resume] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.id, id))
    .limit(1);
  return resume;
}

/** Get a resume + all its sections in a single round-trip */
export async function findResumeWithSections(
  db: DrizzleDb,
  id: string,
): Promise<{ resume: Resume; sections: ResumeSection[] } | undefined> {
  const [resume] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.id, id))
    .limit(1);

  if (!resume) return undefined;

  const sections = await db
    .select()
    .from(resumeSections)
    .where(eq(resumeSections.resumeId, id));

  return { resume, sections };
}

/** Create a resume row */
export async function createResume(
  db: DrizzleDb,
  data: NewResume,
): Promise<Resume> {
  const [resume] = await db.insert(resumes).values(data).returning();
  return resume;
}

/** Update resume metadata (name, templateId, sectionOrder) */
export async function updateResume(
  db: DrizzleDb,
  id: string,
  data: Partial<Pick<Resume, 'name' | 'templateId' | 'sectionOrder' | 'updatedAt'>>,
): Promise<Resume | undefined> {
  const [updated] = await db
    .update(resumes)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(resumes.id, id))
    .returning();
  return updated;
}

/** Soft-delete a resume */
export async function softDeleteResume(
  db: DrizzleDb,
  id: string,
): Promise<Resume | undefined> {
  const [deleted] = await db
    .update(resumes)
    .set({ isDeleted: true, deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(resumes.id, id))
    .returning();
  return deleted;
}

/** Restore a soft-deleted resume */
export async function restoreResume(
  db: DrizzleDb,
  id: string,
): Promise<Resume | undefined> {
  const [restored] = await db
    .update(resumes)
    .set({ isDeleted: false, deletedAt: null, updatedAt: new Date() })
    .where(eq(resumes.id, id))
    .returning();
  return restored;
}

// ---- Resume Sections ----

/** Upsert a single section (insert or update on conflict) */
export async function upsertSection(
  db: DrizzleDb,
  resumeId: string,
  sectionKey: SectionKey,
  content: SectionContent,
  version: number,
): Promise<ResumeSection> {
  const [section] = await db
    .insert(resumeSections)
    .values({
      resumeId,
      sectionKey,
      content: content as ResumeSection['content'],
      version,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [resumeSections.resumeId, resumeSections.sectionKey],
      set: {
        content: sql`excluded.content`,
        version: sql`excluded.version`,
        updatedAt: sql`excluded.updated_at`,
      },
    })
    .returning();
  return section;
}

/** Get all sections for a resume */
export async function getSectionsByResumeId(
  db: DrizzleDb,
  resumeId: string,
): Promise<ResumeSection[]> {
  return db
    .select()
    .from(resumeSections)
    .where(eq(resumeSections.resumeId, resumeId));
}

/** Get a specific section for a resume */
export async function getSectionByKey(
  db: DrizzleDb,
  resumeId: string,
  sectionKey: SectionKey,
): Promise<ResumeSection | undefined> {
  const [section] = await db
    .select()
    .from(resumeSections)
    .where(
      and(
        eq(resumeSections.resumeId, resumeId),
        eq(resumeSections.sectionKey, sectionKey),
      ),
    )
    .limit(1);
  return section;
}

/**
 * Bulk-upsert multiple sections.
 * Used by the auto-save endpoint which sends a partial sections map.
 */
export async function bulkUpsertSections(
  db: DrizzleDb,
  resumeId: string,
  sections: Partial<ResumeSections>,
  newVersion: number,
): Promise<ResumeSection[]> {
  const entries = Object.entries(sections) as [SectionKey, SectionContent][];
  if (entries.length === 0) return [];

  const values = entries.map(([key, content]) => ({
    resumeId,
    sectionKey: key,
    content: content as ResumeSection['content'],
    version: newVersion,
    updatedAt: new Date(),
  }));

  return db
    .insert(resumeSections)
    .values(values)
    .onConflictDoUpdate({
      target: [resumeSections.resumeId, resumeSections.sectionKey],
      set: {
        content: sql`excluded.content`,
        version: sql`excluded.version`,
        updatedAt: sql`excluded.updated_at`,
      },
    })
    .returning();
}

/**
 * Initialize all six default sections for a newly created resume.
 * Sections are inserted with empty default content.
 */
export async function initializeDefaultSections(
  db: DrizzleDb,
  resumeId: string,
): Promise<ResumeSection[]> {
  const defaultSections: NewResumeSection[] = [
    { resumeId, sectionKey: 'contact', content: {} },
    { resumeId, sectionKey: 'summary', content: {} },
    { resumeId, sectionKey: 'experience', content: { entries: [] } as unknown as ResumeSection['content'] },
    { resumeId, sectionKey: 'education', content: { entries: [] } as unknown as ResumeSection['content'] },
    { resumeId, sectionKey: 'skills', content: { tags: [] } as unknown as ResumeSection['content'] },
    { resumeId, sectionKey: 'projects', content: { entries: [] } as unknown as ResumeSection['content'] },
  ];

  return db.insert(resumeSections).values(defaultSections).returning();
}
