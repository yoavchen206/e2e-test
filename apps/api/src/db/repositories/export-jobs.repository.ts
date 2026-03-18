import { eq, and, desc, inArray } from 'drizzle-orm';
import type { DrizzleDb } from '../db.provider';
import { exportJobs, type ExportJob, type NewExportJob } from '../schema';

// ============================================================
// Export Jobs Repository
// ============================================================

/** Create a new export job record */
export async function createExportJob(
  db: DrizzleDb,
  data: NewExportJob,
): Promise<ExportJob> {
  const [job] = await db.insert(exportJobs).values(data).returning();
  return job;
}

/** Get a job by id */
export async function findExportJobById(
  db: DrizzleDb,
  id: string,
): Promise<ExportJob | undefined> {
  const [job] = await db
    .select()
    .from(exportJobs)
    .where(eq(exportJobs.id, id))
    .limit(1);
  return job;
}

/** Update job status (called by BullMQ worker) */
export async function updateExportJob(
  db: DrizzleDb,
  id: string,
  data: Partial<
    Pick<
      ExportJob,
      | 'status'
      | 'fileUrl'
      | 'fileName'
      | 'errorMessage'
      | 'bullJobId'
      | 'completedAt'
    >
  >,
): Promise<ExportJob | undefined> {
  const [updated] = await db
    .update(exportJobs)
    .set(data)
    .where(eq(exportJobs.id, id))
    .returning();
  return updated;
}

/** List the most recent 10 export jobs for a user */
export async function listExportJobsForUser(
  db: DrizzleDb,
  userId: string,
  limit = 10,
): Promise<ExportJob[]> {
  return db
    .select()
    .from(exportJobs)
    .where(eq(exportJobs.userId, userId))
    .orderBy(desc(exportJobs.createdAt))
    .limit(limit);
}

/** Get all pending/processing jobs (used by worker health check) */
export async function listActiveExportJobs(db: DrizzleDb): Promise<ExportJob[]> {
  return db
    .select()
    .from(exportJobs)
    .where(inArray(exportJobs.status, ['pending', 'processing']));
}

/** Mark a job as processing (called when BullMQ picks it up) */
export async function markJobProcessing(
  db: DrizzleDb,
  id: string,
  bullJobId: string,
): Promise<ExportJob | undefined> {
  return updateExportJob(db, id, { status: 'processing', bullJobId });
}

/** Mark a job as complete with the generated file URL */
export async function markJobComplete(
  db: DrizzleDb,
  id: string,
  fileUrl: string,
  fileName: string,
): Promise<ExportJob | undefined> {
  return updateExportJob(db, id, {
    status: 'complete',
    fileUrl,
    fileName,
    completedAt: new Date(),
  });
}

/** Mark a job as failed with an error message */
export async function markJobFailed(
  db: DrizzleDb,
  id: string,
  errorMessage: string,
): Promise<ExportJob | undefined> {
  return updateExportJob(db, id, {
    status: 'failed',
    errorMessage,
    completedAt: new Date(),
  });
}

/** Verify ownership: does this job belong to this user? */
export async function findExportJobByIdAndUser(
  db: DrizzleDb,
  id: string,
  userId: string,
): Promise<ExportJob | undefined> {
  const [job] = await db
    .select()
    .from(exportJobs)
    .where(and(eq(exportJobs.id, id), eq(exportJobs.userId, userId)))
    .limit(1);
  return job;
}
