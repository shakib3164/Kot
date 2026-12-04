import {
  CATCH_PENALTY_POINTS, DEFAULT_ROOM_SETTINGS, MAX_PLAYERS, MIN_PLAYERS, RECONNECT_GRACE_MS,
  computeBackbencherSeats, getItemSpec, pickRandomItemId,
  type ActiveProjectile, type ErrorCode, type MatchSummaryPayload, type PlayerCaughtPayload,
  type RoomPhase, type RoomSettings, type RoundCaughtRecord, type RoundSummaryPayload,
  type RoundThrowRecord, type TeacherStateChangedPayload, type ThrowImpactPayload,
  type ThrowLaunchedPayload,
} from '@kot/shared';
import { buildMatchSummary, buildRoundSummary } from './awards';
import type { RngFn } from './rng';
import { advanceTeacherState, createWritingState, type InternalTeacherState } from './teacherMachine';
import { resolvePlayerChargesAndProjectiles, type MutableInternalPlayer } from './throwResolver';

export interface ClassroomRoomState {
  roomCode: string;
  phase: RoomPhase;
  hostId: string;
  settings: RoomSettings;
  players: MutableInternalPlayer[];
  roundNumber: number;
  teacher: InternalTeacherState | null;
  projectiles: ActiveProjectile[];
  roundThrows: RoundThrowRecord[];
  roundCatches: RoundCaughtRecord[];
  roundPointsDelta: Record<string, number>;
  nextJoinOrder: number;
  nextProjSeq: number;
  lastActivityMs: number;
}

export interface EngineActionResult {
  ok: boolean;
  error?: ErrorCode;
}

export interface EngineStepEvents {
  roomChanged: boolean;
  teacherChanged: TeacherStateChangedPayload | null;
  launches: ThrowLaunchedPayload[];
  impacts: ThrowImpactPayload[];
  caught: PlayerCaughtPayload | null;
  roundEnded: RoundSummaryPayload | null;
  matchEnded: MatchSummaryPayload | null;
}

function makePlayer(
  id: string, name: string, sessionToken: string,
  isHost: boolean, isBot: boolean, joinedOrder: number, rareOn: boolean, rng: RngFn,
): MutableInternalPlayer {
  const nextItemId = pickRandomItemId(rareOn, rng);
  return {
    id, name, isHost, isBot, connected: true, seatIndex: 0, row: 3, xNorm: 0.5,
    score: 0, poseState: 'IDLE', nextItemId, chargeStartedAtMs: null,
    requiredChargeMs: getItemSpec(nextItemId).chargeMs, followThroughEndsAtMs: null,
    throwsLanded: 0, rareHits: 0, caughtCount: 0, sessionToken,
    disconnectedAtMs: null, joinedOrder, reachedTargetAtMs: null,
  };
}

export function reassignSeats(room: ClassroomRoomState): void {
  room.players.sort((a, b) => a.joinedOrder - b.joinedOrder);
  const seatMap = new Map(computeBackbencherSeats(room.players.map((p) => p.id)).map((s) => [s.playerId, s]));
  for (const p of room.players) {
    const s = seatMap.get(p.id);
    if (s) { p.seatIndex = s.seatIndex; p.row = s.row; p.xNorm = s.xNorm; }
  }
}

export function createRoomState(
  roomCode: string, hostId: string, hostName: string, sessionToken: string,
  nowMs: number, settingsOverride?: Partial<RoomSettings>, rng: RngFn = Math.random,
): ClassroomRoomState {
  const settings: RoomSettings = { ...DEFAULT_ROOM_SETTINGS, ...settingsOverride };
  const room: ClassroomRoomState = {
    roomCode, phase: 'WAITING', hostId, settings,
    players: [makePlayer(hostId, hostName, sessionToken, true, false, 0, settings.rareItemsEnabled, rng)],
    roundNumber: 0, teacher: null, projectiles: [], roundThrows: [], roundCatches: [],
    roundPointsDelta: {}, nextJoinOrder: 1, nextProjSeq: 1, lastActivityMs: nowMs,
  };
  reassignSeats(room);
  return room;
}

export function addPlayerToRoom(
  room: ClassroomRoomState, playerId: string, name: string, sessionToken: string,
  isBot: boolean, nowMs: number, rng: RngFn = Math.random,
): EngineActionResult {
  if (room.phase !== 'WAITING') return { ok: false, error: 'MATCH_ALREADY_STARTED' };
  if (room.players.length >= MAX_PLAYERS) return { ok: false, error: 'ROOM_FULL' };
  room.players.push(makePlayer(playerId, name, sessionToken, false, isBot, room.nextJoinOrder++, room.settings.rareItemsEnabled, rng));
  room.lastActivityMs = nowMs;
  reassignSeats(room);
  return { ok: true };
}

