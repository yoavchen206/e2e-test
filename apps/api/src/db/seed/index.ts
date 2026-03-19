// ============================================================
// seed/index.ts — Database seed script
// Usage: npm run db:seed (from apps/api)
//        Or: tsx src/db/seed/index.ts
//
// Populates:
//   - templates (8 MVP templates)
//   - inspiration_items (52 curated items)
//
// Safe to re-run — uses ON CONFLICT DO UPDATE (upsert)
// ============================================================

import * as dotenv from 'dotenv';
import * as path from 'path';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { sql } from 'drizzle-orm';

// Load env
dotenv.config({ path: path.resolve(__dirname, '../../../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import { templates, inspirationItems } from '../schema';
import { TEMPLATE_SEED_DATA } from './templates.data';
import { INSPIRATION_SEED_DATA } from './inspiration.data';

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Create apps/api/.env with:\n' +
      'DATABASE_URL=postgresql://postgres:<password>@<host>:5432/<db>',
    );
  }

  console.log('🌱 Starting database seed...\n');

  const client = postgres(databaseUrl, {
    max: 1,
    ssl: databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false },
  });
  const db = drizzle(client);

  try {
    // ---- Seed Templates ----
    console.log(`📄 Seeding ${TEMPLATE_SEED_DATA.length} templates...`);

    for (const template of TEMPLATE_SEED_DATA) {
      await db
        .insert(templates)
        .values(template)
        .onConflictDoUpdate({
          target: templates.id,
          set: {
            name: template.name,
            styleTags: template.styleTags,
            targetPersonas: template.targetPersonas,
            tier: template.tier,
            thumbnailUrl: template.thumbnailUrl,
            htmlTemplate: template.htmlTemplate,
            isActive: template.isActive,
            sortOrder: template.sortOrder,
          },
        });
      console.log(`   ✓ Template ${template.id}: ${template.name}`);
    }

    // ---- Seed Inspiration Items ----
    console.log(`\n🎨 Seeding ${INSPIRATION_SEED_DATA.length} inspiration items...`);

    const categoryCounts: Record<string, number> = {};

    for (const item of INSPIRATION_SEED_DATA) {
      await db
        .insert(inspirationItems)
        .values(item)
        .onConflictDoUpdate({
          target: inspirationItems.id,
          set: {
            title: item.title,
            description: item.description,
            category: item.category,
            imageUrl: item.imageUrl,
            thumbnailUrl: item.thumbnailUrl,
            closestTemplateId: item.closestTemplateId,
            tags: item.tags,
            isPublished: item.isPublished,
            sortOrder: item.sortOrder,
          },
        });

      categoryCounts[item.category] = (categoryCounts[item.category] ?? 0) + 1;
    }

    console.log('\n   Inspiration items by category:');
    for (const [category, count] of Object.entries(categoryCounts)) {
      console.log(`   ✓ ${category.padEnd(12)}: ${count} items`);
    }

    // ---- Summary ----
    const [templateCount] = await db
      .select({ count: sql<string>`COUNT(*)` })
      .from(templates);

    const [inspirationCount] = await db
      .select({ count: sql<string>`COUNT(*)` })
      .from(inspirationItems);

    console.log('\n✅ Seed complete!');
    console.log(`   Templates in DB:    ${templateCount?.count ?? 0}`);
    console.log(`   Inspiration in DB:  ${inspirationCount?.count ?? 0}`);
  } catch (error) {
    console.error('\n❌ Seed failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
