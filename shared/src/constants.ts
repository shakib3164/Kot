export const KOT_PROTOCOL_VERSION = 1 as const;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const MAX_PLAYERS_PER_ROW = 3;
export const BOT_FILL_TARGET = 4;

export const COMMON_CHARGE_MS = 1800;
export const RARE_CHARGE_MS = 2200;
export const FOLLOW_THROUGH_MS = 300;
export const WATCHING_GRACE_MS = 150;
export const FAKEOUT_DURATION_MS = 400;
export const MAX_CONSECUTIVE_FAKEOUTS = 2;

export const CATCH_PENALTY_POINTS = 2;
export const RAGE_THRESHOLD_RATIO = 0.7;
export const ROUND_END_AUTO_MS = 5000;
export const RECONNECT_GRACE_MS = 30_000;

export const RARE_DROP_WEIGHT = 0.2;
export const COMMON_DROP_WEIGHT = 0.8;

export const FLIGHT_DURATION_BY_ROW_MS = {
  1: 420,
  2: 500,
  3: 580,
} as const;

export const TARGET_SCORE_OPTIONS = [5, 10, 15, 20] as const;
export const DIFFICULTY_OPTIONS = ['chill', 'normal', 'strict'] as const;

export interface DifficultyTiming {
  readonly writingMinMs: number;
  readonly writingMaxMs: number;
  readonly rageWritingMinMs: number;
  readonly rageWritingMaxMs: number;
  readonly telegraphMs: number;
  readonly rageTelegraphMs: number;
  readonly fakeoutChance: number;
  readonly rageFakeoutChance: number;
  readonly watchingMinMs: number;
  readonly watchingMaxMs: number;
  readonly botReactionMinMs: number;
  readonly botReactionMaxMs: number;
}

export const DIFFICULTY_PRESETS = {
  chill: {
    writingMinMs: 3500,
    writingMaxMs: 10_000,
    rageWritingMinMs: 2500,
    rageWritingMaxMs: 7000,
    telegraphMs: 650,
    rageTelegraphMs: 420,
    fakeoutChance: 0.12,
    rageFakeoutChance: 0.2,
    watchingMinMs: 2500,
    watchingMaxMs: 3500,
    botReactionMinMs: 320,
    botReactionMaxMs: 520,
  },
  normal: {
    writingMinMs: 2500,
    writingMaxMs: 10_000,
    rageWritingMinMs: 2200,
    rageWritingMaxMs: 6500,
    telegraphMs: 550,
    rageTelegraphMs: 350,
    fakeoutChance: 0.2,
    rageFakeoutChance: 0.3,
    watchingMinMs: 2500,
    watchingMaxMs: 4000,
    botReactionMinMs: 240,
    botReactionMaxMs: 420,
  },
  strict: {
    writingMinMs: 2500,
    writingMaxMs: 7500,
    rageWritingMinMs: 2200,
    rageWritingMaxMs: 5500,
    telegraphMs: 450,
    rageTelegraphMs: 350,
    fakeoutChance: 0.25,
    rageFakeoutChance: 0.35,
    watchingMinMs: 2800,
    watchingMaxMs: 4000,
    botReactionMinMs: 180,
    botReactionMaxMs: 340,
  },
} as const satisfies Record<(typeof DIFFICULTY_OPTIONS)[number], DifficultyTiming>;
