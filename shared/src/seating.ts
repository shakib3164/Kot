import { MAX_PLAYERS, MAX_SEATS_PER_ROW } from './constants.js';
import type { BenchRow, SeatAssignment } from './types.js';

const ROW_ORDER: readonly BenchRow[] = [3, 2, 1];

const HORIZONTAL_LAYOUTS: Readonly<Record<1 | 2 | 3, readonly number[]>> = {
  1: [0.5],
  2: [1 / 3, 2 / 3],
  3: [1 / 6, 0.5, 5 / 6],
};

/**
 * Computes backbencher seating order: Row 3 (back) -> Row 2 (middle) -> Row 1 (front),
 * max 3 students per row, evenly spaced horizontally within each occupied row.
 */
export function computeBackbencherSeats(playerIds: readonly string[]): SeatAssignment[] {
  const cappedIds = playerIds.slice(0, MAX_PLAYERS);
  const assignments: SeatAssignment[] = [];

  for (let rowIdx = 0; rowIdx < ROW_ORDER.length; rowIdx++) {
    const row = ROW_ORDER[rowIdx];
    if (row === undefined) {
      continue;
    }
    const start = rowIdx * MAX_SEATS_PER_ROW;
    const rowPlayers = cappedIds.slice(start, start + MAX_SEATS_PER_ROW);
    if (rowPlayers.length === 0) {
      continue;
    }

    const count = rowPlayers.length as 1 | 2 | 3;
    const xPositions = HORIZONTAL_LAYOUTS[count];

    for (let colIdx = 0; colIdx < rowPlayers.length; colIdx++) {
      const playerId = rowPlayers[colIdx];
      const xNorm = xPositions[colIdx];
      if (playerId === undefined || xNorm === undefined) {
        continue;
      }
      assignments.push({
        playerId,
        seatIndex: start + colIdx,
        row,
        xNorm,
      });
    }
  }

  return assignments;
}
