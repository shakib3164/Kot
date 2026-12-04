import {
  CATCH_PENALTY_POINTS,
  FLIGHT_DURATION_BY_ROW_MS,
  FOLLOW_THROUGH_MS,
  RAGE_THRESHOLD_RATIO,
  WATCHING_GRACE_MS,
  computeBackbencherSeats,
  getItemSpec,
  pickRandomItemId,
  type ActiveProjectile,
  type PlayerPublicState,
  type RoundCaughtRecord,
  type RoundThrowRecord,
  type TargetScore,
  type ThrowImpactPayload,
  type ThrowLaunchedPayload,
} from '@kot/shared';
import type { RngFn } from './rng.js';
import type { InternalTeacherState } from './teacherMachine.js';

export interface InternalPlayer extends PlayerPublicState {
  sessionToken: string;
  disconnectedAtMs: number | null;
  joinedOrder: number;
  reachedTargetAtMs: number | null;
  chargingItemId: PlayerPublicState['nextItemId'] | null;
  nextIdSeq?: number;
}

export interface MutableInternalPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isBot: boolean;
  connected: boolean;
  seatIndex: number;
  row: 1 | 2 | 3;
  xNorm: number;
  score: number;
  poseState: PlayerPublicState['poseState'];
  nextItemId: PlayerPublicState['nextItemId'];
  chargeStartedAtMs: number | null;
  requiredChargeMs: number;
  followThroughEndsAtMs: number | null;
  throwsLanded: number;
  rareHits: number;
  caughtCount: number;
  sessionToken: string;
  disconnectedAtMs: number | null;
  joinedOrder: number;
  reachedTargetAtMs: number | null;
}

