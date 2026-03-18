import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// ============================================================
// Drizzle Database Client
//
// Reads DATABASE_URL from environment (set by NestJS ConfigModule
// or .env file).  Uses `postgres` (postgres.js) as the driver.
//
// In production the connection string points to Supabase's
// Pgbouncer endpoint which handles pooling transparently.
// ============================================================

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;
let _client: ReturnType<typeof postgres> | null = null;

/**
 * Returns the singleton Drizzle db instance.
 * Call this from NestJS providers or seed scripts.
 */
export function getDb(): ReturnType<typeof drizzle<typeof schema>> {
  if (_db) return _db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL environment variable is not set. ' +
        'Provide it via .env or the Railway / Supabase dashboard.',
    );
  }

  _client = postgres(url, {
    // Supabase Pgbouncer operates in transaction mode — disable prepared statements
    prepare: false,
    // Generous timeout for cold-start scenarios
    connect_timeout: 30,
  });

  _db = drizzle(_client, { schema });
  return _db;
}

/**
 * Gracefully close the connection pool.
 * Call during application shutdown (NestJS OnApplicationShutdown).
 */
export async function closeDb(): Promise<void> {
  if (_client) {
    await _client.end();
    _client = null;
    _db = null;
  }
}

/** Re-export schema for convenience */
export { schema };
