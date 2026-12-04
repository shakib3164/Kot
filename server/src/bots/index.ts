import type { RngFn } from '../engine/index.js';
import type { BotController } from '../rooms/botBridge.js';
import { stepBots, syncBotsForRoom } from './botBrain.js';

export * from './botProfiles.js';
export * from './botBrain.js';

export function createBotController(rng: RngFn = Math.random): BotController {
  return {
    syncBotsForRoom: (room, nowMs) => syncBotsForRoom(room, nowMs, rng),
    stepBots: (room, nowMs) => stepBots(room, nowMs, rng),
  };
}
