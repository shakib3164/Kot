import type { TeacherDifficulty } from '@kot/shared';

export interface BotProfile {
  readonly key: string;
  readonly name: string;
  readonly greedChance: number;
  readonly baseReactionMs: number;
  readonly idleWaitMinMs: number;
  readonly idleWaitMaxMs: number;
}

export const BOT_PROFILES: readonly BotProfile[] = [
  {
    key: 'bot_rafi',
    name: 'Rafi (Bot)',
    greedChance: 0.16,
    baseReactionMs: 240,
    idleWaitMinMs: 350,
    idleWaitMaxMs: 1100,
  },
  {
    key: 'bot_nadia',
    name: 'Nadia (Bot)',
    greedChance: 0.22,
    baseReactionMs: 300,
    idleWaitMinMs: 450,
    idleWaitMaxMs: 1400,
  },
  {
    key: 'bot_tanvir',
    name: 'Tanvir (Bot)',
    greedChance: 0.25,
    baseReactionMs: 380,
    idleWaitMinMs: 550,
    idleWaitMaxMs: 1600,
  },
] as const;

export const DIFFICULTY_REACTION_SCALE: Readonly<Record<TeacherDifficulty, number>> = {
  chill: 1.15,
  normal: 1.0,
  strict: 0.85,
};
