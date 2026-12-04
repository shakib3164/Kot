import { describe, expect, it } from 'vitest';
import { computeBackbencherSeats } from '../seating.js';

describe('computeBackbencherSeats', () => {
  it('returns empty array when no players are present', () => {
    expect(computeBackbencherSeats([])).toEqual([]);
  });

  it('seats 1 player centered in Row 3 (back row)', () => {
    expect(computeBackbencherSeats(['p1'])).toEqual([
      { playerId: 'p1', seatIndex: 0, row: 3, xNorm: 0.5 },
    ]);
  });

  it('seats 2 players at 1/3 and 2/3 in Row 3', () => {
    const seats = computeBackbencherSeats(['p1', 'p2']);
    expect(seats).toHaveLength(2);
    expect(seats[0]).toMatchObject({ playerId: 'p1', seatIndex: 0, row: 3 });
    expect(seats[1]).toMatchObject({ playerId: 'p2', seatIndex: 1, row: 3 });
    expect(seats[0]?.xNorm).toBeCloseTo(1 / 3, 5);
    expect(seats[1]?.xNorm).toBeCloseTo(2 / 3, 5);
  });

  it('fills Row 3 (3 seats) then Row 2 (1 centered seat) for 4 players', () => {
    const seats = computeBackbencherSeats(['p1', 'p2', 'p3', 'p4']);
    expect(seats.map((s) => [s.playerId, s.row])).toEqual([
      ['p1', 3],
      ['p2', 3],
      ['p3', 3],
      ['p4', 2],
    ]);
    expect(seats[0]?.xNorm).toBeCloseTo(1 / 6, 5);
    expect(seats[1]?.xNorm).toBeCloseTo(0.5, 5);
    expect(seats[2]?.xNorm).toBeCloseTo(5 / 6, 5);
    expect(seats[3]?.xNorm).toBeCloseTo(0.5, 5);
  });

  it('fills Row 3 -> Row 2 -> Row 1 for 8 players and caps at 8', () => {
    const ids = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'];
    const seats = computeBackbencherSeats(ids);
    expect(seats).toHaveLength(8);
    expect(seats.map((s) => s.row)).toEqual([3, 3, 3, 2, 2, 2, 1, 1]);
    expect(seats[6]?.xNorm).toBeCloseTo(1 / 3, 5);
    expect(seats[7]?.xNorm).toBeCloseTo(2 / 3, 5);
  });
});
