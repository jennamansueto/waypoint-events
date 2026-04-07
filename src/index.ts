import app from './app';
import { buildAndSendDigests } from './handlers/digestBuilder';

const PORT = process.env.PORT || 4000;

// Digest scheduler — runs every hour in production
const DIGEST_INTERVAL_MS = process.env.DIGEST_INTERVAL_MS
  ? parseInt(process.env.DIGEST_INTERVAL_MS, 10)
  : 60 * 60 * 1000;

app.listen(PORT, () => {
  console.log(`[waypoint-events] Running on http://localhost:${PORT}`);
  console.log(`[waypoint-events] Webhook endpoint: POST http://localhost:${PORT}/webhooks/ingest`);

  // Start digest timer
  setInterval(() => {
    console.log('[waypoint-events] Running scheduled digest...');
    buildAndSendDigests();
  }, DIGEST_INTERVAL_MS);
});