export function reconnectPlayerByToken(
  room: ClassroomRoomState, sessionToken: string, newId: string, nowMs: number,
): MutableInternalPlayer | null {
  const player = room.players.find((p) => !p.isBot && p.sessionToken === sessionToken);
  if (!player) return null;
  if (room.hostId === player.id) room.hostId = newId;
  player.id = newId;
  player.connected = true;
  player.disconnectedAtMs = null;
  room.lastActivityMs = nowMs;
  reassignSeats(room);
  return player;
}

export function markPlayerDisconnected(room: ClassroomRoomState, playerId: string, nowMs: number): boolean {
  const player = room.players.find((p) => p.id === playerId && !p.isBot);
  if (!player) return false;
  player.connected = false;
  player.disconnectedAtMs = nowMs;
  if (player.poseState === 'CHARGING') {
    player.poseState = 'IDLE';
    player.chargeStartedAtMs = null;
  }
  room.lastActivityMs = nowMs;
  return true;
}

function returnToWaitingLobby(room: ClassroomRoomState, nowMs: number): void {
  room.phase = 'WAITING';
  room.roundNumber = 0;
  room.teacher = null;
  room.projectiles = [];
  room.roundThrows = [];
  room.roundCatches = [];
  room.roundPointsDelta = {};
  room.lastActivityMs = nowMs;
  for (const p of room.players) {
    p.score = 0; p.poseState = 'IDLE'; p.chargeStartedAtMs = null;
    p.followThroughEndsAtMs = null; p.throwsLanded = 0; p.rareHits = 0;
    p.caughtCount = 0; p.reachedTargetAtMs = null;
  }
}

export function removePlayerFromRoom(room: ClassroomRoomState, playerId: string, nowMs: number): boolean {
  const idx = room.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return false;
  room.players.splice(idx, 1);
  room.lastActivityMs = nowMs;
  if (room.hostId === playerId) {
    const nextHost = room.players.find((p) => !p.isBot && p.connected) ?? room.players.find((p) => !p.isBot);
    if (nextHost) { nextHost.isHost = true; room.hostId = nextHost.id; }
  }
  reassignSeats(room);
  const humanCount = room.players.filter((p) => !p.isBot).length;
  if (room.phase === 'IN_MATCH' && (room.players.length < MIN_PLAYERS || humanCount === 0)) {
    returnToWaitingLobby(room, nowMs);
  }
  return true;
}

export function updateRoomSettings(
  room: ClassroomRoomState, callerId: string, settings: RoomSettings, nowMs: number, rng: RngFn = Math.random,
): EngineActionResult {
  if (callerId !== room.hostId) return { ok: false, error: 'NOT_HOST' };
  if (room.phase !== 'WAITING') return { ok: false, error: 'INVALID_STATE' };
  room.settings = { ...settings };
  room.lastActivityMs = nowMs;
  for (const p of room.players) {
    const nextItem = pickRandomItemId(settings.rareItemsEnabled, rng);
    p.nextItemId = nextItem;
    p.requiredChargeMs = getItemSpec(nextItem).chargeMs;
  }
  return { ok: true };
}

function beginNewRound(room: ClassroomRoomState, nowMs: number, rng: RngFn): void {
  room.roundNumber += 1;
  room.projectiles = [];
  room.roundThrows = [];
  room.roundCatches = [];
  room.roundPointsDelta = {};
  room.teacher = createWritingState(nowMs, room.settings.difficulty, room.teacher?.rageActive ?? false, rng);
  for (const p of room.players) {
    p.poseState = 'IDLE'; p.chargeStartedAtMs = null; p.followThroughEndsAtMs = null;
  }
}

export function startMatch(
  room: ClassroomRoomState, callerId: string, nowMs: number, rng: RngFn = Math.random,
): EngineActionResult {
  if (callerId !== room.hostId) return { ok: false, error: 'NOT_HOST' };
  if (room.phase !== 'WAITING') return { ok: false, error: 'INVALID_STATE' };
  if (room.players.length < MIN_PLAYERS) return { ok: false, error: 'NOT_ENOUGH_PLAYERS' };
  room.phase = 'IN_MATCH';
  room.roundNumber = 0;
  room.teacher = null;
  room.lastActivityMs = nowMs;
  for (const p of room.players) {
    p.score = 0; p.throwsLanded = 0; p.rareHits = 0; p.caughtCount = 0; p.reachedTargetAtMs = null;
  }
  beginNewRound(room, nowMs, rng);
  return { ok: true };
}

export function startCharge(room: ClassroomRoomState, playerId: string, nowMs: number): EngineActionResult {
  if (room.phase !== 'IN_MATCH' || !room.teacher || room.teacher.state === 'ROUND_END') {
    return { ok: false, error: 'INVALID_STATE' };
  }
  const p = room.players.find((x) => x.id === playerId);
  if (!p || p.poseState !== 'IDLE') return { ok: false, error: 'INVALID_STATE' };
  p.poseState = 'CHARGING';
  p.chargeStartedAtMs = nowMs;
  p.requiredChargeMs = getItemSpec(p.nextItemId).chargeMs;
  room.lastActivityMs = nowMs;
  return { ok: true };
}

