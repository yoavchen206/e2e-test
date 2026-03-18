import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { eq, count } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { users, exportJobs, resumes } from '../db/schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import type { RequestUser } from '../common/decorators/current-user.decorator';

@Injectable()
export class ProfileService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  async getProfile(user: RequestUser) {
    const profile = await this.db.query.users.findFirst({
      where: eq(users.id, user.id),
    });

    if (!profile || profile.deletedAt) {
      throw new NotFoundException('Profile not found');
    }

    // Aggregate stats
    const [resumeCount] = await this.db
      .select({ count: count() })
      .from(resumes)
      .where(eq(resumes.userId, user.id));

    const [exportCount] = await this.db
      .select({ count: count() })
      .from(exportJobs)
      .where(eq(exportJobs.userId, user.id));

    return {
      id: profile.id,
      email: profile.email,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      tier: profile.tier,
      exportCount: profile.exportCount,
      aiOptOut: profile.aiOptOut,
      createdAt: profile.createdAt,
      stats: {
        totalResumes: resumeCount?.count ?? 0,
        totalExports: exportCount?.count ?? 0,
      },
    };
  }

  async updateProfile(user: RequestUser, dto: UpdateProfileDto) {
    const existing = await this.db.query.users.findFirst({
      where: eq(users.id, user.id),
    });

    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Profile not found');
    }

    const [updated] = await this.db
      .update(users)
      .set({
        ...(dto.displayName !== undefined && { displayName: dto.displayName }),
        ...(dto.avatarUrl !== undefined && { avatarUrl: dto.avatarUrl }),
        ...(dto.aiOptOut !== undefined && { aiOptOut: dto.aiOptOut }),
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();

    return {
      id: updated.id,
      email: updated.email,
      displayName: updated.displayName,
      avatarUrl: updated.avatarUrl,
      tier: updated.tier,
      exportCount: updated.exportCount,
      aiOptOut: updated.aiOptOut,
      updatedAt: updated.updatedAt,
    };
  }
}
