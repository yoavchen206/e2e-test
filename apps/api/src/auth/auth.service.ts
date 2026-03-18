import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { eq, isNull } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { users } from '../db/schema';
import { ProfileSyncDto } from './dto/profile-sync.dto';
import type { RequestUser } from '../common/decorators/current-user.decorator';

@Injectable()
export class AuthService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  /**
   * Upsert a Supabase user into our users table.
   * Called on first login (mobile triggers this after Supabase auth).
   */
  async profileSync(dto: ProfileSyncDto) {
    const existing = await this.db.query.users.findFirst({
      where: eq(users.id, dto.id),
    });

    if (existing) {
      // Update profile data on re-sync
      const [updated] = await this.db
        .update(users)
        .set({
          email: dto.email,
          displayName: dto.displayName ?? existing.displayName,
          avatarUrl: dto.avatarUrl ?? existing.avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, dto.id))
        .returning();
      return this.toPublicUser(updated);
    }

    // New user — insert
    const [created] = await this.db
      .insert(users)
      .values({
        id: dto.id,
        email: dto.email,
        displayName: dto.displayName,
        avatarUrl: dto.avatarUrl,
        tier: 'free',
        exportCount: 0,
        aiOptOut: false,
      })
      .returning();

    return this.toPublicUser(created);
  }

  /** Get the current user's profile */
  async getMe(requestUser: RequestUser) {
    const user = await this.db.query.users.findFirst({
      where: eq(users.id, requestUser.id),
    });

    if (!user || user.deletedAt) {
      throw new NotFoundException('User profile not found');
    }

    return this.toPublicUser(user);
  }

  /**
   * Soft-delete the user account (GDPR 30-day window).
   * Account is anonymised after 30 days by a scheduled cleanup job.
   */
  async deleteAccount(requestUser: RequestUser) {
    const user = await this.db.query.users.findFirst({
      where: eq(users.id, requestUser.id),
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.deletedAt) {
      throw new ConflictException('Account deletion already in progress');
    }

    await this.db
      .update(users)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, requestUser.id));

    return {
      message:
        'Account scheduled for deletion. You have 30 days to contact support to reverse this.',
      scheduledDeletionDate: new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    };
  }

  private toPublicUser(user: typeof users.$inferSelect) {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      tier: user.tier,
      exportCount: user.exportCount,
      aiOptOut: user.aiOptOut,
      createdAt: user.createdAt,
    };
  }
}
