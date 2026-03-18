import {
  Injectable,
  Inject,
  NotFoundException,
  UnprocessableEntityException,
  Logger,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { eq, and, desc } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { exportJobs, resumes, resumeSections } from '../db/schema';
import { CreateExportDto } from './dto/create-export.dto';
import type { RequestUser } from '../common/decorators/current-user.decorator';

export const PDF_QUEUE = 'pdf-generation';

@Injectable()
export class ExportsService {
  private readonly logger = new Logger(ExportsService.name);

  constructor(
    @Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient,
    @InjectQueue(PDF_QUEUE) private readonly pdfQueue: Queue,
  ) {}

  async createExport(user: RequestUser, dto: CreateExportDto) {
    // Verify resume ownership
    const resume = await this.db.query.resumes.findFirst({
      where: and(
        eq(resumes.id, dto.resumeId),
        eq(resumes.userId, user.id),
        eq(resumes.isDeleted, false),
      ),
    });

    if (!resume) {
      throw new NotFoundException('Resume not found');
    }

    // Verify resume has content
    const sections = await this.db.query.resumeSections.findMany({
      where: eq(resumeSections.resumeId, dto.resumeId),
    });

    const hasContent = sections.some((s) => {
      const content = s.content as Record<string, unknown>;
      return Object.keys(content).length > 0;
    });

    if (!hasContent) {
      throw new UnprocessableEntityException(
        'Resume has no content to export. Please fill in at least one section.',
      );
    }

    // Create the export job record
    const [job] = await this.db
      .insert(exportJobs)
      .values({
        userId: user.id,
        resumeId: dto.resumeId,
        format: dto.format,
        status: 'pending',
      })
      .returning();

    // Enqueue BullMQ job
    const bullJob = await this.pdfQueue.add(
      `${dto.format}-generation`,
      {
        exportJobId: job.id,
        userId: user.id,
        resumeId: dto.resumeId,
        templateId: resume.templateId,
        format: dto.format,
      },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      },
    );

    // Store BullMQ job ID for correlation
    await this.db
      .update(exportJobs)
      .set({ bullJobId: bullJob.id?.toString() })
      .where(eq(exportJobs.id, job.id));

    this.logger.log(
      `Export job ${job.id} enqueued (BullMQ: ${bullJob.id}) for resume ${dto.resumeId}`,
    );

    return {
      jobId: job.id,
      status: 'pending',
      estimatedSeconds: 8,
    };
  }

  async getExportStatus(jobId: string, user: RequestUser) {
    const job = await this.db.query.exportJobs.findFirst({
      where: and(eq(exportJobs.id, jobId), eq(exportJobs.userId, user.id)),
    });

    if (!job) {
      throw new NotFoundException('Export job not found');
    }

    const response: Record<string, unknown> = {
      jobId: job.id,
      status: job.status,
      format: job.format,
    };

    if (job.status === 'complete') {
      response.fileUrl = job.fileUrl;
      response.fileName = job.fileName;
      response.completedAt = job.completedAt;
      // Signed URLs expire in 15 minutes
      response.expiresAt = job.completedAt
        ? new Date(
            new Date(job.completedAt).getTime() + 15 * 60 * 1000,
          ).toISOString()
        : null;
    }

    if (job.status === 'failed') {
      response.errorMessage =
        job.errorMessage ?? 'Export failed. Please try again.';
    }

    return response;
  }

  async getExportHistory(user: RequestUser) {
    const jobs = await this.db.query.exportJobs.findMany({
      where: eq(exportJobs.userId, user.id),
      orderBy: [desc(exportJobs.createdAt)],
      limit: 10,
    });

    return jobs.map((j) => ({
      jobId: j.id,
      resumeId: j.resumeId,
      format: j.format,
      status: j.status,
      fileName: j.fileName,
      fileUrl: j.status === 'complete' ? j.fileUrl : null,
      createdAt: j.createdAt,
      completedAt: j.completedAt,
    }));
  }
}
