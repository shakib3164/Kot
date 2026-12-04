import type { ClassroomRoomState } from '../engine/index.js';

export interface BotController {
  syncBotsForRoom(room: ClassroomRoomState, nowMs: number): void;
  stepBots(room: ClassroomRoomState, nowMs: number): void;
}

export const NOOP_BOT_CONTROLLER: BotController = {
  syncBotsForRoom: () => {},
  stepBots: () => {},
};
