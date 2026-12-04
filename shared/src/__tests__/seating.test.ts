import { describe, expect, it } from 'vitest';
import { computeBackbencherSeats } from '../seating';

describe('computeBackbencherSeats', () => {
  it('returns empty array for 0 players', () => {
    expect(computeBackbencherSeats([])).toEqual([]);
  });

  it('seats 1 player centered in back row (Row 3)', () => {
    const seats = computeBackbencherSeats(['p1']);
    expect(seats).toEqual([
      { playerId: 'p1', seatIndex: 0, row: 3, xNorm: 0.5 },
    ]);
  });

  it('seats 2 players at 1/3 and 2/3 in Row 3', () => {
    const seats = computeBackbencherSeats(['p1', 'p2']);
    expect(seats.map((s) => ({ row: s.row, x: Number(s.xNorm.toFixed(3)) }))).toEqual([
      { row: 3, x: 0.333 },
      { row: 3, x: 0.667 },
    ]);
  });

  it('fills Row 3 -> Row 2 -> Row 1 for 9 players with even spacing', () => {
    const ids = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'];
    const seats = computeBackbencherSeats(ids);

    expect(seats).toHaveLength(9);
    expect(seats.slice(0, 3).map((s) => s.row)).toEqual([3, 3, 3]);
    expect(seats.slice(3, 6).map((s) => s.row)).toEqual([2, 2, 2]);
    expect(seats.slice(6, 9).map((s) => s.row)).toEqual([1, 1, 1]);

    // Row 3 has 3 players: [1/6, 1/2, 5/6]
    expect(seats[0]?.xNorm).toBeCloseTo(1 / 6);
    expect(seats[1]?.xNorm).toBeCloseTo(0.5);
    expect(seats[2]?.xNorm).toBeCloseTo(5 / 6);

    // Row 1 has 3 players: [1/6, 1/2, 5/6]
    expect(seats[6]?.xNorm).toBeCloseTo(1 / 6);
    expect(seats[7]?.xNorm).toBeCloseTo(0.5);
    expect(seats[8]?.xNorm).toBeCloseTo(5 / 6);
  });

  it('caps seat assignments at MAX_PLAYERS (9)', () => {
    const ids = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'];
    expect(computeBackbencherSeats(ids)).toHaveLength(9);
  });
});
