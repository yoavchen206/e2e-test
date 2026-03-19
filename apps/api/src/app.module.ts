import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bullmq';

import { DatabaseModule } from './db/database.module';
import { AuthModule } from './auth/auth.module';
import { ResumesModule } from './resumes/resumes.module';
import { AiModule } from './ai/ai.module';
import { ExportsModule } from './exports/exports.module';
import { InspirationModule } from './inspiration/inspiration.module';
import { TemplatesModule } from './templates/templates.module';
import { ProfileModule } from './profile/profile.module';
import { WorkersModule } from './workers/workers.module';
import { HealthModule } from './health/health.module';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

@Module({
  imports: [
    // ---- Configuration ----
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),

    // ---- Rate Limiting (global, non-AI endpoints) ----
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (_config: ConfigService) => ({
        throttlers: [
          {
            name: 'global',
            ttl: 60_000,   // 1 minute window
            limit: 300,    // 300 req/min per user
          },
          {
            name: 'auth',
            ttl: 900_000,  // 15 minutes
            limit: 10,     // 10 req / 15 min per IP (auth routes)
          },
        ],
      }),
    }),

    // ---- BullMQ / Redis ----
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('UPSTASH_REDIS_URL');
        const redisToken = config.get<string>('UPSTASH_REDIS_TOKEN');

        if (redisUrl && redisToken) {
          // Parse Upstash rediss:// URL
          let hostname = 'localhost';
          let port = 6379;
          try {
            const parsed = new URL(redisUrl);
            hostname = parsed.hostname;
            port = parseInt(parsed.port || '6379', 10);
          } catch {
            // ignore parse error, use defaults
          }
          return {
            connection: {
              host: hostname,
              port,
              password: redisToken,
              tls: {},
            },
          };
        }

        // Local Redis fallback
        return {
          connection: {
            host: config.get<string>('REDIS_HOST') ?? 'localhost',
            port: config.get<number>('REDIS_PORT') ?? 6379,
          },
        };
      },
    }),

    // ---- Database ----
    DatabaseModule,

    // ---- Feature Modules ----
    AuthModule,
    ResumesModule,
    AiModule,
    ExportsModule,
    InspirationModule,
    TemplatesModule,
    ProfileModule,
    WorkersModule,
    HealthModule,
  ],
  providers: [
    // JWT guard applied globally; use @Public() to opt-out
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // Global rate limit guard (ThrottlerGuard)
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Global exception filter
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    // Logging interceptor
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
