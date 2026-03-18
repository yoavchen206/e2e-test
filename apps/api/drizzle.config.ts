// ============================================================
// drizzle.config.ts — drizzle-kit configuration
// Used by: drizzle-kit generate | migrate | push | studio
// ============================================================

import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env.local first, then .env
dotenv.config({ path: path.resolve(__dirname, '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL environment variable is required for drizzle-kit. ' +
    'Create apps/api/.env with DATABASE_URL=postgresql://...',
  );
}

export default {
  schema: './src/db/schema/index.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
  migrations: {
    table: '__drizzle_migrations',
    schema: 'public',
  },
  // Verbose output in development
  verbose: process.env.NODE_ENV !== 'production',
  strict: true,
} satisfies Config;
