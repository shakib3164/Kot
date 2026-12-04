import { describe, expect, it } from 'vitest';
import {
  addPlayerToRoom,
  createRoomState,
  createSeededRng,
  startMatch,
} from '../../engine';
import { stepBots, syncBotsForRoom } from '../botBrain';

describe('AI student bots', () => {
  it('adds exact selected botCount (up to 7) and caps total room seats at 8 as humans join', () => {
    const rng = createSeededRng(1);
    const room = createRoomState('BOT1', 'h1', 'Host', 'tok1', 0, { botCount: 6 }, rng);

    syncBotsForRoom(room, 100, rng);
    expect(room.players).toHaveLength(7);
    expect(room.players.filter((p) => p.isBot)).toHaveLength(6);

    // Lowering botCount to 3 removes 3 bots; adding 3 humans -> 6 total
    room.settings = { ...room.settings, botCount: 3 };
    syncBotsForRoom(room, 200, rng);
    expect(room.players.filter((p) => p.isBot)).toHaveLength(3);

    addPlayerToRoom(room, 'h2', 'Rafi', 'tok2', false, 250, rng);
    addPlayerToRoom(room, 'h3', 'Nadia', 'tok3', false, 300, rng);
    addPlayerToRoom(room, 'h4', 'Tanvir', 'tok4', false, 350, rng);
    // Raising botCount to 8 with 4 humans present caps bots at 9 - 4 = 5
    room.settings = { ...room.settings, botCount: 8 };
    syncBotsForRoom(room, 350, rng);
    expect(room.players).toHaveLength(9);
    expect(room.players.filter((p) => p.isBot)).toHaveLength(5);

    // Set botCount to 0 -> 0 bots
    room.settings = { ...room.settings, botCount: 0 };
    syncBotsForRoom(room, 400, rng);
    expect(room.players.filter((p) => p.isBot)).toHaveLength(0);
    expect(room.players).toHaveLength(4);
  });

  it('starts charging during WRITING and cancels safely on TELEGRAPH', () => {
    const rng = createSeededRng(5);
    const room = createRoomState('BOT2', 'h1', 'Host', 'tok1', 0, { botCount: 3 }, rng);
    syncBotsForRoom(room, 0, rng);
    startMatch(room, 'h1', 1000, rng);

    // Advance in WRITING until at least one bot starts charging
    for (let t = 1000; t <= 3500; t += 100) {
      stepBots(room, t, rng);
    }
    const chargingBots = room.players.filter((p) => p.isBot && p.poseState === 'CHARGING');
    expect(chargingBots.length).toBeGreaterThan(0);

    // Switch teacher to TELEGRAPH at t=4000 -> non-greedy bots cancel after reaction delay
    room.teacher = {
      state: 'TELEGRAPH',
      stateStartedAtMs: 4000,
      stateEndsAtMs: 4550,
      rageActive: false,
      bubbleKey: null,
      consecutiveFakeouts: 0,
    };

    // High rng (0.99) prevents greedy commit so all charging bots cancel
    stepBots(room, 4050, () => 0.99);
    stepBots(room, 4500, () => 0.99);
    expect(room.players.filter((p) => p.isBot && p.poseState === 'CHARGING')).toHaveLength(0);
  });

  it('commits greedily when charge >= 80% and rng < greedChance', () => {
    const rng = createSeededRng(9);
    const room = createRoomState('BOT3', 'h1', 'Host', 'tok1', 0, { botCount: 3 }, rng);
    syncBotsForRoom(room, 0, rng);
    startMatch(room, 'h1', 1000, rng);

    const bot = room.players.find((p) => p.isBot)!;
    bot.poseState = 'CHARGING';
    bot.requiredChargeMs = 1800;
    bot.chargeStartedAtMs = 1000; // at t=2600, progress = 1600/1800 = 88.8%

    room.teacher = {
      state: 'TELEGRAPH',
      stateStartedAtMs: 2600,
      stateEndsAtMs: 3150,
      rageActive: false,
      bubbleKey: null,
      consecutiveFakeouts: 0,
    };

    // rng() === 0.01 < greedChance -> bot stays CHARGING greedily
    stepBots(room, 2600, () => 0.01);
    stepBots(room, 3100, () => 0.01);
    expect(bot.poseState).toBe('CHARGING');
  });
});
