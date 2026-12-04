import {
  CATCH_PENALTY_POINTS,
  COMMON_CHARGE_MS,
  FOLLOW_THROUGH_MS,
  MAX_CONSECUTIVE_FAKEOUTS,
  WATCHING_GRACE_MS,
} from '@kot/shared';
import { describe, expect, it } from 'vitest';
import {
  addPlayerToRoom,
  cancelCharge,
  createRoomState,
  createSeededRng,
  startCharge,
  startMatch,
  stepRoom,
} from '../index';

describe('fairness, 150ms grace, multi-catch -1 clamping & Rage Mode', () => {
  it('protects players inside 150ms WATCHING grace and catches post-grace multi-players with -1 clamped at 0', () => {
    const rng = createSeededRng(101);
    const room = createRoomState('KOT15', 'p1', 'Host', 'tok1', 0, { targetScore: 10 }, rng);
    addPlayerToRoom(room, 'p2', 'Rafi', 'tok2', false, 0, rng);
    addPlayerToRoom(room, 'p3', 'Nadia', 'tok3', false, 0, rng);
    startMatch(room, 'p1', 1000, rng);

    room.players[0]!.score = 0; // Should clamp at 0
    room.players[1]!.score = 3; // Should drop to 2
    room.players[2]!.score = 2; // Will cancel inside 150ms grace

    startCharge(room, 'p1', 1200);
    startCharge(room, 'p2', 1200);
    startCharge(room, 'p3', 1200);

    // Enter WATCHING at t=5000
    room.teacher = {
      state: 'WATCHING',
      stateStartedAtMs: 5000,
      stateEndsAtMs: 8000,
      rageActive: false,
      bubbleKey: null,
      consecutiveFakeouts: 0,
    };

    // At +149ms (inside grace): p3 cancels safely, nobody caught yet
    cancelCharge(room, 'p3', 5000 + WATCHING_GRACE_MS - 1);
    const graceEvents = stepRoom(room, 5000 + WATCHING_GRACE_MS - 1, rng);
    expect(graceEvents.caught).toBeNull();
    expect(room.players[2]!.poseState).toBe('IDLE');

    // At +150ms (post-grace): both p1 and p2 are caught simultaneously!
    const catchEvents = stepRoom(room, 5000 + WATCHING_GRACE_MS, rng);
    expect(catchEvents.caught?.penaltyPoints).toBe(CATCH_PENALTY_POINTS);
    expect(catchEvents.caught?.caughtPlayerIds).toEqual(['p1', 'p2']);
    expect(room.players[0]!.score).toBe(0); // 0 - 1 clamped at 0
    expect(room.players[1]!.score).toBe(2); // 3 - 1 = 2
    expect(room.players[0]!.poseState).toBe('CAUGHT');
    expect(room.players[1]!.poseState).toBe('CAUGHT');
  });

  it('catches throws inside 0.3s follow-through but lets airborne throws past follow-through score', () => {
    const rng = createSeededRng(202);
    const room = createRoomState('KOT30', 'p1', 'Host', 'tok1', 0, { targetScore: 10 }, rng);
    addPlayerToRoom(room, 'p2', 'Rafi', 'tok2', false, 0, rng);
    startMatch(room, 'p1', 1000, rng);

    room.players[0]!.nextItemId = 'pen';
    room.players[0]!.score = 2;
    room.players[1]!.nextItemId = 'pen';
    room.players[1]!.score = 2;

    // p1 launches at t=2800 (followThrough ends at 3100, impact at 3380)
    // p2 launches at t=3050 (followThrough ends at 3350, impact at 3630)
    startCharge(room, 'p1', 2800 - COMMON_CHARGE_MS);
    stepRoom(room, 2800, rng);

    startCharge(room, 'p2', 3050 - COMMON_CHARGE_MS);
    stepRoom(room, 3050, rng);

    // Teacher enters WATCHING at t=3000; post-grace is t=3150
    // At t=3150: p1 is ALREADY past followThrough (3100 <= 3150 -> safe IDLE!),
    // while p2 is STILL in followThrough (3150 < 3350 -> CAUGHT!)
    room.teacher = {
      state: 'WATCHING',
      stateStartedAtMs: 3000,
      stateEndsAtMs: 6000,
      rageActive: false,
      bubbleKey: null,
      consecutiveFakeouts: 0,
    };

    const atPostGrace = stepRoom(room, 3000 + WATCHING_GRACE_MS, rng);
    expect(atPostGrace.caught?.caughtPlayerIds).toEqual(['p2']);
    expect(room.players[1]!.score).toBe(1);

    // Advance past p1's impact (3380) and p2's voided impact (3630)
    const afterImpact = stepRoom(room, 3700, rng);
    expect(afterImpact.impacts.map((i) => i.throwerId)).toEqual(['p1']);
    expect(room.players[0]!.score).toBe(3); // p1 scored +1 safely!
    expect(FOLLOW_THROUGH_MS).toBe(300);
  });

  it('triggers Rage Mode at >= 70% Target Score and caps consecutive fake-outs at 2', () => {
    const alwaysZero = () => 0;
    const room = createRoomState('KOT70', 'p1', 'Host', 'tok1', 0, { targetScore: 10 }, alwaysZero);
    addPlayerToRoom(room, 'p2', 'Rafi', 'tok2', false, 0, alwaysZero);
    startMatch(room, 'p1', 1000, alwaysZero);

    // Score reaches 7/10 (70%) -> rageActive becomes true
    room.players[0]!.score = 6;
    room.players[0]!.nextItemId = 'pen';
    startCharge(room, 'p1', 1000);
    stepRoom(room, 1000 + COMMON_CHARGE_MS, alwaysZero);
    const impact = stepRoom(room, 1000 + COMMON_CHARGE_MS + 600, alwaysZero);
    expect(impact.impacts[0]?.rageJustTriggered).toBe(true);
    expect(room.teacher?.rageActive).toBe(true);

    // With rng() === 0 (< fakeoutChance), consecutive fakeouts must cap at 2 and then enter WATCHING
    let fakeoutCount = 0;
    let enteredWatching = false;
    let t = 5000;
    for (let i = 0; i < 40; i++) {
      t += 1000;
      const ev = stepRoom(room, t, alwaysZero);
      if (ev.teacherChanged?.state === 'FAKEOUT') fakeoutCount += 1;
      if (ev.teacherChanged?.state === 'WATCHING') {
        enteredWatching = true;
        break;
      }
    }
    expect(fakeoutCount).toBe(MAX_CONSECUTIVE_FAKEOUTS);
    expect(enteredWatching).toBe(true);
  });
});
