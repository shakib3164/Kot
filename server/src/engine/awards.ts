import {
  computeBackbencherSeats,
  type ActiveProjectile,
  type MatchAward,
  type MatchSnapshot,
  type MatchSummaryPayload,
  type PlayerPublicState,
  type PodiumEntry,
  type RoomPhase,
  type RoomSettings,
  type RoomSnapshot,
  type RoundCaughtRecord,
  type RoundSummaryPayload,
  type RoundThrowRecord,
  type StandingEntry,
} from '@kot/shared';
import type { InternalTeacherState } from './teacherMachine.js';
import type { MutableInternalPlayer } from './throwResolver.js';

export interface SummaryRoomInput {
  roomCode: string;
  phase: RoomPhase;
  hostId: string;
  settings: RoomSettings;
  players: readonly MutableInternalPlayer[];
  roundNumber: number;
  teacher: InternalTeacherState | null;
  projectiles: readonly ActiveProjectile[];
  roundThrows: readonly RoundThrowRecord[];
  roundCatches: readonly RoundCaughtRecord[];
  roundPointsDelta: Readonly<Record<string, number>>;
}

export function buildStandings(players: readonly MutableInternalPlayer[]): StandingEntry[] {
  return [...players]
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      if (a.reachedTargetAtMs !== null && b.reachedTargetAtMs !== null) {
        return a.reachedTargetAtMs - b.reachedTargetAtMs;
      }
      if (b.throwsLanded !== a.throwsLanded) {
        return b.throwsLanded - a.throwsLanded;
      }
      return a.joinedOrder - b.joinedOrder;
    })
    .map((p) => ({
      playerId: p.id,
      playerName: p.name,
      isBot: p.isBot,
      score: p.score,
      throwsLanded: p.throwsLanded,
      rareHits: p.rareHits,
      caughtCount: p.caughtCount,
    }));
}

export function computePodium(standings: readonly StandingEntry[]): PodiumEntry[] {
  return standings.slice(0, 3).map((entry, idx) => ({
    rank: (idx + 1) as 1 | 2 | 3,
    playerId: entry.playerId,
    playerName: entry.playerName,
    isBot: entry.isBot,
    score: entry.score,
    throwsLanded: entry.throwsLanded,
  }));
}

export function computeAwards(
  standings: readonly StandingEntry[],
  rareItemsEnabled: boolean,
): MatchAward[] {
  const awards: MatchAward[] = [];
  const top = standings[0];
  if (top) {
    awards.push({
      key: 'award.topBackbencher',
      playerId: top.playerId,
      playerName: top.playerName,
      value: top.score,
    });
  }

  const mostScolded = [...standings]
    .filter((p) => p.caughtCount >= 1)
    .sort((a, b) => b.caughtCount - a.caughtCount)[0];

  if (mostScolded) {
    awards.push({
      key: 'award.mostScolded',
      playerId: mostScolded.playerId,
      playerName: mostScolded.playerName,
      value: mostScolded.caughtCount,
    });
  }

  if (rareItemsEnabled) {
    const heavy = [...standings]
      .filter((p) => p.rareHits >= 1)
      .sort((a, b) => b.rareHits - a.rareHits)[0];
    if (heavy) {
      awards.push({
        key: 'award.heavyArtillery',
        playerId: heavy.playerId,
        playerName: heavy.playerName,
        value: heavy.rareHits,
      });
      return awards;
    }
  }

  const sharpshooter = [...standings]
    .filter((p) => p.throwsLanded >= 1 && p.caughtCount === 0)
    .sort((a, b) => b.throwsLanded - a.throwsLanded)[0];

  if (sharpshooter) {
    awards.push({
      key: 'award.sharpshooter',
      playerId: sharpshooter.playerId,
      playerName: sharpshooter.playerName,
      value: sharpshooter.throwsLanded,
    });
  }

  return awards;
}

export function buildRoundSummary(room: SummaryRoomInput, nowMs: number): RoundSummaryPayload {
  return {
    roundNumber: room.roundNumber,
    throwsLanded: [...room.roundThrows],
    caughtPlayers: [...room.roundCatches],
    pointsDeltaByPlayer: { ...room.roundPointsDelta },
    standings: buildStandings(room.players),
    rageActive: room.teacher?.rageActive ?? false,
    autoAdvanceAtMs: room.teacher?.stateEndsAtMs ?? nowMs,
    serverNowMs: nowMs,
  };
}

export function buildMatchSummary(room: SummaryRoomInput, nowMs: number): MatchSummaryPayload {
  const standings = buildStandings(room.players);
  const winner = standings[0];
  return {
    winnerId: winner?.playerId ?? room.hostId,
    winnerName: winner?.playerName ?? 'Winner',
    targetScore: room.settings.targetScore,
    roundCount: room.roundNumber,
    podium: computePodium(standings),
    awards: computeAwards(standings, room.settings.rareItemsEnabled),
    standings,
    serverNowMs: nowMs,
  };
}

function toPublicPlayer(p: MutableInternalPlayer): PlayerPublicState {
  return {
    id: p.id,
    name: p.name,
    isHost: p.isHost,
    isBot: p.isBot,
    connected: p.connected,
    seatIndex: p.seatIndex,
    row: p.row,
    xNorm: p.xNorm,
    score: p.score,
    poseState: p.poseState,
    nextItemId: p.nextItemId,
    chargeStartedAtMs: p.chargeStartedAtMs,
    requiredChargeMs: p.requiredChargeMs,
    followThroughEndsAtMs: p.followThroughEndsAtMs,
    throwsLanded: p.throwsLanded,
    rareHits: p.rareHits,
    caughtCount: p.caughtCount,
  };
}

export function toRoomSnapshot(room: SummaryRoomInput, nowMs: number): RoomSnapshot {
  return {
    roomCode: room.roomCode,
    phase: room.phase,
    hostId: room.hostId,
    settings: { ...room.settings },
    seats: computeBackbencherSeats(room.players.map((p) => p.id)),
    players: room.players.map(toPublicPlayer),
    serverNowMs: nowMs,
  };
}

export function toMatchSnapshot(room: SummaryRoomInput, nowMs: number): MatchSnapshot | null {
  if (!room.teacher) {
    return null;
  }
  return {
    roomCode: room.roomCode,
    roundNumber: room.roundNumber,
    targetScore: room.settings.targetScore,
    teacher: {
      state: room.teacher.state,
      stateStartedAtMs: room.teacher.stateStartedAtMs,
      stateEndsAtMs: room.teacher.state === 'WRITING' ? null : room.teacher.stateEndsAtMs,
      rageActive: room.teacher.rageActive,
      bubbleKey: room.teacher.bubbleKey,
    },
    players: room.players.map(toPublicPlayer),
    projectiles: [...room.projectiles],
    rageActive: room.teacher.rageActive,
    serverNowMs: nowMs,
  };
}
