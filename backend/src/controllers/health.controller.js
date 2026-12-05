import { env } from '../config/env.js';
import { supabasePublic } from '../config/supabase.js';

export async function getHealthStatus(_req, res) {
  let databaseStatus = 'connected';
  let databaseDetail = null;

  try {
    const { error } = await supabasePublic
      .from('services')
      .select('id')
      .limit(1);

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') {
        databaseStatus = 'migration_pending';
        databaseDetail = 'Core tables not yet created';
      } else if (!error.code && error.message?.toLowerCase().includes('fetch failed')) {
        databaseStatus = 'unreachable';
        databaseDetail = 'Could not reach Supabase endpoint';
      } else {
        databaseStatus = 'error';
        databaseDetail = error.code || 'SUPABASE_QUERY_ERROR';
      }
    }
  } catch (_err) {
    databaseStatus = 'unreachable';
    databaseDetail = 'Could not reach Supabase endpoint';
  }

  res.status(200).json({
    success: true,
    service: 'tanksathi-backend',
    status: 'ok',
    environment: env.NODE_ENV,
    market: env.DEFAULT_CITY,
    supabase: {
      configured: true,
      status: databaseStatus,
      ...(databaseDetail ? { detail: databaseDetail } : {}),
    },
    timestamp: new Date().toISOString(),
  });
}
