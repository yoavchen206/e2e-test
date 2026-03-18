"use strict";
// ============================================================
// resume.types.ts — Shared TypeScript types for Resume App
// Used by both apps/api (NestJS) and apps/mobile (Expo)
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.TEMPLATE_IDS = exports.INSPIRATION_CATEGORIES = exports.SECTION_KEYS = void 0;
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
//# sourceMappingURL=resume.types.js.map