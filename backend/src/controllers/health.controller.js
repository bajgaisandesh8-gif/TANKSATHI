import { env } from '../config/env.js';

export function getHealthStatus(_req, res) {
  res.status(200).json({
    success: true,
    service: 'tanksathi-backend',
    status: 'ok',
    environment: env.NODE_ENV,
    market: env.DEFAULT_CITY,
    timestamp: new Date().toISOString(),
  });
}
