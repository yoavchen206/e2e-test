"use strict";
// ============================================================
// Shared TypeScript Types — Resume App
// Used by both apps/api (NestJS) and apps/mobile (Expo RN)
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXPORT_RATE_LIMIT = exports.AI_RATE_LIMIT_FREE = exports.RESUME_RECOVERY_WINDOW_DAYS = exports.MAX_SNAPSHOTS_PER_RESUME = exports.DEFAULT_SECTION_ORDER = exports.TEMPLATE_IDS = exports.INSPIRATION_CATEGORIES = exports.SECTION_KEYS = void 0;
// ---- Enum Values (runtime-safe) ----
exports.SECTION_KEYS = [
    'contact',
    'summary',
    'experience',
    'education',
    'skills',
    'projects',
];
exports.INSPIRATION_CATEGORIES = [
    'tech',
    'design',
    'business',
    'healthcare',
    'creative',
    'finance',
];
exports.TEMPLATE_IDS = {
    MINIMAL_CLASSIC: 'T01',
    MODERN_TWO_COLUMN: 'T02',
    BOLD_HEADER: 'T03',
    EXECUTIVE: 'T04',
    CREATIVE_GRID: 'T05',
    COMPACT_PRO: 'T06',
    SOFT_PASTEL: 'T07',
    PORTFOLIO_HYBRID: 'T08',
};
/** Default section order applied to all new resumes */
exports.DEFAULT_SECTION_ORDER = [
    'contact',
    'summary',
    'experience',
    'education',
    'skills',
    'projects',
];
/** Maximum snapshots retained per resume (FR-07.2) */
exports.MAX_SNAPSHOTS_PER_RESUME = 5;
/** Soft-delete recovery window in days */
exports.RESUME_RECOVERY_WINDOW_DAYS = 7;
/** AI rate-limit for free-tier users (requests/hour) */
exports.AI_RATE_LIMIT_FREE = 60;
/** Export rate-limit (requests/hour) */
exports.EXPORT_RATE_LIMIT = 20;
//# sourceMappingURL=resume.types.js.map