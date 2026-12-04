import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KOT_PROTOCOL_VERSION } from '@kot/shared';
import express, { type Express } from 'express';

export interface ServerStatsProvider {
  getStats(): { activeRooms: number; connectedPlayers: number };
}

export function createHttpApp(statsProvider: ServerStatsProvider): Express {
  const app = express();

  app.get('/health', (_req, res) => {
    const stats = statsProvider.getStats();
    res.json({
      status: 'ok',
      protocolVersion: KOT_PROTOCOL_VERSION,
      uptimeSec: Math.floor(process.uptime()),
      activeRooms: stats.activeRooms,
      connectedPlayers: stats.connectedPlayers,
    });
  });

  if (process.env['NODE_ENV'] === 'production') {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const clientDistDir = path.resolve(__dirname, '../../../client/dist');
    const assetsDir = path.join(clientDistDir, 'assets');

    if (fs.existsSync(assetsDir)) {
      app.use('/assets', express.static(assetsDir, { maxAge: '1y', immutable: true }));
    }

    if (fs.existsSync(clientDistDir)) {
      app.use(express.static(clientDistDir, { index: false }));
      app.get('/{*splat}', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(clientDistDir, 'index.html'));
      });
    }
  }

  return app;
}
