import { z } from 'zod';
import type { TargetScore } from './types.js';

export const languageSchema = z.enum(['en', 'bn']);

export const targetScoreSchema = z.union([
  z.literal(5),
  z.literal(10),
  z.literal(15),
  z.literal(20),
]) satisfies z.ZodType<TargetScore>;

export const teacherDifficultySchema = z.enum(['chill', 'normal', 'strict']);

export const roomSettingsSchema = z.object({
  targetScore: targetScoreSchema,
  rareItemsEnabled: z.boolean(),
  difficulty: teacherDifficultySchema,
  botCount: z.number().int().min(0).max(7),
});

export const playerNameSchema = z
  .string()
  .trim()
  .min(1, 'Player name is required')
  .max(18, 'Player name must be at most 18 characters');

export const roomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{4,6}$/, 'Room code must be 4-6 alphanumeric characters');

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

export const emptyPayloadSchema = z.object({});

export const clientTimestampSchema = z.object({
  clientSentMs: z.number().finite().nonnegative(),
});
