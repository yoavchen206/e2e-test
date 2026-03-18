import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/** Injection token used throughout the app */
export const DB_TOKEN = 'DRIZZLE_DB';

/** Type alias for the injected Drizzle instance */
export type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>;

/**
 * NestJS provider that creates a single Drizzle db instance per application
 * context, using the DATABASE_URL from NestJS ConfigService.
 */
export const DbProvider: Provider = {
  provide: DB_TOKEN,
  inject: [ConfigService],
  useFactory: (config: ConfigService): DrizzleDb => {
    const url = config.getOrThrow<string>('DATABASE_URL');

    const client = postgres(url, {
      // Supabase Pgbouncer runs in transaction mode — disable prepared statements
      prepare: false,
      connect_timeout: 30,
    });

    return drizzle(client, { schema });
  },
};
