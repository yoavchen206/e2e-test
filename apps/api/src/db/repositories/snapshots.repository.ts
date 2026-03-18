import { eq, desc, sql } from 'drizzle-orm';
import type { DrizzleDb } from '../db.provider';
import {
  resumeSnapshots,
  type ResumeSnapshot,
  type NewResumeSnapshot,
} from '../schema';
import type { ResumeSections } from '@resumeapp/shared-types';
import { MAX_SNAPSHOTS_PER_RESUME } from '@resumeapp/shared-types';

// ============================================================
// Snapshots Repository
// ============================================================

/** List up to MAX_SNAPSHOTS_PER_RESUME snapshots for a resume, newest first */
export async function listSnapshots(
  db: DrizzleDb,
  resumeId: string,
): Promise<ResumeSnapshot[]> {
  return db
    .select()
    .from(resumeSnapshots)
    .where(eq(resumeSnapshots.resumeId, resumeId))
    .orderBy(desc(resumeSnapshots.createdAt))
    .limit(MAX_SNAPSHOTS_PER_RESUME);
}

/** Get a specific snapshot by id */
export async function findSnapshotById(
  db: DrizzleDb,
  id: string,
): Promise<ResumeSnapshot | undefined> {
  const [snapshot] = await db
    .select()
    .from(resumeSnapshots)
    .where(eq(resumeSnapshots.id, id))
    .limit(1);
  return snapshot;
}

/**
 * Create a new snapshot, then trim extras beyond the cap.
 * Runs as two statements in sequence (no transaction needed for MVP;
 * worst-case is one extra snapshot until next call).
 */
export async function createSnapshot(
  db: DrizzleDb,
  resumeId: string,
  content: ResumeSections,
): Promise<ResumeSnapshot> {
  const data: NewResumeSnapshot = {
    resumeId,
    snapshot: content,
  };

  const [snapshot] = await db
    .insert(resumeSnapshots)
    .values(data)
    .returning();

  // Trim snapshots beyond the cap (keep most recent MAX_SNAPSHOTS_PER_RESUME)
  await trimSnapshotsForResume(db, resumeId);

  return snapshot;
}

/**
 * Delete all snapshots for a resume that fall outside the retention cap.
 * Keeps the N most recent rows.
 */
export async function trimSnapshotsForResume(
  db: DrizzleDb,
  resumeId: string,
): Promise<void> {
  // Identify IDs to keep (top N by created_at)
  const toKeep = await db
    .select({ id: resumeSnapshots.id })
    .from(resumeSnapshots)
    .where(eq(resumeSnapshots.resumeId, resumeId))
    .orderBy(desc(resumeSnapshots.createdAt))
    .limit(MAX_SNAPSHOTS_PER_RESUME);

  if (toKeep.length < MAX_SNAPSHOTS_PER_RESUME) return; // nothing to trim

  const keepIds = toKeep.map((r) => r.id);

  // Delete all snapshots for this resume whose id is NOT in keepIds
  await db
    .delete(resumeSnapshots)
    .where(
      sql`${resumeSnapshots.resumeId} = ${resumeId}
          AND ${resumeSnapshots.id} NOT IN (${sql.join(
            keepIds.map((id) => sql`${id}`),
            sql`, `,
          )})`,
    );
}

/** Delete all snapshots for a resume (used when resume is hard-deleted) */
export async function deleteAllSnapshotsForResume(
  db: DrizzleDb,
  resumeId: string,
): Promise<void> {
  await db
    .delete(resumeSnapshots)
    .where(eq(resumeSnapshots.resumeId, resumeId));
}
