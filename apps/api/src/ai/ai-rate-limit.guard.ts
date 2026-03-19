import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import Redis from 'ioredis';
import { AI_REDIS_CLIENT } from './ai.constants';
import type { RequestUser } from '../common/decorators/current-user.decorator';

const FREE_TIER_LIMIT = 60;
const WINDOW_SECONDS = 3600; // 1 hour

@Injectable()
export class AiRateLimitGuard implements CanActivate {
  constructor(@Inject(AI_REDIS_CLIENT) private readonly redis: Redis) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as RequestUser;

    // Pro users have no rate limit
    if (user?.tier === 'pro') return true;

    const key = `ratelimit:ai:${user.id}`;
    const current = await this.redis.incr(key);

    // Set expiry on first request
    if (current === 1) {
      await this.redis.expire(key, WINDOW_SECONDS);
    }

    if (current > FREE_TIER_LIMIT) {
      const ttl = await this.redis.ttl(key);
      throw new HttpException(
        {
          error: 'RATE_LIMIT_EXCEEDED',
          message: `AI rate limit reached (${FREE_TIER_LIMIT} requests/hr on free tier). Upgrade to Pro for unlimited access.`,
          retryAfterSeconds: ttl,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