export function cancelCharge(room: ClassroomRoomState, playerId: string, nowMs: number): EngineActionResult {
  if (room.phase !== 'IN_MATCH') return { ok: false, error: 'INVALID_STATE' };
  const p = room.players.find((x) => x.id === playerId);
  if (!p || p.poseState !== 'CHARGING') return { ok: false, error: 'INVALID_STATE' };
  p.poseState = 'IDLE';
  p.chargeStartedAtMs = null;
  room.lastActivityMs = nowMs;
  return { ok: true };
}

export function advanceRoundNow(
  room: ClassroomRoomState, callerId: string, nowMs: number, rng: RngFn = Math.random,
): EngineActionResult {
  if (callerId !== room.hostId) return { ok: false, error: 'NOT_HOST' };
  if (room.phase !== 'IN_MATCH' || room.teacher?.state !== 'ROUND_END') return { ok: false, error: 'INVALID_STATE' };
  beginNewRound(room, nowMs, rng);
  room.lastActivityMs = nowMs;
  return { ok: true };
}

export function playAgain(room: ClassroomRoomState, callerId: string, nowMs: number): EngineActionResult {
  if (callerId !== room.hostId) return { ok: false, error: 'NOT_HOST' };
  if (room.phase !== 'MATCH_END') return { ok: false, error: 'INVALID_STATE' };
  returnToWaitingLobby(room, nowMs);
  return { ok: true };
}

export function stepRoom(room: ClassroomRoomState, nowMs: number, rng: RngFn = Math.random): EngineStepEvents {
  const events: EngineStepEvents = {
    roomChanged: false, teacherChanged: null, launches: [], impacts: [],
    caught: null, roundEnded: null, matchEnded: null,
  };
  const expired = room.players
    .filter((p) => !p.isBot && !p.connected && p.disconnectedAtMs !== null && nowMs - p.disconnectedAtMs >= RECONNECT_GRACE_MS)
    .map((p) => p.id);
  for (const id of expired) { removePlayerFromRoom(room, id, nowMs); events.roomChanged = true; }
  if (room.phase !== 'IN_MATCH' || !room.teacher) return events;

  if (room.teacher.state === 'ROUND_END') {
    if (nowMs >= room.teacher.stateEndsAtMs) {
      beginNewRound(room, nowMs, rng);
      events.teacherChanged = {
        state: 'WRITING', prevState: 'ROUND_END', stateStartedAtMs: room.teacher.stateStartedAtMs,
        stateEndsAtMs: null, rageActive: room.teacher.rageActive, bubbleKey: null,
      };
    }
    return events;
  }

  const step = advanceTeacherState(room.teacher, nowMs, room.settings.difficulty, rng);
  room.teacher = step.next;
  const res = resolvePlayerChargesAndProjectiles(
    room.players, room.projectiles, room.teacher, nowMs,
    room.settings.rareItemsEnabled, room.settings.targetScore, () => `proj_${room.nextProjSeq++}`, rng,
  );
  room.projectiles = res.remainingProjectiles;
  events.launches.push(...res.launches);
  events.impacts.push(...res.impacts);
  for (const t of res.roundThrows) {
    room.roundThrows.push(t);
    room.roundPointsDelta[t.playerId] = (room.roundPointsDelta[t.playerId] ?? 0) + t.pointsAwarded;
  }
  for (const c of res.roundCatches) {
    room.roundCatches.push(c);
    room.roundPointsDelta[c.playerId] = (room.roundPointsDelta[c.playerId] ?? 0) - c.penaltyApplied;
  }
  if (res.caughtIds.length > 0) {
    const bubbleKey = rng() < 0.5 ? 'teacherBubbles.scold1' : 'teacherBubbles.scold2';
    room.teacher.state = 'SCOLDING';
    room.teacher.bubbleKey = bubbleKey;
    events.caught = {
      caughtPlayerIds: res.caughtIds, penaltyPoints: CATCH_PENALTY_POINTS,
      updatedScores: res.updatedScores, scoldBubbleKey: bubbleKey, serverNowMs: nowMs,
    };
  }
  if (step.changed || res.rageTriggered) {
    events.teacherChanged = {
      state: room.teacher.state, prevState: step.prevState,
      stateStartedAtMs: room.teacher.stateStartedAtMs,
      stateEndsAtMs: room.teacher.state === 'WRITING' ? null : room.teacher.stateEndsAtMs,
      rageActive: room.teacher.rageActive, bubbleKey: room.teacher.bubbleKey,
    };
  }
  if (res.winnerId !== null) {
    room.phase = 'MATCH_END';
    events.matchEnded = buildMatchSummary(room, nowMs);
    events.roomChanged = true;
    return events;
  }
  if (step.enteredRoundEnd) events.roundEnded = buildRoundSummary(room, nowMs);
  return events;
}
