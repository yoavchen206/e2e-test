// ============================================================
// client.ts — Drizzle ORM database client
// Uses the `postgres` driver (Supabase Pgbouncer compatible)
// ============================================================

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/**
 * Create a Drizzle client from a connection string.
 * Exported as a factory so NestJS DatabaseModule can inject
 * the DATABASE_URL from ConfigService at runtime.
 */
export function createDrizzleClient(connectionString: string) {
  const sql = postgres(connectionString, {
    max: 10,             // Maximum pool size
    idle_timeout: 30,    // Close idle connections after 30s
    connect_timeout: 10, // Fail fast if DB is unreachable
    ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
  });

  return drizzle(sql, { schema, logger: process.env.NODE_ENV === 'development' });
}

export type DrizzleClient = ReturnType<typeof createDrizzleClient>;

// ---- Type-safe schema re-exports for convenience ----
export { schema };
