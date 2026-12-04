import express from 'express';
import { KOT_PROTOCOL_VERSION } from '@kot/shared';

const app = express();
const port = Number(process.env['PORT'] ?? 3001);

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    protocolVersion: KOT_PROTOCOL_VERSION,
    uptimeSec: Math.floor(process.uptime()),
  });
});

if (process.env['NODE_ENV'] !== 'test') {
  app.listen(port, () => {
    console.log(`[kot-server] listening on port ${port}`);
  });
}

export { app };
