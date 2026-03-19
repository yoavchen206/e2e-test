// ============================================================
// Shared TypeScript Types — Resume App
// Used by both apps/api (NestJS) and apps/mobile (Expo RN)
// ============================================================

export type SectionKey =
  | 'contact'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects';

export type TemplateTier = 'free' | 'pro';
export type UserTier = 'free' | 'pro';
export type ExportFormat = 'pdf' | 'png';
export type ExportStatus = 'pending' | 'processing' | 'complete' | 'failed';
export type InspirationCategory =
  | 'tech'
  | 'design'
  | 'business'
  | 'healthcare'
  | 'creative'
  | 'finance';

// ---- Resume Section Content Types ----

export interface ContactContent {
  fullName?: string;
  headline?: string;
  email?: string;
  phone?: string;
  linkedinUrl?: string;
  location?: string;
}

export interface SummaryContent {
  text?: string;
}

export interface ExperienceEntry {
  id: string;
  jobTitle?: string;
  company?: string;
  location?: string;
  /** ISO month string e.g. "2024-06" */
  startDate?: string;
  endDate?: string | null;
  isPresent: boolean;
  /** Rich text (HTML string or markdown) */
  description?: string;
  order: number;
}

export interface ExperienceContent {
  entries: ExperienceEntry[];
}

export interface EducationEntry {
  id: string;
  degree?: string;
  fieldOfStudy?: string;
  institution?: string;
  graduationYear?: number;
  gpa?: string;
  honors?: string;
  order: number;
}

export interface EducationContent {
  entries: EducationEntry[];
}

export interface SkillsContent {
  tags: string[];
}

export interface ProjectEntry {
  id: string;
  name?: string;
  description?: string;
  url?: string;
  date?: string;
  order: number;
}

export interface ProjectsContent {
  entries: ProjectEntry[];
}

export type SectionContent =
  | ContactContent
  | SummaryContent
  | ExperienceContent
  | EducationContent
  | SkillsContent
  | ProjectsContent;

export interface ResumeSections {
  contact: ContactContent;
  summary: SummaryContent;
  experience: ExperienceContent;
  education: EducationContent;
  skills: SkillsContent;
  projects: ProjectsContent;
}

// ---- Core Entity Types ----

export interface User {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  tier: UserTier;
  exportCount: number;
  aiOptOut: boolean;
  createdAt: string;
}

export interface Resume {
  id: string;
  userId: string;
  name: string;
  templateId: string;
  sectionOrder: SectionKey[];
  sections: ResumeSections;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeListItem {
  id: string;
  name: string;
  templateId: string;
  /** Generated preview image URL (Phase 2) */
  thumbnailUrl?: string;
  updatedAt: string;
  createdAt: string;
}

export interface Template {
  id: string;
  name: string;
  styleTags: string[];
  targetPersonas: string[];
  tier: TemplateTier;
  thumbnailUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export interface InspirationItem {
  id: string;
  title?: string;
  description?: string;
  category: InspirationCategory;
  imageUrl: string;
  thumbnailUrl: string;
  closestTemplateId?: string;
  tags: string[];
  /** Resolved per-user on backend */
  isSaved: boolean;
}

export interface ExportJob {
  jobId: string;
  status: ExportStatus;
  format: ExportFormat;
  fileUrl?: string;
  fileName?: string;
  expiresAt?: string;
  errorMessage?: string;
  completedAt?: string;
}

export interface ResumeSnapshot {
  id: string;
  resumeId: string;
  createdAt: string;
}

// ---- API Request / Response Types ----

export interface CreateResumeRequest {
  name?: string;
  templateId: string;
}

export interface UpdateResumeRequest {
  name?: string;
  templateId?: string;
  sectionOrder?: SectionKey[];
}

export interface AutosaveResumeRequest {
  sections: Partial<ResumeSections>;
  version: number;
}

export interface AutosaveResumeResponse {
  savedAt: string;
  version: number;
}

export interface AIChatRequest {
  prompt: string;
  sectionContext: SectionKey;
  resumeContext: Partial<ResumeSections>;
  sessionId: string;
}

export interface AIFeedbackRequest {
  responseId: string;
  sessionId: string;
  rating: 1 | -1;
  resumeId?: string;
  sectionKey?: SectionKey;
}

export interface CreateExportRequest {
  resumeId: string;
  format: ExportFormat;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNextPage: boolean;
  };
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
  details?: Record<string, unknown>;
}

export interface ProfileSyncRequest {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
}

export interface UpdateProfileRequest {
  displayName?: string;
  avatarUrl?: string;
  aiOptOut?: boolean;
}

// ---- Enum Values (runtime-safe) ----

export const SECTION_KEYS: SectionKey[] = [
  'contact',
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
];

export const INSPIRATION_CATEGORIES: InspirationCategory[] = [
  'tech',
  'design',
  'business',
  'healthcare',
  'creative',
  'finance',
];

export const TEMPLATE_IDS = {
  MINIMAL_CLASSIC: 'T01',
  MODERN_TWO_COLUMN: 'T02',
  BOLD_HEADER: 'T03',
  EXECUTIVE: 'T04',
  CREATIVE_GRID: 'T05',
  COMPACT_PRO: 'T06',
  SOFT_PASTEL: 'T07',
  PORTFOLIO_HYBRID: 'T08',
} as const;

export type TemplateId = (typeof TEMPLATE_IDS)[keyof typeof TEMPLATE_IDS];

/** Default section order applied to all new resumes */
export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'contact',
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
];

/** Maximum snapshots retained per resume (FR-07.2) */
export const MAX_SNAPSHOTS_PER_RESUME = 5;

/** Soft-delete recovery window in days */
export const RESUME_RECOVERY_WINDOW_DAYS = 7;

/** AI rate-limit for free-tier users (requests/hour) */
export const AI_RATE_LIMIT_FREE = 60;

/** Export rate-limit (requests/hour) */
export const EXPORT_RATE_LIMIT = 20;
