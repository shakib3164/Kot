import { describe, expect, it } from 'vitest';
import {
  ALL_ITEMS,
  COMMON_ITEMS,
  RARE_ITEMS,
  getItemDefinition,
  pickRandomItemId,
} from '../items.js';
import {
  clockPingSchema,
  roomCreateSchema,
  roomJoinSchema,
  roomSettingsSchema,
  throwTimingSchema,
} from '../schemas.js';

describe('items catalog', () => {
  it('defines 9 Common (+1pt, 1.8s) and 8 Rare (+2pt, 2.2s) items', () => {
    expect(COMMON_ITEMS).toHaveLength(9);
    expect(RARE_ITEMS).toHaveLength(8);
    expect(ALL_ITEMS).toHaveLength(17);

    for (const item of COMMON_ITEMS) {
      expect(item.points).toBe(1);
      expect(item.chargeMs).toBe(1800);
    }
    for (const item of RARE_ITEMS) {
      expect(item.points).toBe(2);
      expect(item.chargeMs).toBe(2200);
    }
  });

  it('never picks Rare items when rareItemsEnabled is false', () => {
    for (let step = 0; step < 20; step += 1) {
      const r = step / 20;
      const picked = pickRandomItemId(false, () => r);
      expect(getItemDefinition(picked).tier).toBe('common');
    }
  });

  it('picks Rare item when rareItemsEnabled is true and rng < 0.2', () => {
    let calls = 0;
    const picked = pickRandomItemId(true, () => {
      calls += 1;
      return calls === 1 ? 0.1 : 0.0;
    });
    expect(getItemDefinition(picked).tier).toBe('rare');
  });
});

describe('Zod payload schemas', () => {
  it('trims playerName and uppercases roomCode on join', () => {
    const parsed = roomJoinSchema.parse({
      roomCode: ' kot42 ',
      playerName: '  Rafi  ',
      lang: 'bn',
    });
    expect(parsed.roomCode).toBe('KOT42');
    expect(parsed.playerName).toBe('Rafi');
  });

  it('rejects empty names, bad room codes, and invalid target scores', () => {
    expect(roomCreateSchema.safeParse({ playerName: '   ', lang: 'en' }).success).toBe(false);
    expect(
      roomJoinSchema.safeParse({ roomCode: 'AB', playerName: 'Rafi', lang: 'en' }).success,
    ).toBe(false);
    expect(
      roomSettingsSchema.safeParse({
        targetScore: 12,
        rareItemsEnabled: true,
        difficulty: 'normal',
        botsEnabled: false,
      }).success,
    ).toBe(false);
  });

  it('validates finite non-negative timestamps for throw and ping payloads', () => {
    expect(throwTimingSchema.safeParse({ clientSentMs: 1234.5 }).success).toBe(true);
    expect(throwTimingSchema.safeParse({ clientSentMs: -1 }).success).toBe(false);
    expect(clockPingSchema.safeParse({ clientSentMs: Number.NaN }).success).toBe(false);
  });
});
