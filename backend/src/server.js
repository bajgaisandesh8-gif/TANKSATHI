import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.PORT, () => {
  console.log(`TankSathi API running on http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
});

function shutdown(signal) {
  console.log(`${signal} received, closing server...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
