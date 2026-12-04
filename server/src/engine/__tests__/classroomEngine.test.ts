import {
  COMMON_CHARGE_MS,
  RARE_CHARGE_MS,
  RECONNECT_GRACE_MS,
  ROUND_END_AUTO_MS,
} from '@kot/shared';
import { describe, expect, it } from 'vitest';
import {
  addPlayerToRoom,
  advanceRoundNow,
  cancelCharge,
  createRoomState,
  createSeededRng,
  markPlayerDisconnected,
  playAgain,
  reconnectPlayerByToken,
  startCharge,
  startMatch,
  stepRoom,
  toRoomSnapshot,
} from '../index';

describe('classroomEngine core loop & roster', () => {
  it('assigns backbencher seats Row 3 -> Row 2 -> Row 1 for up to 8 players', () => {
    const rng = createSeededRng(42);
    const room = createRoomState('KOT42', 'p1', 'Host', 'tok1', 1000, undefined, rng);
    for (let i = 2; i <= 8; i++) {
      expect(addPlayerToRoom(room, `p${i}`, `P${i}`, `tok${i}`, false, 1000, rng).ok).toBe(true);
    }
    const snap = toRoomSnapshot(room, 1000);
    expect(snap.players.slice(0, 3).map((p) => p.row)).toEqual([3, 3, 3]);
    expect(snap.players.slice(3, 6).map((p) => p.row)).toEqual([2, 2, 2]);
    expect(snap.players.slice(6, 8).map((p) => p.row)).toEqual([1, 1]);
  });

  it('completes Common (1.8s, +1) and Rare (2.2s, +2) charges and preserves nextItemId on cancel', () => {
    const rng = createSeededRng(7);
    const room = createRoomState('KOT11', 'p1', 'Host', 'tok1', 0, { targetScore: 5 }, rng);
    addPlayerToRoom(room, 'p2', 'Rafi', 'tok2', false, 0, rng);
    startMatch(room, 'p1', 1000, rng);

    const p1 = room.players[0]!;
    const p2 = room.players[1]!;
    p1.nextItemId = 'pen';
    p2.nextItemId = 'full_brick';

    // Early cancel preserves nextItemId (no reroll exploit)
    expect(startCharge(room, 'p1', 1100).ok).toBe(true);
    expect(cancelCharge(room, 'p1', 1500).ok).toBe(true);
    expect(p1.poseState).toBe('IDLE');
    expect(p1.nextItemId).toBe('pen');

    // Full Common charge (1800ms) -> launch -> impact (+1)
    startCharge(room, 'p1', 1600);
    stepRoom(room, 1600 + COMMON_CHARGE_MS - 1, rng);
    expect(p1.poseState).toBe('CHARGING');
    const launchRes = stepRoom(room, 1600 + COMMON_CHARGE_MS, rng);
    expect(launchRes.launches).toHaveLength(1);
    expect(p1.poseState).toBe('THROWING');

    const impactRes = stepRoom(room, 1600 + COMMON_CHARGE_MS + 600, rng);
    expect(impactRes.impacts[0]?.pointsAwarded).toBe(1);
    expect(p1.score).toBe(1);

    // Full Rare charge (2200ms) -> launch -> impact (+2)
    startCharge(room, 'p2', 2000);
    stepRoom(room, 2000 + RARE_CHARGE_MS - 1, rng);
    expect(p2.poseState).toBe('CHARGING');
    const rareLaunch = stepRoom(room, 2000 + RARE_CHARGE_MS, rng);
    expect(rareLaunch.launches).toHaveLength(1);
    const rareImpact = stepRoom(room, 2000 + RARE_CHARGE_MS + 600, rng);
    expect(rareImpact.impacts[0]?.pointsAwarded).toBe(2);
    expect(p2.score).toBe(2);
  });

  it('supports 30s reconnect grace, Host migration after expiry, and return to WAITING if < 2 players', () => {
    const rng = createSeededRng(9);
    const room = createRoomState('KOT30', 'p1', 'Host', 'tok1', 0, undefined, rng);
    addPlayerToRoom(room, 'p2', 'Rafi', 'tok2', false, 0, rng);
    addPlayerToRoom(room, 'p3', 'Nadia', 'tok3', false, 0, rng);
    startMatch(room, 'p1', 1000, rng);

    // Disconnect p2 -> held for 29.9s -> reconnect succeeds
    markPlayerDisconnected(room, 'p2', 2000);
    stepRoom(room, 2000 + RECONNECT_GRACE_MS - 1, rng);
    expect(room.players).toHaveLength(3);
    const reconnected = reconnectPlayerByToken(room, 'tok2', 'p2_new', 2000 + RECONNECT_GRACE_MS - 1);
    expect(reconnected?.id).toBe('p2_new');

    // Disconnect Host p1 -> expires at +30s -> Host migrates to p3
    markPlayerDisconnected(room, 'p1', 5000);
    const expiryEvents = stepRoom(room, 5000 + RECONNECT_GRACE_MS, rng);
    expect(expiryEvents.roomChanged).toBe(true);
    expect(room.players).toHaveLength(2);
    expect(room.hostId).not.toBe('p1');

    // Disconnect another player -> expires -> < 2 players -> returns to WAITING
    markPlayerDisconnected(room, room.hostId, 40_000);
    stepRoom(room, 40_000 + RECONNECT_GRACE_MS, rng);
    expect(room.phase).toBe('WAITING');
  });

  it('handles ROUND_END auto-advance, Host nextRound skip, MATCH_END podium, and playAgain', () => {
    const rng = createSeededRng(12);
    const room = createRoomState('KOT99', 'p1', 'Host', 'tok1', 0, { targetScore: 5 }, rng);
    addPlayerToRoom(room, 'p2', 'Rafi', 'tok2', false, 0, rng);
    startMatch(room, 'p1', 1000, rng);

    // Force teacher to ROUND_END
    room.teacher = {
      state: 'ROUND_END',
      stateStartedAtMs: 5000,
      stateEndsAtMs: 5000 + ROUND_END_AUTO_MS,
      rageActive: false,
      bubbleKey: null,
      consecutiveFakeouts: 0,
    };

    expect(advanceRoundNow(room, 'p2', 5500, rng).error).toBe('NOT_HOST');
    expect(advanceRoundNow(room, 'p1', 5500, rng).ok).toBe(true);
    expect(room.roundNumber).toBe(2);

    // Push p1 to targetScore -> MATCH_END
    room.players[0]!.score = 4;
    room.players[0]!.nextItemId = 'pen';
    startCharge(room, 'p1', 6000);
    stepRoom(room, 6000 + COMMON_CHARGE_MS, rng);
    const endEvents = stepRoom(room, 6000 + COMMON_CHARGE_MS + 600, rng);
    expect(endEvents.matchEnded?.winnerId).toBe('p1');
    expect(room.phase).toBe('MATCH_END');

    expect(playAgain(room, 'p1', 9000).ok).toBe(true);
    expect(room.phase).toBe('WAITING');
    expect(room.players[0]!.score).toBe(0);
  });
});
