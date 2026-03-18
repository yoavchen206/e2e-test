import { eq, asc } from 'drizzle-orm';
import type { DrizzleDb } from '../db.provider';
import { templates, type Template, type NewTemplate } from '../schema';

// ============================================================
// Templates Repository
// ============================================================

/** List all active templates ordered by sortOrder */
export async function listActiveTemplates(db: DrizzleDb): Promise<Template[]> {
  return db
    .select()
    .from(templates)
    .where(eq(templates.isActive, true))
    .orderBy(asc(templates.sortOrder));
}

/** Get a template by id */
export async function findTemplateById(
  db: DrizzleDb,
  id: string,
): Promise<Template | undefined> {
  const [template] = await db
    .select()
    .from(templates)
    .where(eq(templates.id, id))
    .limit(1);
  return template;
}

/** Insert or update a template (used by seed script) */
export async function upsertTemplate(
  db: DrizzleDb,
  data: NewTemplate,
): Promise<Template> {
  const [template] = await db
    .insert(templates)
    .values(data)
    .onConflictDoUpdate({
      target: templates.id,
      set: {
        name: data.name,
        styleTags: data.styleTags,
        targetPersonas: data.targetPersonas,
        tier: data.tier,
        thumbnailUrl: data.thumbnailUrl,
        htmlTemplate: data.htmlTemplate,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    })
    .returning();
  return template;
}
