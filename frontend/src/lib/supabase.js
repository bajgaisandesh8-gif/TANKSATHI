import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

const missingVars = [];
if (!supabaseUrl) missingVars.push('VITE_SUPABASE_URL');
if (!supabasePublishableKey) missingVars.push('VITE_SUPABASE_PUBLISHABLE_KEY');

export const isSupabaseConfigured = missingVars.length === 0;
export const supabaseConfigError = isSupabaseConfigured
  ? null
  : `Missing Supabase frontend configuration: ${missingVars.join(', ')}`;

if (!isSupabaseConfigured) {
  console.warn(`[TankSathi] ${supabaseConfigError}`);
}

let supabaseInstance = null;

/**
 * Returns the singleton Supabase browser client, or null if required env vars are absent.
 */
export function getSupabaseClient() {
  if (!isSupabaseConfigured) {
    return null;
  }

  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'tanksathi.auth.token',
      },
    });
  }

  return supabaseInstance;
}

export const supabase = getSupabaseClient();
