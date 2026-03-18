/**
 * Database Seed Script
 *
 * Run with:  npm run db:seed  (from apps/api)
 *   or:      tsx src/db/seeds/seed.ts
 *
 * Idempotent — safe to run multiple times (uses upsert).
 * Requires DATABASE_URL to be set in environment / .env file.
 */

import * as dotenv from 'dotenv';
import path from 'path';

// Load env from apps/api/.env or monorepo root .env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../../../.env') });

import { getDb, closeDb } from '../client';
import { upsertTemplate } from '../repositories/templates.repository';
import { upsertInspirationItem } from '../repositories/inspiration.repository';
import { TEMPLATE_SEEDS } from './templates.seed';
import { INSPIRATION_SEEDS } from './inspiration.seed';

async function seed() {
  const db = getDb();

  console.log('🌱 Starting database seed...\n');

  // ---- Templates ----
  console.log(`📄 Seeding ${TEMPLATE_SEEDS.length} templates...`);
  for (const template of TEMPLATE_SEEDS) {
    await upsertTemplate(db, template);
    console.log(`   ✓ ${template.id} — ${template.name}`);
  }

  // ---- Inspiration Items ----
  console.log(`\n🎨 Seeding ${INSPIRATION_SEEDS.length} inspiration items...`);
  for (const item of INSPIRATION_SEEDS) {
    await upsertInspirationItem(db, item);
    console.log(`   ✓ [${item.category}] ${item.title}`);
  }

  console.log('\n✅ Seed complete!');
}

seed()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => {
    closeDb().catch(console.error);
  });
