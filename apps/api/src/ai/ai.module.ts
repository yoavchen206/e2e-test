import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AiRateLimitGuard } from './ai-rate-limit.guard';
import { AI_REDIS_CLIENT } from './ai.constants';

@Module({
  imports: [ConfigModule],
  controllers: [AiController],
  providers: [
    AiService,
    AiRateLimitGuard,
    {
      provide: AI_REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('UPSTASH_REDIS_URL');
        const redisToken = config.get<string>('UPSTASH_REDIS_TOKEN');

        // Upstash Redis uses rediss:// URL with auth token
        if (redisUrl && redisToken) {
          return new Redis(redisUrl, {
            password: redisToken,
            tls: {},
          });
        }

        // Fallback for local development (plain Redis)
        return new Redis({
          host: config.get<string>('REDIS_HOST') ?? 'localhost',
          port: config.get<number>('REDIS_PORT') ?? 6379,
          lazyConnect: true,
        });
      },
    },
  ],
  exports: [AI_REDIS_CLIENT],
})
export class AiModule {}
