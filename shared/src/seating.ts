import { MAX_PLAYERS, MAX_PLAYERS_PER_ROW } from './constants.js';
import type { SeatAssignment, SeatRow } from './types.js';

const ROW_X_SLOTS: Readonly<Record<1 | 2 | 3, readonly number[]>> = {
  1: [0.5],
  2: [1 / 3, 2 / 3],
  3: [1 / 6, 0.5, 5 / 6],
};

/**
 * Computes backbencher seating order: Row 3 (back) -> Row 2 (middle) -> Row 1 (front),
 * max 3 per row, spaced evenly horizontally within each occupied row.
 */
export function computeBackbencherSeats(playerIds: readonly string[]): SeatAssignment[] {
  const capped = playerIds.slice(0, MAX_PLAYERS);
  const rowBuckets: Record<SeatRow, string[]> = {
    3: [],
    2: [],
    1: [],
  };

  for (let i = 0; i < capped.length; i += 1) {
    const id = capped[i];
    if (!id) {
      continue;
    }
    const rowOrder = Math.floor(i / MAX_PLAYERS_PER_ROW);
    const row: SeatRow = rowOrder === 0 ? 3 : rowOrder === 1 ? 2 : 1;
    rowBuckets[row].push(id);
  }

  const assignments: SeatAssignment[] = [];
  let seatIndex = 0;

  for (const row of [3, 2, 1] as const) {
    const occupants = rowBuckets[row];
    const count = occupants.length as 0 | 1 | 2 | 3;
    if (count === 0) {
      continue;
    }
    const slots = ROW_X_SLOTS[count];
    for (let i = 0; i < occupants.length; i += 1) {
      const playerId = occupants[i];
      const xNorm = slots[i];
      if (playerId !== undefined && xNorm !== undefined) {
        assignments.push({
          playerId,
          seatIndex,
          row,
          xNorm,
        });
        seatIndex += 1;
      }
    }
  }

  return assignments;
}
