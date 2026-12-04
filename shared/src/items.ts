import {
  COMMON_CHARGE_MS,
  COMMON_POINTS,
  RARE_CHARGE_MS,
  RARE_DROP_WEIGHT,
  RARE_POINTS,
} from './constants.js';
import type { CommonItemId, ItemId, ItemTier, RareItemId } from './types.js';

export interface ItemSpec {
  readonly id: ItemId;
  readonly tier: ItemTier;
  readonly points: 1 | 2;
  readonly chargeMs: number;
  readonly i18nKey: string;
}

export const COMMON_ITEM_IDS: readonly CommonItemId[] = [
  'pen',
  'pencil',
  'eraser',
  'sharpener',
  'ruler',
  'chalk_piece',
  'paper_ball',
  'water_bottle',
  'rock',
] as const;

export const RARE_ITEM_IDS: readonly RareItemId[] = [
  'egg',
  'brick_phone',
  'calculator',
  'geometry_box',
  'brick_chunk',
  'full_brick',
  'water_balloon',
  'shoe',
] as const;

function buildCommonSpec(id: CommonItemId): ItemSpec {
  return {
    id,
    tier: 'common',
    points: COMMON_POINTS,
    chargeMs: COMMON_CHARGE_MS,
    i18nKey: `items.${id}`,
  };
}

function buildRareSpec(id: RareItemId): ItemSpec {
  return {
    id,
    tier: 'rare',
    points: RARE_POINTS,
    chargeMs: RARE_CHARGE_MS,
    i18nKey: `items.${id}`,
  };
}

export const ALL_ITEMS: readonly ItemSpec[] = [
  ...COMMON_ITEM_IDS.map(buildCommonSpec),
  ...RARE_ITEM_IDS.map(buildRareSpec),
];

export const ITEM_CATALOG: Readonly<Record<ItemId, ItemSpec>> = ALL_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ItemId, ItemSpec>,
);

export function getItemSpec(itemId: ItemId): ItemSpec {
  return ITEM_CATALOG[itemId];
}

export function pickRandomItemId(
  rareItemsEnabled: boolean,
  rng: () => number = Math.random,
): ItemId {
  const tierRoll = rng();
  const useRare = rareItemsEnabled && tierRoll < RARE_DROP_WEIGHT;
  const pool = useRare ? RARE_ITEM_IDS : COMMON_ITEM_IDS;
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  const picked = pool[index];
  return picked ?? 'pen';
}
