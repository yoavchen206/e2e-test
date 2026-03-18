// ============================================================
// db/index.ts — Barrel export for the database layer
// Other NestJS modules import from here:
//   import { DatabaseModule, DRIZZLE_CLIENT } from 'src/db';
//   import type { DrizzleClient } from 'src/db';
//   import * as schema from 'src/db';
// ============================================================

export { DatabaseModule } from './database.module';
export { DRIZZLE_CLIENT } from './database.constants';
export { createDrizzleClient } from './client';
export type { DrizzleClient } from './client';

// Schema re-exports (tables)
export {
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

// Type re-exports (inferred row types)
export type {
  User,
  NewUser,
  Resume,
  NewResume,
  ResumeSection,
  NewResumeSection,
  ResumeSnapshot,
  NewResumeSnapshot,
  SectionContentMap,
  Template,
  NewTemplate,
  InspirationItem,
  NewInspirationItem,
  SavedInspiration,
  NewSavedInspiration,
  ExportJob,
  NewExportJob,
  AiFeedback,
  NewAiFeedback,
} from './schema';