export function makePlayer(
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

export function reassignPlayerSeats(players: MutableInternalPlayer[]): void {
  players.sort((a, b) => a.joinedOrder - b.joinedOrder);
  const seatMap = new Map(computeBackbencherSeats(players.map((p) => p.id)).map((s) => [s.playerId, s]));
  for (const p of players) {
    const s = seatMap.get(p.id);
    if (s) { p.seatIndex = s.seatIndex; p.row = s.row; p.xNorm = s.xNorm; }
  }
}

export interface StepResolution {
  launches: ThrowLaunchedPayload[];
  impacts: ThrowImpactPayload[];
  roundThrows: RoundThrowRecord[];
  roundCatches: RoundCaughtRecord[];
  caughtIds: string[];
  updatedScores: Record<string, number>;
  rageTriggered: boolean;
  winnerId: string | null;
  remainingProjectiles: ActiveProjectile[];
}

export function resolvePlayerChargesAndProjectiles(
  players: MutableInternalPlayer[],
  projectiles: ActiveProjectile[],
  teacher: InternalTeacherState,
  nowMs: number,
  rareItemsEnabled: boolean,
  targetScore: TargetScore,
  nextProjectileId: () => string,
  rng: RngFn,
): StepResolution {
  const launches: ThrowLaunchedPayload[] = [];
  const impacts: ThrowImpactPayload[] = [];
  const roundThrows: RoundThrowRecord[] = [];
  const roundCatches: RoundCaughtRecord[] = [];
  const caughtIds: string[] = [];
  const updatedScores: Record<string, number> = {};
  const spawnedProjectiles: ActiveProjectile[] = [...projectiles];
  const voidedThrowers = new Set<string>();
  let rageTriggered = false;
  let winnerId: string | null = null;

  // 1. Complete 100% charges into THROWING follow-through + airborne projectiles
  for (const player of players) {
    if (player.poseState === 'CHARGING' && player.chargeStartedAtMs !== null) {
      if (nowMs - player.chargeStartedAtMs >= player.requiredChargeMs) {
        const spec = getItemSpec(player.nextItemId);
        const flightMs = FLIGHT_DURATION_BY_ROW_MS[player.row];
        const projectile: ActiveProjectile = {
          projectileId: nextProjectileId(),
          throwerId: player.id,
          seatIndex: player.seatIndex,
          row: player.row,
          xNorm: player.xNorm,
          itemId: player.nextItemId,
          tier: spec.tier,
          launchedAtMs: nowMs,
          impactAtMs: nowMs + flightMs,
        };
        spawnedProjectiles.push(projectile);
        launches.push(projectile);
        player.poseState = 'THROWING';
        player.chargeStartedAtMs = null;
        player.followThroughEndsAtMs = nowMs + FOLLOW_THROUGH_MS;
      }
    }

    // 2. Complete THROWING follow-through -> IDLE with fresh nextItemId
    if (
      player.poseState === 'THROWING' &&
      player.followThroughEndsAtMs !== null &&
      nowMs >= player.followThroughEndsAtMs
    ) {
      player.poseState = 'IDLE';
      player.followThroughEndsAtMs = null;
      const nextId = pickRandomItemId(rareItemsEnabled, rng);
      player.nextItemId = nextId;
      player.requiredChargeMs = getItemSpec(nextId).chargeMs;
    }
  }

  // 3. Evaluate WATCHING / SCOLDING catch condition post-150ms grace
  const isWatching = teacher.state === 'WATCHING' || teacher.state === 'SCOLDING';
  const postGrace = nowMs >= teacher.stateStartedAtMs + WATCHING_GRACE_MS;

  if (isWatching && postGrace) {
    for (const player of players) {
      const inFollowThrough =
        player.poseState === 'THROWING' &&
        player.followThroughEndsAtMs !== null &&
        nowMs < player.followThroughEndsAtMs;

      if (player.poseState === 'CHARGING' || inFollowThrough) {
        if (inFollowThrough) {
          voidedThrowers.add(player.id);
        }
        const prevScore = player.score;
        player.score = Math.max(0, prevScore - CATCH_PENALTY_POINTS);
        const penaltyApplied = prevScore - player.score;
        player.poseState = 'CAUGHT';
        player.chargeStartedAtMs = null;
        player.followThroughEndsAtMs = null;
        player.caughtCount += 1;

        caughtIds.push(player.id);
        updatedScores[player.id] = player.score;
        roundCatches.push({
          playerId: player.id,
          playerName: player.name,
          penaltyApplied,
          newScore: player.score,
        });
      }
    }
  }

  // 4. Filter voided projectiles & resolve impacts
  const remainingProjectiles: ActiveProjectile[] = [];
  const rageThreshold = Math.ceil(targetScore * RAGE_THRESHOLD_RATIO);
  const playerById = new Map(players.map((p) => [p.id, p]));

  for (const proj of spawnedProjectiles) {
    if (voidedThrowers.has(proj.throwerId) && proj.launchedAtMs >= nowMs - FOLLOW_THROUGH_MS) {
      continue;
    }
    if (nowMs >= proj.impactAtMs) {
      const thrower = playerById.get(proj.throwerId);
      if (thrower) {
        const spec = getItemSpec(proj.itemId);
        thrower.score += spec.points;
        thrower.throwsLanded += 1;
        if (spec.tier === 'rare') {
          thrower.rareHits += 1;
        }
        const justTriggeredRage = !teacher.rageActive && thrower.score >= rageThreshold;
        if (justTriggeredRage) {
          teacher.rageActive = true;
          rageTriggered = true;
        }
        if (thrower.score >= targetScore && thrower.reachedTargetAtMs === null) {
          thrower.reachedTargetAtMs = nowMs;
        }
        impacts.push({
          projectileId: proj.projectileId,
          throwerId: thrower.id,
          itemId: proj.itemId,
          pointsAwarded: spec.points,
          newScore: thrower.score,
          rageJustTriggered: justTriggeredRage,
          serverNowMs: nowMs,
        });
        roundThrows.push({
          playerId: thrower.id,
          playerName: thrower.name,
          itemId: proj.itemId,
          tier: spec.tier,
          pointsAwarded: spec.points,
        });
        if (thrower.score >= targetScore && winnerId === null) {
          winnerId = thrower.id;
        }
      }
      continue;
    }
    remainingProjectiles.push(proj);
  }

  return {
    launches,
    impacts,
    roundThrows,
    roundCatches,
    caughtIds,
    updatedScores,
    rageTriggered,
    winnerId,
    remainingProjectiles,
  };
}
