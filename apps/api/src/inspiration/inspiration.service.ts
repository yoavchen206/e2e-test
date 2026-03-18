import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { eq, and, desc, sql } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { inspirationItems, savedInspiration } from '../db/schema';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import type { InspirationCategory } from '@resumeapp/shared-types';

@Injectable()
export class InspirationService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  async listItems(
    user: RequestUser,
    category?: InspirationCategory,
    page = 1,
    limit = 20,
  ) {
    const offset = (page - 1) * limit;

    const whereClause = category
      ? and(
          eq(inspirationItems.isPublished, true),
          eq(inspirationItems.category, category),
        )
      : eq(inspirationItems.isPublished, true);

    const items = await this.db.query.inspirationItems.findMany({
      where: whereClause,
      orderBy: [desc(inspirationItems.sortOrder)],
      limit,
      offset,
    });

    // Get user's saved items to annotate isSaved
    const saved = await this.db.query.savedInspiration.findMany({
      where: eq(savedInspiration.userId, user.id),
      columns: { inspirationId: true },
    });
    const savedIds = new Set(saved.map((s) => s.inspirationId));

    // Total count
    const totalResult = await this.db
      .select({ count: sql<number>`cast(count(*) as integer)` })
      .from(inspirationItems)
      .where(whereClause);
    const total = totalResult[0]?.count ?? 0;

    return {
      items: items.map((item) => this.toPublicItem(item, savedIds.has(item.id))),
      pagination: {
        page,
        limit,
        total,
        hasNextPage: offset + limit < total,
      },
    };
  }

  async getItem(id: string, user: RequestUser) {
    const item = await this.db.query.inspirationItems.findFirst({
      where: and(eq(inspirationItems.id, id), eq(inspirationItems.isPublished, true)),
    });

    if (!item) throw new NotFoundException('Inspiration item not found');

    const savedRow = await this.db.query.savedInspiration.findFirst({
      where: and(
        eq(savedInspiration.userId, user.id),
        eq(savedInspiration.inspirationId, id),
      ),
    });

    return this.toPublicItem(item, !!savedRow);
  }

  async saveItem(id: string, user: RequestUser) {
    const item = await this.db.query.inspirationItems.findFirst({
      where: and(eq(inspirationItems.id, id), eq(inspirationItems.isPublished, true)),
    });

    if (!item) throw new NotFoundException('Inspiration item not found');

    const existing = await this.db.query.savedInspiration.findFirst({
      where: and(
        eq(savedInspiration.userId, user.id),
        eq(savedInspiration.inspirationId, id),
      ),
    });

    if (existing) throw new ConflictException('Item already bookmarked');

    await this.db.insert(savedInspiration).values({
      userId: user.id,
      inspirationId: id,
    });

    return { message: 'Item bookmarked', id };
  }

  async unsaveItem(id: string, user: RequestUser) {
    const existing = await this.db.query.savedInspiration.findFirst({
      where: and(
        eq(savedInspiration.userId, user.id),
        eq(savedInspiration.inspirationId, id),
      ),
    });

    if (!existing) throw new NotFoundException('Bookmark not found');

    await this.db
      .delete(savedInspiration)
      .where(
        and(
          eq(savedInspiration.userId, user.id),
          eq(savedInspiration.inspirationId, id),
        ),
      );

    return { message: 'Bookmark removed', id };
  }

  async getSavedItems(user: RequestUser, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const saved = await this.db.query.savedInspiration.findMany({
      where: eq(savedInspiration.userId, user.id),
      orderBy: [desc(savedInspiration.createdAt)],
      limit,
      offset,
    });

    const total = await this.db.query.savedInspiration.findMany({
      where: eq(savedInspiration.userId, user.id),
      columns: { inspirationId: true },
    });

    const itemIds = saved.map((s) => s.inspirationId);
    const items = itemIds.length > 0
      ? await this.db.query.inspirationItems.findMany({
          where: (table, { inArray }) => inArray(table.id, itemIds),
        })
      : [];

    // Maintain order from saved
    const itemsById = new Map(items.map((i) => [i.id, i]));
    const orderedItems = itemIds
      .map((id) => itemsById.get(id))
      .filter(Boolean) as typeof items;

    return {
      items: orderedItems.map((item) => this.toPublicItem(item, true)),
      pagination: {
        page,
        limit,
        total: total.length,
        hasNextPage: offset + limit < total.length,
      },
    };
  }

  private toPublicItem(
    item: typeof inspirationItems.$inferSelect,
    isSaved: boolean,
  ) {
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category,
      imageUrl: item.imageUrl,
      thumbnailUrl: item.thumbnailUrl,
      closestTemplateId: item.closestTemplateId,
      tags: item.tags,
      isSaved,
    };
  }
}
