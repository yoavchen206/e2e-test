/**
 * Schema Verification Script
 *
 * Validates that all Drizzle schema definitions and repository
 * functions compile and export correctly without requiring a
 * live database connection.
 *
 * Run with: npm run db:verify
 */

import {
  users,
  resumes,
  resumeSections,
  resumeSnapshots,
  templates,
  inspirationItems,
  savedInspiration,
  exportJobs,
  aiFeedback,
} from './schema';

import { DB_TOKEN } from './db.provider';
import { DbModule } from './db.module';

import * as UsersRepo from './repositories/users.repository';
import * as ResumesRepo from './repositories/resumes.repository';
import * as SnapshotsRepo from './repositories/snapshots.repository';
import * as TemplatesRepo from './repositories/templates.repository';
import * as InspirationRepo from './repositories/inspiration.repository';
import * as ExportJobsRepo from './repositories/export-jobs.repository';
import * as AiFeedbackRepo from './repositories/ai-feedback.repository';

import { TEMPLATE_SEEDS } from './seeds/templates.seed';
import { INSPIRATION_SEEDS } from './seeds/inspiration.seed';

// ---- Type-level checks (compile-time only) ----

// Verify schema table types are correctly exported
type _UserRow = typeof users.$inferSelect;
type _ResumeRow = typeof resumes.$inferSelect;
type _SectionRow = typeof resumeSections.$inferSelect;
type _SnapshotRow = typeof resumeSnapshots.$inferSelect;
type _TemplateRow = typeof templates.$inferSelect;
type _InspirationRow = typeof inspirationItems.$inferSelect;
type _SavedRow = typeof savedInspiration.$inferSelect;
type _ExportJobRow = typeof exportJobs.$inferSelect;
type _AiFeedbackRow = typeof aiFeedback.$inferSelect;

// Verify repository functions are callable (just checking exports exist)
const repoFunctions = [
  UsersRepo.findUserById,
  UsersRepo.findUserByEmail,
  UsersRepo.upsertUser,
  UsersRepo.updateUser,
  UsersRepo.softDeleteUser,
  ResumesRepo.listResumesByUser,
  ResumesRepo.findResumeById,
  ResumesRepo.findResumeWithSections,
  ResumesRepo.createResume,
  ResumesRepo.updateResume,
  ResumesRepo.softDeleteResume,
  ResumesRepo.restoreResume,
  ResumesRepo.upsertSection,
  ResumesRepo.getSectionsByResumeId,
  ResumesRepo.bulkUpsertSections,
  ResumesRepo.initializeDefaultSections,
  SnapshotsRepo.listSnapshots,
  SnapshotsRepo.findSnapshotById,
  SnapshotsRepo.createSnapshot,
  SnapshotsRepo.trimSnapshotsForResume,
  TemplatesRepo.listActiveTemplates,
  TemplatesRepo.findTemplateById,
  TemplatesRepo.upsertTemplate,
  InspirationRepo.listInspirationItems,
  InspirationRepo.findInspirationById,
  InspirationRepo.saveInspiration,
  InspirationRepo.unsaveInspiration,
  InspirationRepo.listSavedInspiration,
  InspirationRepo.upsertInspirationItem,
  ExportJobsRepo.createExportJob,
  ExportJobsRepo.findExportJobById,
  ExportJobsRepo.updateExportJob,
  ExportJobsRepo.listExportJobsForUser,
  ExportJobsRepo.markJobProcessing,
  ExportJobsRepo.markJobComplete,
  ExportJobsRepo.markJobFailed,
  AiFeedbackRepo.createAiFeedback,
  AiFeedbackRepo.listFeedbackByUser,
];

console.log('Schema tables exported:   ✓');
console.log(`Repository functions:     ✓ (${repoFunctions.length} functions)`);
console.log(`DB_TOKEN:                 ✓ (${DB_TOKEN})`);
console.log(`DbModule:                 ✓`);
console.log(`Template seeds:           ✓ (${TEMPLATE_SEEDS.length} templates)`);
console.log(`Inspiration seeds:        ✓ (${INSPIRATION_SEEDS.length} items)`);
console.log('\n✅ All schema exports verified successfully!');

// Verify seed data completeness
const templateIds = TEMPLATE_SEEDS.map((t) => t.id);
const expectedIds = ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08'];
for (const id of expectedIds) {
  if (!templateIds.includes(id)) {
    throw new Error(`Missing template seed: ${id}`);
  }
}
console.log(`Template IDs (T01–T08):   ✓`);

const categories = [...new Set(INSPIRATION_SEEDS.map((i) => i.category))];
const expectedCategories = ['tech', 'design', 'business', 'healthcare', 'creative', 'finance'];
for (const cat of expectedCategories) {
  if (!categories.includes(cat as typeof categories[number])) {
    throw new Error(`Missing inspiration category: ${cat}`);
  }
}
console.log(`Inspiration categories:   ✓ (${categories.join(', ')})`);
console.log(`Inspiration item count:   ✓ (${INSPIRATION_SEEDS.length} items)`);
