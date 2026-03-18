import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';

// Load .env file (development only — Railway / Supabase inject vars in production)
dotenv.config({ path: '.env' });
dotenv.config({ path: '../../.env' }); // monorepo root fallback

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL must be set in .env or environment before running drizzle-kit.\n' +
      'Example: DATABASE_URL=postgresql://postgres:password@localhost:5432/resumeapp',
  );
}

const config: Config = {
  schema: './src/db/schema/index.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
  // Verbose output during development
  verbose: true,
  strict: true,
};

export default config;
