export const KOT_PROTOCOL_VERSION = 1 as const;

export const MIN_PLAYERS = 2 as const;
export const MAX_PLAYERS = 8 as const;
export const MAX_SEATS_PER_ROW = 3 as const;
export const TOTAL_ROWS = 3 as const;
export const AI_BOT_FILL_TARGET = 4 as const;

export const COMMON_CHARGE_MS = 1800 as const;
export const RARE_CHARGE_MS = 2200 as const;
export const COMMON_POINTS = 1 as const;
export const RARE_POINTS = 2 as const;
export const RARE_DROP_WEIGHT = 0.2 as const;

export const FOLLOW_THROUGH_MS = 300 as const;
export const WATCHING_GRACE_MS = 150 as const;
export const CATCH_PENALTY_POINTS = 1 as const;
export const RAGE_THRESHOLD_RATIO = 0.7 as const;

export const ROUND_END_AUTO_MS = 5000 as const;
export const RECONNECT_GRACE_MS = 30_000 as const;
export const FAKEOUT_DURATION_MS = 400 as const;
export const MAX_CONSECUTIVE_FAKEOUTS = 2 as const;

export const TARGET_SCORES = [5, 10, 15, 20] as const;

export const FLIGHT_DURATION_BY_ROW_MS = {
  1: 420,
  2: 500,
  3: 580,
} as const;

export interface TeacherTimingWindow {
  readonly writingMinMs: number;
  readonly writingMaxMs: number;
  readonly telegraphMs: number;
  readonly fakeoutChance: number;
  readonly watchingMinMs: number;
  readonly watchingMaxMs: number;
}

export interface DifficultyTimingPreset {
  readonly normal: TeacherTimingWindow;
  readonly rage: TeacherTimingWindow;
}

export const DIFFICULTY_PRESETS = {
  chill: {
    normal: {
      writingMinMs: 3500,
      writingMaxMs: 10_000,
      telegraphMs: 650,
      fakeoutChance: 0.12,
      watchingMinMs: 2500,
      watchingMaxMs: 3500,
    },
    rage: {
      writingMinMs: 2500,
      writingMaxMs: 7000,
      telegraphMs: 420,
      fakeoutChance: 0.2,
      watchingMinMs: 2500,
      watchingMaxMs: 3500,
    },
  },
  normal: {
    normal: {
      writingMinMs: 2500,
      writingMaxMs: 10_000,
      telegraphMs: 550,
      fakeoutChance: 0.2,
      watchingMinMs: 2500,
      watchingMaxMs: 4000,
    },
    rage: {
      writingMinMs: 2200,
      writingMaxMs: 6500,
      telegraphMs: 350,
      fakeoutChance: 0.3,
      watchingMinMs: 2500,
      watchingMaxMs: 4000,
    },
  },
  strict: {
    normal: {
      writingMinMs: 2500,
      writingMaxMs: 7500,
      telegraphMs: 450,
      fakeoutChance: 0.25,
      watchingMinMs: 2800,
      watchingMaxMs: 4000,
    },
    rage: {
      writingMinMs: 2200,
      writingMaxMs: 5500,
      telegraphMs: 350,
      fakeoutChance: 0.35,
      watchingMinMs: 2800,
      watchingMaxMs: 4000,
    },
  },
} as const satisfies Record<'chill' | 'normal' | 'strict', DifficultyTimingPreset>;

export const DEFAULT_ROOM_SETTINGS = {
  targetScore: 10 as const,
  rareItemsEnabled: true,
  difficulty: 'normal' as const,
  botsEnabled: false,
};
