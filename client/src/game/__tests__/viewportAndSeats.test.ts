import { computeBackbencherSeats } from '@kot/shared';
import { describe, expect, it } from 'vitest';
import { getStudentAppearance } from '../rigs/rigAppearance';
import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  computeViewportTransform,
  projectSeatToStage,
} from '../viewport';

describe('1080p viewport & seat projection', () => {
  it('uses 1920x1080 logical stage and caps DPR at 2', () => {
    expect(STAGE_WIDTH).toBe(1920);
    expect(STAGE_HEIGHT).toBe(1080);

    const vp = computeViewportTransform(1920, 1080, 3.5);
    expect(vp.dpr).toBe(2);
    expect(vp.backingWidth).toBe(3840);
    expect(vp.backingHeight).toBe(2160);
    expect(vp.scale).toBe(1);
    expect(vp.offsetX).toBe(0);
    expect(vp.offsetY).toBe(0);
  });

  it('letterboxes cleanly on mobile landscape and narrow portrait without clipping', () => {
    const landscape = computeViewportTransform(844, 390, 2);
    expect(landscape.scale).toBeCloseTo(390 / 1080);
    expect(landscape.offsetX).toBeGreaterThan(0);
    expect(landscape.offsetY).toBeCloseTo(0);

    const portrait = computeViewportTransform(375, 667, 2);
    expect(portrait.scale).toBeCloseTo(375 / 1920);
    expect(portrait.offsetX).toBeCloseTo(0);
    expect(portrait.offsetY).toBeGreaterThan(0);
  });

  it('projects 8 backbencher seats from Row 3 forward with increasing depth scale', () => {
    const seats = computeBackbencherSeats(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']);
    const projected = seats.map((s) => ({
      row: s.row,
      ...projectSeatToStage(s.row, s.xNorm),
    }));

    expect(projected[0]?.row).toBe(3);
    expect(projected[0]?.scale).toBe(1.02);
    expect(projected[3]?.row).toBe(2);
    expect(projected[3]?.scale).toBe(0.94);
    expect(projected[6]?.row).toBe(1);
    expect(projected[6]?.scale).toBe(0.86);
    expect(projected[0]!.y).toBeGreaterThan(projected[3]!.y);
    expect(projected[3]!.y).toBeGreaterThan(projected[6]!.y);
  });

  it('produces deterministic rig appearance per playerId', () => {
    expect(getStudentAppearance('player-alpha')).toEqual(getStudentAppearance('player-alpha'));
  });
});
