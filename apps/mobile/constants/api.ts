export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'https://api.resumeapp.com/v1';

export const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';

export const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const REQUEST_TIMEOUT_MS = 15_000;

export const QUERY_STALE_TIME = 5 * 60 * 1000; // 5 minutes
export const QUERY_CACHE_TIME = 10 * 60 * 1000; // 10 minutes

export const AUTOSAVE_DEBOUNCE_MS = 3_000;
export const EXPORT_POLL_INTERVAL_MS = 2_000;
export const EXPORT_POLL_MAX_ATTEMPTS = 30;
