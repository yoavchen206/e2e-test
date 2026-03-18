import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { eq, and, desc } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { resumes, resumeSections, resumeSnapshots } from '../db/schema';
import { CreateResumeDto } from './dto/create-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { AutosaveResumeDto } from './dto/autosave-resume.dto';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import type {
  SectionKey,
  ResumeSections,
  ContactContent,
  SummaryContent,
  ExperienceContent,
  EducationContent,
  SkillsContent,
  ProjectsContent,
} from '@resumeapp/shared-types';

const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'contact', 'summary', 'experience', 'education', 'skills', 'projects',
];

function defaultSections(): ResumeSections {
  return {
    contact: {},
    summary: {},
    experience: { entries: [] },
    education: { entries: [] },
    skills: { tags: [] },
    projects: { entries: [] },
  };
}

@Injectable()
export class ResumesService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  // ------------------------------------------------------------------ //
  //  LIST
  // ------------------------------------------------------------------ //
  async listResumes(user: RequestUser, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const rows = await this.db.query.resumes.findMany({
      where: and(eq(resumes.userId, user.id), eq(resumes.isDeleted, false)),
      orderBy: [desc(resumes.updatedAt)],
      limit,
      offset,
    });

    const allRows = await this.db.query.resumes.findMany({
      where: and(eq(resumes.userId, user.id), eq(resumes.isDeleted, false)),
      columns: { id: true },
    });

    return {
      items: rows.map((r) => ({
        id: r.id,
        name: r.name,
        templateId: r.templateId,
        updatedAt: r.updatedAt,
        createdAt: r.createdAt,
      })),
      pagination: {
        page,
        limit,
        total: allRows.length,
        hasNextPage: offset + limit < allRows.length,
      },
    };
  }

  // ------------------------------------------------------------------ //
  //  CREATE
  // ------------------------------------------------------------------ //
  async createResume(user: RequestUser, dto: CreateResumeDto) {
    const defaults = defaultSections();

    const [resume] = await this.db
      .insert(resumes)
      .values({
        userId: user.id,
        name: dto.name ?? 'My Resume',
        templateId: dto.templateId ?? 'T01',
        sectionOrder: DEFAULT_SECTION_ORDER,
      })
      .returning();

    await this.db.insert(resumeSections).values(
      DEFAULT_SECTION_ORDER.map((key) => ({
        resumeId: resume.id,
        sectionKey: key,
        content: defaults[key] as Record<string, unknown>,
        version: 1,
      })),
    );

    return this.buildResumeResponse(resume.id, user.id);
  }

  // ------------------------------------------------------------------ //
  //  GET ONE
  // ------------------------------------------------------------------ //
  async getResume(id: string, user: RequestUser) {
    return this.buildResumeResponse(id, user.id);
  }

  // ------------------------------------------------------------------ //
  //  UPDATE METADATA
  // ------------------------------------------------------------------ //
  async updateResume(id: string, user: RequestUser, dto: UpdateResumeDto) {
    await this.findOwnedResume(id, user.id);

    const [updated] = await this.db
      .update(resumes)
      .set({
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.templateId !== undefined && { templateId: dto.templateId }),
        ...(dto.sectionOrder !== undefined && { sectionOrder: dto.sectionOrder }),
        updatedAt: new Date(),
      })
      .where(eq(resumes.id, id))
      .returning();

    return this.buildResumeResponse(updated.id, user.id);
  }

  // ------------------------------------------------------------------ //
  //  AUTOSAVE (partial section update with optimistic concurrency)
  // ------------------------------------------------------------------ //
  async autosave(id: string, user: RequestUser, dto: AutosaveResumeDto) {
    await this.findOwnedResume(id, user.id);

    if (!dto.sections || Object.keys(dto.sections).length === 0) {
      return { savedAt: new Date().toISOString(), version: dto.version };
    }

    const updatedVersion = dto.version + 1;

    for (const [rawKey, content] of Object.entries(dto.sections)) {
      const sectionKey = rawKey as SectionKey;

      const existing = await this.db.query.resumeSections.findFirst({
        where: and(
          eq(resumeSections.resumeId, id),
          eq(resumeSections.sectionKey, sectionKey),
        ),
      });

      if (existing && existing.version > dto.version) {
        throw new ConflictException({
          error: 'VERSION_CONFLICT',
          message: 'Resume was modified on another device. Please refresh.',
          serverVersion: existing.version,
        });
      }

      if (existing) {
        await this.db
          .update(resumeSections)
          .set({
            content: content as Record<string, unknown>,
            version: updatedVersion,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(resumeSections.resumeId, id),
              eq(resumeSections.sectionKey, sectionKey),
            ),
          );
      } else {
        await this.db.insert(resumeSections).values({
          resumeId: id,
          sectionKey,
          content: content as Record<string, unknown>,
          version: updatedVersion,
        });
      }
    }

    await this.db
      .update(resumes)
      .set({ updatedAt: new Date() })
      .where(eq(resumes.id, id));

    await this.createSnapshot(id);

    return { savedAt: new Date().toISOString(), version: updatedVersion };
  }

  // ------------------------------------------------------------------ //
  //  SOFT DELETE
  // ------------------------------------------------------------------ //
  async deleteResume(id: string, user: RequestUser) {
    await this.findOwnedResume(id, user.id);

    await this.db
      .update(resumes)
      .set({ isDeleted: true, deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(resumes.id, id));

    return { message: 'Resume deleted. You have 7 days to restore it.' };
  }

  // ------------------------------------------------------------------ //
  //  RESTORE SOFT-DELETED
  // ------------------------------------------------------------------ //
  async restoreResume(id: string, user: RequestUser) {
    const resume = await this.db.query.resumes.findFirst({
      where: and(eq(resumes.id, id), eq(resumes.userId, user.id)),
    });

    if (!resume) throw new NotFoundException('Resume not found');
    if (!resume.isDeleted) throw new ConflictException('Resume is not deleted');

    if (resume.deletedAt) {
      const daysSinceDeletion =
        (Date.now() - new Date(resume.deletedAt).getTime()) /
        (1000 * 60 * 60 * 24);
      if (daysSinceDeletion > 7) {
        throw new UnprocessableEntityException(
          'Recovery window has expired (7 days)',
        );
      }
    }

    await this.db
      .update(resumes)
      .set({ isDeleted: false, deletedAt: null, updatedAt: new Date() })
      .where(eq(resumes.id, id));

    return { message: 'Resume restored successfully' };
  }

  // ------------------------------------------------------------------ //
  //  DUPLICATE
  // ------------------------------------------------------------------ //
  async duplicateResume(id: string, user: RequestUser) {
    const original = await this.findOwnedResume(id, user.id);

    const sections = await this.db.query.resumeSections.findMany({
      where: eq(resumeSections.resumeId, id),
    });

    const [copy] = await this.db
      .insert(resumes)
      .values({
        userId: user.id,
        name: `${original.name} (Copy)`,
        templateId: original.templateId,
        sectionOrder: original.sectionOrder as SectionKey[],
      })
      .returning();

    if (sections.length > 0) {
      await this.db.insert(resumeSections).values(
        sections.map((s) => ({
          resumeId: copy.id,
          sectionKey: s.sectionKey,
          content: s.content as Record<string, unknown>,
          version: 1,
        })),
      );
    }

    return this.buildResumeResponse(copy.id, user.id);
  }

  // ------------------------------------------------------------------ //
  //  SNAPSHOTS
  // ------------------------------------------------------------------ //
  async listSnapshots(id: string, user: RequestUser) {
    await this.findOwnedResume(id, user.id);

    const snapshots = await this.db.query.resumeSnapshots.findMany({
      where: eq(resumeSnapshots.resumeId, id),
      orderBy: [desc(resumeSnapshots.createdAt)],
      limit: 5,
    });

    return snapshots.map((s) => ({
      id: s.id,
      resumeId: s.resumeId,
      createdAt: s.createdAt,
    }));
  }

  async restoreSnapshot(
    resumeId: string,
    snapshotId: string,
    user: RequestUser,
  ) {
    await this.findOwnedResume(resumeId, user.id);

    const snapshot = await this.db.query.resumeSnapshots.findFirst({
      where: and(
        eq(resumeSnapshots.id, snapshotId),
        eq(resumeSnapshots.resumeId, resumeId),
      ),
    });

    if (!snapshot) throw new NotFoundException('Snapshot not found');

    const snapshotData = snapshot.snapshot as Record<string, unknown>;
    const sectionsData = snapshotData.sections as
      | Record<string, Record<string, unknown>>
      | undefined;

    if (sectionsData) {
      for (const [key, content] of Object.entries(sectionsData)) {
        const sectionKey = key as SectionKey;
        const existing = await this.db.query.resumeSections.findFirst({
          where: and(
            eq(resumeSections.resumeId, resumeId),
            eq(resumeSections.sectionKey, sectionKey),
          ),
        });

        if (existing) {
          await this.db
            .update(resumeSections)
            .set({
              content,
              version: existing.version + 1,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(resumeSections.resumeId, resumeId),
                eq(resumeSections.sectionKey, sectionKey),
              ),
            );
        }
      }
    }

    await this.db
      .update(resumes)
      .set({ updatedAt: new Date() })
      .where(eq(resumes.id, resumeId));

    return { message: 'Resume restored to snapshot' };
  }

  // ------------------------------------------------------------------ //
  //  PRIVATE HELPERS
  // ------------------------------------------------------------------ //
  private async findOwnedResume(id: string, userId: string) {
    const resume = await this.db.query.resumes.findFirst({
      where: and(
        eq(resumes.id, id),
        eq(resumes.userId, userId),
        eq(resumes.isDeleted, false),
      ),
    });

    if (!resume) {
      throw new NotFoundException('Resume not found');
    }

    return resume;
  }

  private async buildResumeResponse(id: string, userId: string) {
    const resume = await this.db.query.resumes.findFirst({
      where: and(eq(resumes.id, id), eq(resumes.userId, userId)),
    });

    if (!resume) throw new NotFoundException('Resume not found');

    const sections = await this.db.query.resumeSections.findMany({
      where: eq(resumeSections.resumeId, id),
    });

    const defaults = defaultSections();
    const fullSections: ResumeSections = { ...defaults };

    for (const section of sections) {
      const key = section.sectionKey as SectionKey;
      switch (key) {
        case 'contact':
          fullSections.contact = section.content as ContactContent;
          break;
        case 'summary':
          fullSections.summary = section.content as SummaryContent;
          break;
        case 'experience':
          fullSections.experience = section.content as ExperienceContent;
          break;
        case 'education':
          fullSections.education = section.content as EducationContent;
          break;
        case 'skills':
          fullSections.skills = section.content as SkillsContent;
          break;
        case 'projects':
          fullSections.projects = section.content as ProjectsContent;
          break;
      }
    }

    return {
      id: resume.id,
      userId: resume.userId,
      name: resume.name,
      templateId: resume.templateId,
      sectionOrder: resume.sectionOrder as SectionKey[],
      sections: fullSections,
      isDeleted: resume.isDeleted,
      createdAt: resume.createdAt,
      updatedAt: resume.updatedAt,
    };
  }

  private async createSnapshot(resumeId: string) {
    const sections = await this.db.query.resumeSections.findMany({
      where: eq(resumeSections.resumeId, resumeId),
    });

    const snapshotContent: Record<string, unknown> = {};
    for (const s of sections) {
      snapshotContent[s.sectionKey] = s.content;
    }

    await this.db.insert(resumeSnapshots).values({
      resumeId,
      snapshot: { sections: snapshotContent, createdAt: new Date().toISOString() },
    });

    // Trim to max 5 snapshots (FR-07.2)
    const all = await this.db.query.resumeSnapshots.findMany({
      where: eq(resumeSnapshots.resumeId, resumeId),
      orderBy: [desc(resumeSnapshots.createdAt)],
    });

    if (all.length > 5) {
      const toDelete = all.slice(5);
      for (const snap of toDelete) {
        await this.db
          .delete(resumeSnapshots)
          .where(eq(resumeSnapshots.id, snap.id));
      }
    }
  }
}
