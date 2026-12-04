import { z } from 'zod';
import { DIFFICULTY_OPTIONS, TARGET_SCORE_OPTIONS } from './constants.js';

export const languageSchema = z.enum(['en', 'bn']);

export const playerNameSchema = z
  .string()
  .trim()
  .min(1, 'Player name is required')
  .max(18, 'Player name must be 18 characters or fewer');

export const roomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{4,6}$/, 'Room code must be 4-6 alphanumeric characters');

export const targetScoreSchema = z.union([
  z.literal(TARGET_SCORE_OPTIONS[0]),
  z.literal(TARGET_SCORE_OPTIONS[1]),
  z.literal(TARGET_SCORE_OPTIONS[2]),
  z.literal(TARGET_SCORE_OPTIONS[3]),
]);

export const difficultySchema = z.enum(DIFFICULTY_OPTIONS);

export const roomSettingsSchema = z.object({
  targetScore: targetScoreSchema,
  rareItemsEnabled: z.boolean(),
  difficulty: difficultySchema,
  botsEnabled: z.boolean(),
});

export const DEFAULT_ROOM_SETTINGS = {
  targetScore: 10,
  rareItemsEnabled: true,
  difficulty: 'normal',
  botsEnabled: false,
} as const;

export const roomCreateSchema = z.object({
  playerName: playerNameSchema,
  lang: languageSchema,
  settings: roomSettingsSchema.partial().optional(),
});

export const roomJoinSchema = z.object({
  roomCode: roomCodeSchema,
  playerName: playerNameSchema,
  lang: languageSchema,
  sessionToken: z.string().min(8).max(128).optional(),
});

export const emptyObjectSchema = z.object({}).strict().default({});

export const throwTimingSchema = z.object({
  clientSentMs: z.number().finite().nonnegative(),
});

export const clockPingSchema = z.object({
  clientSentMs: z.number().finite().nonnegative(),
});
