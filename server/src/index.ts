import http from 'node:http';
import type { ClientToServerEvents, ServerToClientEvents } from '@kot/shared';
import { Server } from 'socket.io';
import { NOOP_BOT_CONTROLLER, type BotController } from './rooms/botBridge';
import { RoomManager, type RoomBroadcastEvents } from './rooms/roomManager';
import { createHttpApp } from './transport/httpApp';
import { attachSocketHandlers, createSocketBroadcaster } from './transport/socketHandlers';

export interface CreateKotServerOptions {
  botController?: BotController;
}

export function createKotServer(options: CreateKotServerOptions = {}) {
  let broadcaster: RoomBroadcastEvents = {
    onRoomState: () => {},
    onMatchSnapshot: () => {},
    onTeacherChanged: () => {},
    onThrowLaunched: () => {},
    onThrowImpact: () => {},
    onPlayerCaught: () => {},
    onRoundEnded: () => {},
    onMatchEnded: () => {},
  };

  const roomManager = new RoomManager(
    {
      onRoomState: (code, s) => broadcaster.onRoomState(code, s),
      onMatchSnapshot: (code, s) => broadcaster.onMatchSnapshot(code, s),
      onTeacherChanged: (code, p) => broadcaster.onTeacherChanged(code, p),
      onThrowLaunched: (code, p) => broadcaster.onThrowLaunched(code, p),
      onThrowImpact: (code, p) => broadcaster.onThrowImpact(code, p),
      onPlayerCaught: (code, p) => broadcaster.onPlayerCaught(code, p),
      onRoundEnded: (code, p) => broadcaster.onRoundEnded(code, p),
      onMatchEnded: (code, p) => broadcaster.onMatchEnded(code, p),
    },
    options.botController ?? NOOP_BOT_CONTROLLER,
  );

  const app = createHttpApp(roomManager);
  const httpServer = http.createServer(app);
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    transports: ['websocket', 'polling'],
  });

  broadcaster = createSocketBroadcaster(io);
  attachSocketHandlers(io, roomManager);

  const close = async (): Promise<void> => {
    roomManager.dispose();
    await new Promise<void>((resolve) => {
      void io.close(() => resolve());
    });
  };

  return { app, httpServer, io, roomManager, close };
}

if (process.env['NODE_ENV'] !== 'test') {
  const port = Number(process.env['PORT'] ?? 3001);
  const { httpServer } = createKotServer();
  httpServer.listen(port, () => {
    console.log(`[kot-server] listening on port ${port}`);
  });
}
