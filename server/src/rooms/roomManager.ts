import { randomBytes } from 'node:crypto';
import {
  MAX_PLAYERS,
  type MatchSnapshot,
  MatchSummaryPayload,
  PlayerCaughtPayload,
  RoomSettings,
  RoomSnapshot,
  RoundSummaryPayload,
  TeacherStateChangedPayload,
  ThrowImpactPayload,
  ThrowLaunchedPayload,
} from '@kot/shared';
import {
  addPlayerToRoom,
  advanceRoundNow,
  cancelCharge,
  createRoomState,
  markPlayerDisconnected,
  playAgain,
  reconnectPlayerByToken,
  removePlayerFromRoom,
  startCharge,
  startMatch,
  stepRoom,
  toMatchSnapshot,
  toRoomSnapshot,
  updateRoomSettings,
  type ClassroomRoomState,
  type EngineActionResult,
} from '../engine/index.js';
import { NOOP_BOT_CONTROLLER, type BotController } from './botBridge.js';

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const TICK_INTERVAL_MS = 50; // 20 Hz
const EMPTY_ROOM_GC_MS = 60_000;
const IDLE_ROOM_GC_MS = 30 * 60_000;

export interface RoomBroadcastEvents {
  onRoomState: (roomCode: string, snapshot: RoomSnapshot) => void;
  onMatchSnapshot: (roomCode: string, snapshot: MatchSnapshot) => void;
  onTeacherChanged: (roomCode: string, payload: TeacherStateChangedPayload) => void;
  onThrowLaunched: (roomCode: string, payload: ThrowLaunchedPayload) => void;
  onThrowImpact: (roomCode: string, payload: ThrowImpactPayload) => void;
  onPlayerCaught: (roomCode: string, payload: PlayerCaughtPayload) => void;
  onRoundEnded: (roomCode: string, payload: RoundSummaryPayload) => void;
  onMatchEnded: (roomCode: string, payload: MatchSummaryPayload) => void;
}

export interface SocketBinding {
  readonly roomCode: string;
  readonly playerId: string;
}

export class RoomManager {
  private readonly rooms = new Map<string, ClassroomRoomState>();
  private readonly socketBindings = new Map<string, SocketBinding>();
  private readonly emptySinceMs = new Map<string, number>();
  private readonly tickTimer: ReturnType<typeof setInterval>;
  private tickCount = 0;

  constructor(
    private readonly broadcaster: RoomBroadcastEvents,
    private botController: BotController = NOOP_BOT_CONTROLLER,
    private readonly nowFn: () => number = Date.now,
  ) {
    this.tickTimer = setInterval(() => this.tick(), TICK_INTERVAL_MS);
  }

  setBotController(controller: BotController): void {
    this.botController = controller;
  }

  getStats(): { activeRooms: number; connectedPlayers: number } {
    let connectedPlayers = 0;
    for (const room of this.rooms.values()) {
      connectedPlayers += room.players.filter((p) => !p.isBot && p.connected).length;
    }
    return { activeRooms: this.rooms.size, connectedPlayers };
  }

  getBinding(socketId: string): SocketBinding | undefined {
    return this.socketBindings.get(socketId);
  }

