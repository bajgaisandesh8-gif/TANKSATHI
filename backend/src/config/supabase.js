import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';
import { AppError } from '../utils/AppError.js';

const baseClientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

/**
 * Public Supabase client using the publishable key.
 * Safe for verifying user JWTs and executing public/RLS-protected reads.
 */
export const supabasePublic = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_PUBLISHABLE_KEY,
  baseClientOptions
);

/**
 * Creates a request-scoped Supabase client acting as the authenticated user
 * so all database reads and writes respect PostgreSQL Row Level Security.
 */
export function createUserSupabaseClient(accessToken) {
  if (!accessToken) {
    throw new AppError('Authentication token is required', 401, 'UNAUTHORIZED');
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    ...baseClientOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

let supabaseAdminInstance = null;

/**
 * Lazily returns a privileged Supabase client using SUPABASE_SECRET_KEY.
 * Use ONLY for genuinely privileged server-side workflows (e.g., admin provisioning).
 */
export function getSupabaseAdminClient() {
  if (!env.SUPABASE_SECRET_KEY) {
    throw new AppError(
      'Server secret key is not configured for privileged operations',
      500,
      'SUPABASE_ADMIN_UNCONFIGURED'
    );
  }

  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createClient(
      env.SUPABASE_URL,
      env.SUPABASE_SECRET_KEY,
      baseClientOptions
    );
  }

  return supabaseAdminInstance;
}
