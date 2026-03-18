// ============================================================
// seed/check.ts — Verify seed data totals without DB connection
// Usage: npm run db:seed:check
// ============================================================

import { TEMPLATE_SEED_DATA } from './templates.data';
import { INSPIRATION_SEED_DATA } from './inspiration.data';

console.log('🔍 Seed data verification (no DB required)\n');

// ---- Templates ----
console.log(`Templates: ${TEMPLATE_SEED_DATA.length} total`);
for (const t of TEMPLATE_SEED_DATA) {
  const tierBadge = t.tier === 'pro' ? '💎 PRO' : '🆓 FREE';
  console.log(`  ${t.id}  ${tierBadge}  ${t.name}`);
}

// ---- Inspiration ----
const categories: Record<string, number> = {};
for (const item of INSPIRATION_SEED_DATA) {
  categories[item.category] = (categories[item.category] ?? 0) + 1;
}

console.log(`\nInspiration Items: ${INSPIRATION_SEED_DATA.length} total`);
for (const [cat, count] of Object.entries(categories)) {
  console.log(`  ${cat.padEnd(12)}: ${count} items`);
}

// ---- Assertions ----
const errors: string[] = [];

if (TEMPLATE_SEED_DATA.length !== 8) {
  errors.push(`Expected 8 templates, got ${TEMPLATE_SEED_DATA.length}`);
}

if (INSPIRATION_SEED_DATA.length < 50) {
  errors.push(`Expected >= 50 inspiration items, got ${INSPIRATION_SEED_DATA.length}`);
}

const expectedCategories = ['tech', 'design', 'business', 'healthcare', 'creative', 'finance'];
for (const cat of expectedCategories) {
  if (!categories[cat] || categories[cat] < 5) {
    errors.push(`Category "${cat}" has only ${categories[cat] ?? 0} items (expected >= 5)`);
  }
}

const templateIds = TEMPLATE_SEED_DATA.map((t) => t.id);
const duplicateIds = templateIds.filter((id, i) => templateIds.indexOf(id) !== i);
if (duplicateIds.length > 0) {
  errors.push(`Duplicate template IDs: ${duplicateIds.join(', ')}`);
}

if (errors.length > 0) {
  console.error('\n❌ Seed validation errors:');
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
} else {
  console.log('\n✅ All seed data validations passed!');
}
