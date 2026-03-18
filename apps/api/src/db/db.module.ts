import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DbProvider } from './db.provider';

/**
 * Global NestJS module that provides the Drizzle database connection
 * to every other module in the application without needing to import
 * DbModule individually.
 *
 * Usage in other services:
 *   @Inject(DB_TOKEN) private readonly db: DrizzleDb
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [DbProvider],
  exports: [DbProvider],
})
export class DbModule {}
