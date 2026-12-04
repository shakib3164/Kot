import type { RngFn } from '../engine';
import type { BotController } from '../rooms/botBridge';
import { stepBots, syncBotsForRoom } from './botBrain';

export * from './botProfiles';
export * from './botBrain';

export function createBotController(rng: RngFn = Math.random): BotController {
  return {
    syncBotsForRoom: (room, nowMs) => syncBotsForRoom(room, nowMs, rng),
    stepBots: (room, nowMs) => stepBots(room, nowMs, rng),
  };
}
