import type {
  ClientToServerEvents,
  LanguageCode,
  RoomJoinAck,
  RoomSettings,
  ServerToClientEvents,
  SimpleAck,
} from '@kot/shared';
import { io, type Socket } from 'socket.io-client';
import { useGameStore } from '../../stores/gameStore';

type KotSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const SESSION_KEY = 'kot_session_token';
const ROOM_KEY = 'kot_room_code';
const CLOCK_PING_INTERVAL_MS = 10_000;

let socketInstance: KotSocket | null = null;
let pingTimer: ReturnType<typeof setInterval> | null = null;
const offsetSamples: number[] = [];

function median(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted[mid] ?? 0;
}

function saveSession(roomCode?: string, token?: string): void {
  try {
    if (typeof window !== 'undefined' && roomCode && token) {
      window.sessionStorage.setItem(ROOM_KEY, roomCode);
      window.sessionStorage.setItem(SESSION_KEY, token);
    }
  } catch {
    // Ignore storage errors
  }
}

function clearSession(): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(ROOM_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function sendClockPing(socket: KotSocket): void {
  const sentAt = Date.now();
  socket.emit('clock:ping', { clientSentMs: sentAt }, (res) => {
    const receivedAt = Date.now();
    const rtt = Math.max(0, receivedAt - sentAt);
    const offset = res.serverNowMs - (sentAt + rtt / 2);
    offsetSamples.push(offset);
    if (offsetSamples.length > 3) {
      offsetSamples.shift();
    }
    useGameStore.getState().setClockOffsetMs(median(offsetSamples));
  });
}

export function getSocket(): KotSocket {
  if (socketInstance) {
    return socketInstance;
  }

  const store = useGameStore.getState();
  store.setConnectionState(false, true);

  const socket: KotSocket = io({
    transports: ['polling', 'websocket'],
    autoConnect: true,
  });

  socket.on('connect', () => {
    const store = useGameStore.getState();
    store.setConnectionState(true, false);
    sendClockPing(socket);
    if (pingTimer) {
      clearInterval(pingTimer);
    }
    pingTimer = setInterval(() => sendClockPing(socket), CLOCK_PING_INTERVAL_MS);

    // If reconnecting while in a room, re-bind new socket.id via sessionToken or reset if room expired
    if (store.room && store.sessionToken) {
      const savedName = store.room.players.find((p) => p.id === store.playerId)?.name ?? 'Student';
      socket.emit(
        'room:join',
        {
          roomCode: store.room.roomCode,
          playerName: savedName,
          lang: 'en',
          sessionToken: store.sessionToken,
        },
        (ack) => {
          if (ack.ok && ack.playerId && ack.sessionToken) {
            useGameStore.getState().setIdentity(ack.playerId, ack.sessionToken);
            saveSession(ack.roomCode, ack.sessionToken);
          } else {
            clearSession();
            useGameStore.getState().resetRoomState();
          }
        },
      );
    }
  });

  socket.on('disconnect', () => {
    useGameStore.getState().setConnectionState(false, true);
    if (pingTimer) {
      clearInterval(pingTimer);
      pingTimer = null;
    }
  });

  socket.on('room:state', (payload) => useGameStore.getState().setRoom(payload));
  socket.on('match:snapshot', (payload) => useGameStore.getState().setMatch(payload));
  socket.on('teacher:stateChanged', (payload) => useGameStore.getState().setTeacherChange(payload));
  socket.on('throw:launched', (payload) => useGameStore.getState().setLastLaunch(payload));
  socket.on('throw:impact', (payload) => useGameStore.getState().setLastImpact(payload));
  socket.on('player:caught', (payload) => useGameStore.getState().setLastCatch(payload));
  socket.on('round:ended', (payload) => useGameStore.getState().setRoundSummary(payload));
  socket.on('match:ended', (payload) => useGameStore.getState().setMatchSummary(payload));
  socket.on('room:error', (payload) => useGameStore.getState().setErrorKey(payload.messageKey));

  socketInstance = socket;
  return socket;
}

export function createRoom(
  playerName: string,
  lang: LanguageCode,
  settings?: Partial<RoomSettings>,
): Promise<RoomJoinAck> {
  return new Promise((resolve) => {
    getSocket().emit('room:create', { playerName, lang, settings }, (ack) => {
      if (ack.ok && ack.playerId && ack.sessionToken) {
        useGameStore.getState().setIdentity(ack.playerId, ack.sessionToken);
        useGameStore.getState().setErrorKey(null);
        saveSession(ack.roomCode, ack.sessionToken);
      } else if (ack.error) {
        useGameStore.getState().setErrorKey(`errors.${ack.error}`);
      }
      resolve(ack);
    });
  });
}

export function joinRoom(
  roomCode: string,
  playerName: string,
  lang: LanguageCode,
  sessionToken?: string,
): Promise<RoomJoinAck> {
  return new Promise((resolve) => {
    getSocket().emit('room:join', { roomCode, playerName, lang, sessionToken }, (ack) => {
      if (ack.ok && ack.playerId && ack.sessionToken) {
        useGameStore.getState().setIdentity(ack.playerId, ack.sessionToken);
        useGameStore.getState().setErrorKey(null);
        saveSession(ack.roomCode, ack.sessionToken);
      } else if (ack.error) {
        useGameStore.getState().setErrorKey(`errors.${ack.error}`);
      }
      resolve(ack);
    });
  });
}

export function leaveRoom(): void {
  getSocket().emit('room:leave', {});
  clearSession();
  useGameStore.getState().resetRoomState();
}

export function updateRoomSettings(settings: RoomSettings): void {
  getSocket().emit('room:updateSettings', settings);
}

export function startMatch(): Promise<SimpleAck> {
  return new Promise((resolve) => {
    getSocket().emit('room:startMatch', {}, (ack) => {
      if (!ack.ok && ack.error) {
        useGameStore.getState().setErrorKey(`errors.${ack.error}`);
      }
      resolve(ack);
    });
  });
}

export function emitChargeStart(): void {
  getSocket().emit('throw:chargeStart', {
    clientSentMs: useGameStore.getState().getEstimatedServerNowMs(),
  });
}

export function emitChargeCancel(): void {
  getSocket().emit('throw:chargeCancel', {
    clientSentMs: useGameStore.getState().getEstimatedServerNowMs(),
  });
}

export function emitNextRound(): void {
  getSocket().emit('round:next', {});
}

export function emitPlayAgain(): void {
  getSocket().emit('match:playAgain', {});
}
