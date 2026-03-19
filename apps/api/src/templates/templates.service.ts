import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { templates } from '../db/schema';

@Injectable()
export class TemplatesService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  async listTemplates() {
    const rows = await this.db.query.templates.findMany({
      where: eq(templates.isActive, true),
      orderBy: (t, { asc }) => [asc(t.sortOrder)],
    });

    return rows.map((t) => this.toPublicTemplate(t));
  }

  async getTemplate(id: string) {
    const template = await this.db.query.templates.findFirst({
      where: eq(templates.id, id),
    });

    if (!template || !template.isActive) {
      throw new NotFoundException('Template not found');
    }

    return this.toPublicTemplate(template);
  }

  private toPublicTemplate(template: typeof templates.$inferSelect) {
    return {
      id: template.id,
      name: template.name,
      styleTags: template.styleTags,
      targetPersonas: template.targetPersonas,
      tier: template.tier,
      thumbnailUrl: template.thumbnailUrl,
      isActive: template.isActive,
      sortOrder: template.sortOrder,
    };
  }
}
