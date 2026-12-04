import {
  COMMON_CHARGE_MS,
  RARE_CHARGE_MS,
  RARE_DROP_WEIGHT,
} from './constants.js';
import type { CommonItemId, ItemDefinition, ItemId, RareItemId } from './types.js';

export const COMMON_ITEMS: readonly ItemDefinition[] = [
  { id: 'pen', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'pencil', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'eraser', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'sharpener', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'ruler', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'chalk_piece', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'paper_ball', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'water_bottle', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
  { id: 'rock', tier: 'common', points: 1, chargeMs: COMMON_CHARGE_MS, audioProfile: 'common' },
] as const;

export const RARE_ITEMS: readonly ItemDefinition[] = [
  { id: 'egg', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'egg' },
  { id: 'brick_phone', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'metal' },
  { id: 'calculator', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'common' },
  { id: 'geometry_box', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'metal' },
  { id: 'brick_chunk', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'heavy' },
  { id: 'full_brick', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'heavy' },
  { id: 'water_balloon', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'splash' },
  { id: 'shoe', tier: 'rare', points: 2, chargeMs: RARE_CHARGE_MS, audioProfile: 'heavy' },
] as const;

export const ALL_ITEMS: readonly ItemDefinition[] = [...COMMON_ITEMS, ...RARE_ITEMS];

export const ITEM_BY_ID: Readonly<Record<ItemId, ItemDefinition>> = Object.fromEntries(
  ALL_ITEMS.map((item) => [item.id, item]),
) as Readonly<Record<ItemId, ItemDefinition>>;

export const COMMON_ITEM_IDS: readonly CommonItemId[] = COMMON_ITEMS.map(
  (item) => item.id as CommonItemId,
);

export const RARE_ITEM_IDS: readonly RareItemId[] = RARE_ITEMS.map(
  (item) => item.id as RareItemId,
);

export function getItemDefinition(itemId: ItemId): ItemDefinition {
  return ITEM_BY_ID[itemId];
}

/**
 * Picks the next random backpack item.
 * When `rareItemsEnabled` is true: 80% Common pool, 20% Rare pool.
 */
export function pickRandomItemId(
  rareItemsEnabled: boolean,
  rng: () => number = Math.random,
): ItemId {
  const useRare = rareItemsEnabled && rng() < RARE_DROP_WEIGHT;
  const pool = useRare ? RARE_ITEMS : COMMON_ITEMS;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  const picked = pool[idx];
  return picked ? picked.id : 'paper_ball';
}
