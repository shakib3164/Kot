import { describe, expect, it } from 'vitest';
import { COMMON_CHARGE_MS, COMMON_POINTS, RARE_CHARGE_MS, RARE_POINTS } from '../constants';
import {
  ALL_ITEMS,
  COMMON_ITEM_IDS,
  RARE_ITEM_IDS,
  getItemSpec,
  pickRandomItemId,
} from '../items';
import {
  clientTimestampSchema,
  roomCreateSchema,
  roomJoinSchema,
  roomSettingsSchema,
} from '../schemas';

describe('17-item catalog and weighted picker', () => {
  it('defines 9 Common (+1, 1.8s) and 8 Rare (+2, 2.2s) items', () => {
    expect(COMMON_ITEM_IDS).toHaveLength(9);
    expect(RARE_ITEM_IDS).toHaveLength(8);
    expect(ALL_ITEMS).toHaveLength(17);

    for (const id of COMMON_ITEM_IDS) {
      const spec = getItemSpec(id);
      expect(spec.tier).toBe('common');
      expect(spec.points).toBe(COMMON_POINTS);
      expect(spec.chargeMs).toBe(COMMON_CHARGE_MS);
    }

    for (const id of RARE_ITEM_IDS) {
      const spec = getItemSpec(id);
      expect(spec.tier).toBe('rare');
      expect(spec.points).toBe(RARE_POINTS);
      expect(spec.chargeMs).toBe(RARE_CHARGE_MS);
    }
  });

  it('picks rare items when rareItemsEnabled=true and tierRoll < 0.2', () => {
    const rolls = [0.1, 0.0];
    let i = 0;
    const item = pickRandomItemId(true, () => rolls[i++] ?? 0);
    expect(getItemSpec(item).tier).toBe('rare');
  });

  it('never picks rare items when rareItemsEnabled=false', () => {
    const rolls = [0.01, 0.5];
    let i = 0;
    const item = pickRandomItemId(false, () => rolls[i++] ?? 0);
    expect(getItemSpec(item).tier).toBe('common');
  });
});

describe('Zod payload schemas', () => {
  it('trims playerName and uppercases roomCode', () => {
    const created = roomCreateSchema.parse({ playerName: '  Shakib  ', lang: 'bn' });
    expect(created.playerName).toBe('Shakib');

    const joined = roomJoinSchema.parse({
      roomCode: ' kot42 ',
      playerName: 'Rafi',
      lang: 'en',
    });
    expect(joined.roomCode).toBe('KOT42');
  });

  it('rejects invalid names, room codes, target scores, and negative timestamps', () => {
    expect(roomCreateSchema.safeParse({ playerName: '   ', lang: 'en' }).success).toBe(false);
    expect(roomJoinSchema.safeParse({ roomCode: 'AB', playerName: 'Rafi', lang: 'en' }).success).toBe(false);
    expect(
      roomSettingsSchema.safeParse({
        targetScore: 12,
        rareItemsEnabled: true,
        difficulty: 'normal',
        botsEnabled: false,
      }).success,
    ).toBe(false);
    expect(clientTimestampSchema.safeParse({ clientSentMs: -5 }).success).toBe(false);
  });
});