  getRoom(roomCode: string): ClassroomRoomState | undefined {
    return this.rooms.get(roomCode);
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      let code = '';
      const bytes = randomBytes(5);
      for (let i = 0; i < 5; i++) {
        code += ROOM_CODE_CHARS[(bytes[i] ?? 0) % ROOM_CODE_CHARS.length] ?? 'K';
      }
      if (!this.rooms.has(code)) return code;
    }
    return `K${Date.now().toString(36).toUpperCase().slice(-4)}`;
  }

  createRoom(
    socketId: string,
    playerName: string,
    settings?: Partial<RoomSettings>,
    onJoinedRoom?: (roomCode: string) => void,
  ): { roomCode: string; playerId: string; sessionToken: string; serverNowMs: number } {
    const nowMs = this.nowFn();
    const roomCode = this.generateRoomCode();
    const sessionToken = randomBytes(16).toString('hex');
    const room = createRoomState(roomCode, socketId, playerName, sessionToken, nowMs, settings);
    this.botController.syncBotsForRoom(room, nowMs);
    this.rooms.set(roomCode, room);
    this.socketBindings.set(socketId, { roomCode, playerId: socketId });
    onJoinedRoom?.(roomCode);
    this.broadcaster.onRoomState(roomCode, toRoomSnapshot(room, nowMs));
    return { roomCode, playerId: socketId, sessionToken, serverNowMs: nowMs };
  }

  joinRoom(
    socketId: string,
    roomCode: string,
    playerName: string,
    sessionToken?: string,
    onJoinedRoom?: (roomCode: string) => void,
  ):
    | { ok: true; roomCode: string; playerId: string; sessionToken: string; serverNowMs: number }
    | { ok: false; error: 'ROOM_NOT_FOUND' | 'ROOM_FULL' | 'MATCH_ALREADY_STARTED' } {
    const nowMs = this.nowFn();
    const room = this.rooms.get(roomCode);
    if (!room) return { ok: false, error: 'ROOM_NOT_FOUND' };

    if (sessionToken) {
      const restored = reconnectPlayerByToken(room, sessionToken, socketId, nowMs);
      if (restored) {
        this.emptySinceMs.delete(roomCode);
        this.socketBindings.set(socketId, { roomCode, playerId: socketId });
        onJoinedRoom?.(roomCode);
        this.broadcaster.onRoomState(roomCode, toRoomSnapshot(room, nowMs));
        const matchSnap = toMatchSnapshot(room, nowMs);
        if (matchSnap) this.broadcaster.onMatchSnapshot(roomCode, matchSnap);
        return { ok: true, roomCode, playerId: socketId, sessionToken: restored.sessionToken, serverNowMs: nowMs };
      }
    }

    if (room.phase === 'WAITING' && room.players.length >= MAX_PLAYERS) {
      const lastBot = [...room.players].reverse().find((p) => p.isBot);
      if (lastBot) removePlayerFromRoom(room, lastBot.id, nowMs);
    }

    const newToken = randomBytes(16).toString('hex');
    const res = addPlayerToRoom(room, socketId, playerName, newToken, false, nowMs);
    if (!res.ok) {
      return { ok: false, error: (res.error as 'ROOM_FULL' | 'MATCH_ALREADY_STARTED') ?? 'ROOM_FULL' };
    }

    this.emptySinceMs.delete(roomCode);
    this.botController.syncBotsForRoom(room, nowMs);
    this.socketBindings.set(socketId, { roomCode, playerId: socketId });
    onJoinedRoom?.(roomCode);
    this.broadcaster.onRoomState(roomCode, toRoomSnapshot(room, nowMs));
    return { ok: true, roomCode, playerId: socketId, sessionToken: newToken, serverNowMs: nowMs };
  }

  leaveOrDisconnect(socketId: string, immediateRemove: boolean): void {
    const binding = this.socketBindings.get(socketId);
    if (!binding) return;
    this.socketBindings.delete(socketId);
    const room = this.rooms.get(binding.roomCode);
    if (!room) return;
    const nowMs = this.nowFn();

    if (immediateRemove) {
      removePlayerFromRoom(room, binding.playerId, nowMs);
      this.botController.syncBotsForRoom(room, nowMs);
    } else {
      markPlayerDisconnected(room, binding.playerId, nowMs);
    }

    const connectedHumans = room.players.filter((p) => !p.isBot && p.connected).length;
    if (connectedHumans === 0 && !this.emptySinceMs.has(room.roomCode)) {
      this.emptySinceMs.set(room.roomCode, nowMs);
    }
    this.broadcaster.onRoomState(room.roomCode, toRoomSnapshot(room, nowMs));
  }

  handleAction(
    socketId: string,
    fn: (room: ClassroomRoomState, playerId: string, nowMs: number) => EngineActionResult,
    broadcastRoom = false,
  ): EngineActionResult {
    const binding = this.socketBindings.get(socketId);
    if (!binding) return { ok: false, error: 'INVALID_STATE' };
    const room = this.rooms.get(binding.roomCode);
    if (!room) return { ok: false, error: 'ROOM_NOT_FOUND' };

    const nowMs = this.nowFn();
    const res = fn(room, binding.playerId, nowMs);
    if (res.ok && broadcastRoom) {
      this.botController.syncBotsForRoom(room, nowMs);
      this.broadcaster.onRoomState(room.roomCode, toRoomSnapshot(room, nowMs));
      const matchSnap = toMatchSnapshot(room, nowMs);
      if (matchSnap) this.broadcaster.onMatchSnapshot(room.roomCode, matchSnap);
    }
    return res;
  }

  updateSettings(socketId: string, settings: RoomSettings): EngineActionResult {
    return this.handleAction(
      socketId,
      (room, playerId, nowMs) => updateRoomSettings(room, playerId, settings, nowMs),
      true,
    );
  }

  startMatch(socketId: string): EngineActionResult {
    return this.handleAction(
      socketId,
      (room, playerId, nowMs) => startMatch(room, playerId, nowMs),
      true,
    );
  }

  startCharge(socketId: string): EngineActionResult {
    return this.handleAction(socketId, (room, playerId, nowMs) => startCharge(room, playerId, nowMs));
  }

  cancelCharge(socketId: string): EngineActionResult {
    return this.handleAction(socketId, (room, playerId, nowMs) => cancelCharge(room, playerId, nowMs));
  }

  nextRound(socketId: string): EngineActionResult {
    return this.handleAction(
      socketId,
      (room, playerId, nowMs) => advanceRoundNow(room, playerId, nowMs),
      true,
    );
  }

  playAgain(socketId: string): EngineActionResult {
    return this.handleAction(
      socketId,
      (room, playerId, nowMs) => playAgain(room, playerId, nowMs),
      true,
    );
  }

  tick(): void {
    const nowMs = this.nowFn();
    this.tickCount += 1;
    const shouldBroadcastSnapshot = this.tickCount % 2 === 0; // 10 Hz

    for (const [code, room] of this.rooms.entries()) {
      const emptyAt = this.emptySinceMs.get(code);
      const isEmptyTooLong = emptyAt !== undefined && nowMs - emptyAt >= EMPTY_ROOM_GC_MS;
      const isIdleTooLong = room.phase !== 'IN_MATCH' && nowMs - room.lastActivityMs >= IDLE_ROOM_GC_MS;
      if (isEmptyTooLong || isIdleTooLong) {
        this.rooms.delete(code);
        this.emptySinceMs.delete(code);
        continue;
      }

      if (room.phase === 'IN_MATCH') {
        this.botController.stepBots(room, nowMs);
      }

      const ev = stepRoom(room, nowMs);
      if (ev.roomChanged) {
        this.botController.syncBotsForRoom(room, nowMs);
        this.broadcaster.onRoomState(code, toRoomSnapshot(room, nowMs));
      }
      if (ev.teacherChanged) this.broadcaster.onTeacherChanged(code, ev.teacherChanged);
      for (const l of ev.launches) this.broadcaster.onThrowLaunched(code, l);
      for (const i of ev.impacts) this.broadcaster.onThrowImpact(code, i);
      if (ev.caught) this.broadcaster.onPlayerCaught(code, ev.caught);
      if (ev.roundEnded) this.broadcaster.onRoundEnded(code, ev.roundEnded);
      if (ev.matchEnded) this.broadcaster.onMatchEnded(code, ev.matchEnded);

      if (shouldBroadcastSnapshot && room.phase === 'IN_MATCH') {
        const snap = toMatchSnapshot(room, nowMs);
        if (snap) this.broadcaster.onMatchSnapshot(code, snap);
      }
    }
  }

  dispose(): void {
    clearInterval(this.tickTimer);
    this.rooms.clear();
    this.socketBindings.clear();
    this.emptySinceMs.clear();
  }
}
