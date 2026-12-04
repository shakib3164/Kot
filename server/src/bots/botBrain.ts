import { MAX_PLAYERS } from '@kot/shared';
import {
  addPlayerToRoom,
  cancelCharge,
  randomRangeMs,
  removePlayerFromRoom,
  startCharge,
  type ClassroomRoomState,
  type RngFn,
} from '../engine/index.js';
import { BOT_PROFILES, DIFFICULTY_REACTION_SCALE, type BotProfile } from './botProfiles.js';

interface BotMemory {
  nextChargeAtMs: number | null;
  lastTelegraphStartedMs: number | null;
  cancelAtMs: number | null;
  greedyCommit: boolean;
}

const roomBotMemory = new WeakMap<ClassroomRoomState, Map<string, BotMemory>>();

function getRoomMemory(room: ClassroomRoomState): Map<string, BotMemory> {
  let mem = roomBotMemory.get(room);
  if (!mem) {
    mem = new Map();
    roomBotMemory.set(room, mem);
  }
  return mem;
}

function getProfileForBot(botId: string): BotProfile {
  for (const profile of BOT_PROFILES) {
    if (botId.includes(profile.key)) {
      return profile;
    }
  }
  return BOT_PROFILES[0]!;
}

export function syncBotsForRoom(
  room: ClassroomRoomState,
  nowMs: number,
  rng: RngFn = Math.random,
): void {
  if (room.phase !== 'WAITING') {
    return;
  }

  const humanCount = room.players.filter((p) => !p.isBot).length;
  const maxBotsAllowed = Math.max(0, MAX_PLAYERS - humanCount);
  const desiredBots = Math.min(Math.max(0, room.settings.botCount), maxBotsAllowed);

  const currentBots = room.players.filter((p) => p.isBot);

  // Remove excess bots if humans joined or botsEnabled turned OFF
  if (currentBots.length > desiredBots) {
    const excess = currentBots.slice(desiredBots);
    for (const bot of excess) {
      removePlayerFromRoom(room, bot.id, nowMs);
    }
    return;
  }

  // Add missing bots up to desiredBots
  const existingIds = new Set(currentBots.map((b) => b.id));
  let added = currentBots.length;
  for (const profile of BOT_PROFILES) {
    if (added >= desiredBots) break;
    const botId = `${profile.key}_${room.roomCode}`;
    if (existingIds.has(botId)) continue;
    const res = addPlayerToRoom(room, botId, profile.name, `bot-tok-${botId}`, true, nowMs, rng);
    if (res.ok) {
      added += 1;
    }
  }
}

export function stepBots(
  room: ClassroomRoomState,
  nowMs: number,
  rng: RngFn = Math.random,
): void {
  if (room.phase !== 'IN_MATCH' || !room.teacher) {
    return;
  }

  const memMap = getRoomMemory(room);
  const teacher = room.teacher;
  const reactionScale = DIFFICULTY_REACTION_SCALE[room.settings.difficulty];

  for (const player of room.players) {
    if (!player.isBot) continue;

    let mem = memMap.get(player.id);
    if (!mem) {
      mem = {
        nextChargeAtMs: null,
        lastTelegraphStartedMs: null,
        cancelAtMs: null,
        greedyCommit: false,
      };
      memMap.set(player.id, mem);
    }

    const profile = getProfileForBot(player.id);

    if (teacher.state === 'WRITING') {
      mem.lastTelegraphStartedMs = null;
      mem.cancelAtMs = null;
      mem.greedyCommit = false;

      if (player.poseState === 'IDLE') {
        if (mem.nextChargeAtMs === null) {
          const delay = randomRangeMs(profile.idleWaitMinMs, profile.idleWaitMaxMs, rng);
          mem.nextChargeAtMs = nowMs + delay;
        } else if (nowMs >= mem.nextChargeAtMs) {
          startCharge(room, player.id, nowMs);
          mem.nextChargeAtMs = null;
        }
      }
      continue;
    }

    // Teacher is TELEGRAPH, FAKEOUT, WATCHING, or SCOLDING
    mem.nextChargeAtMs = null;
    if (player.poseState === 'CHARGING') {
      if (mem.lastTelegraphStartedMs !== teacher.stateStartedAtMs) {
        mem.lastTelegraphStartedMs = teacher.stateStartedAtMs;
        const chargeProgress =
          player.chargeStartedAtMs !== null
            ? (nowMs - player.chargeStartedAtMs) / player.requiredChargeMs
            : 0;
        mem.greedyCommit = chargeProgress >= 0.8 && rng() < profile.greedChance;
        mem.cancelAtMs =
          teacher.stateStartedAtMs + Math.round(profile.baseReactionMs * reactionScale);
      }

      if (!mem.greedyCommit && mem.cancelAtMs !== null && nowMs >= mem.cancelAtMs) {
        cancelCharge(room, player.id, nowMs);
        mem.cancelAtMs = null;
      }
    }
  }
}
