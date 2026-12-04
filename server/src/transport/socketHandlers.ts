import {
  clientTimestampSchema,
  emptyPayloadSchema,
  roomCreateSchema,
  roomJoinSchema,
  roomSettingsSchema,
  type ClientToServerEvents,
  type ErrorCode,
  type ServerToClientEvents,
} from '@kot/shared';
import type { Server, Socket } from 'socket.io';
import type { RoomBroadcastEvents, RoomManager } from '../rooms/roomManager.js';

type KotServer = Server<ClientToServerEvents, ServerToClientEvents>;
type KotSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

function emitError(socket: KotSocket, code: ErrorCode): void {
  socket.emit('room:error', { code, messageKey: `errors.${code}` });
}

export function createSocketBroadcaster(io: KotServer): RoomBroadcastEvents {
  return {
    onRoomState: (roomCode, snapshot) => io.to(roomCode).emit('room:state', snapshot),
    onMatchSnapshot: (roomCode, snapshot) => io.to(roomCode).emit('match:snapshot', snapshot),
    onTeacherChanged: (roomCode, payload) => io.to(roomCode).emit('teacher:stateChanged', payload),
    onThrowLaunched: (roomCode, payload) => io.to(roomCode).emit('throw:launched', payload),
    onThrowImpact: (roomCode, payload) => io.to(roomCode).emit('throw:impact', payload),
    onPlayerCaught: (roomCode, payload) => io.to(roomCode).emit('player:caught', payload),
    onRoundEnded: (roomCode, payload) => io.to(roomCode).emit('round:ended', payload),
    onMatchEnded: (roomCode, payload) => io.to(roomCode).emit('match:ended', payload),
  };
}

export function attachSocketHandlers(io: KotServer, manager: RoomManager): void {
  io.on('connection', (socket) => {
    socket.on('room:create', (raw, ack) => {
      const parsed = roomCreateSchema.safeParse(raw);
      if (!parsed.success) {
        emitError(socket, 'INVALID_PAYLOAD');
        if (typeof ack === 'function') ack({ ok: false, error: 'INVALID_PAYLOAD' });
        return;
      }
      const created = manager.createRoom(
        socket.id,
        parsed.data.playerName,
        parsed.data.settings,
        (code) => {
          void socket.join(code);
        },
      );
      if (typeof ack === 'function') {
        ack({ ok: true, ...created });
      }
    });

    socket.on('room:join', (raw, ack) => {
      const parsed = roomJoinSchema.safeParse(raw);
      if (!parsed.success) {
        emitError(socket, 'INVALID_PAYLOAD');
        if (typeof ack === 'function') ack({ ok: false, error: 'INVALID_PAYLOAD' });
        return;
      }
      const res = manager.joinRoom(
        socket.id,
        parsed.data.roomCode,
        parsed.data.playerName,
        parsed.data.sessionToken,
        (code) => {
          void socket.join(code);
        },
      );
      if (!res.ok) {
        emitError(socket, res.error);
        if (typeof ack === 'function') ack({ ok: false, error: res.error });
        return;
      }
      if (typeof ack === 'function') ack(res);
    });

    socket.on('room:leave', (raw) => {
      if (!emptyPayloadSchema.safeParse(raw ?? {}).success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      const binding = manager.getBinding(socket.id);
      if (binding) void socket.leave(binding.roomCode);
      manager.leaveOrDisconnect(socket.id, true);
    });

    socket.on('room:updateSettings', (raw) => {
      const parsed = roomSettingsSchema.safeParse(raw);
      if (!parsed.success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      const res = manager.updateSettings(socket.id, parsed.data);
      if (!res.ok && res.error) emitError(socket, res.error);
    });

    socket.on('room:startMatch', (raw, ack) => {
      if (!emptyPayloadSchema.safeParse(raw ?? {}).success) {
        emitError(socket, 'INVALID_PAYLOAD');
        if (typeof ack === 'function') ack({ ok: false, error: 'INVALID_PAYLOAD' });
        return;
      }
      const res = manager.startMatch(socket.id);
      if (!res.ok && res.error) emitError(socket, res.error);
      if (typeof ack === 'function') ack(res);
    });

    socket.on('throw:chargeStart', (raw) => {
      if (!clientTimestampSchema.safeParse(raw).success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      manager.startCharge(socket.id);
    });

    socket.on('throw:chargeCancel', (raw) => {
      if (!clientTimestampSchema.safeParse(raw).success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      manager.cancelCharge(socket.id);
    });

    socket.on('round:next', (raw) => {
      if (!emptyPayloadSchema.safeParse(raw ?? {}).success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      const res = manager.nextRound(socket.id);
      if (!res.ok && res.error) emitError(socket, res.error);
    });

    socket.on('match:playAgain', (raw) => {
      if (!emptyPayloadSchema.safeParse(raw ?? {}).success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      const res = manager.playAgain(socket.id);
      if (!res.ok && res.error) emitError(socket, res.error);
    });

    socket.on('clock:ping', (raw, ack) => {
      const parsed = clientTimestampSchema.safeParse(raw);
      if (!parsed.success) {
        emitError(socket, 'INVALID_PAYLOAD');
        return;
      }
      if (typeof ack === 'function') {
        ack({ clientSentMs: parsed.data.clientSentMs, serverNowMs: Date.now() });
      }
    });

    socket.on('disconnect', () => {
      manager.leaveOrDisconnect(socket.id, false);
    });
  });
}
