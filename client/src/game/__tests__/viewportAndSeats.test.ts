import { computeBackbencherSeats } from '@kot/shared';
import { describe, expect, it } from 'vitest';
import { getStudentAppearance } from '../rigs/rigAppearance';
import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  computeViewportTransform,
  getStageLayout,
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

  it('fits 16:9 on landscape and adapts portrait stage dimensions so every seat stays visible', () => {
    const landscape = computeViewportTransform(844, 390, 2);
    expect(landscape.isPortrait).toBe(false);
    expect(landscape.stageWidth).toBe(1920);
    expect(landscape.stageHeight).toBe(1080);
    expect(landscape.scale).toBeCloseTo(390 / 1080);
    expect(landscape.offsetX).toBeGreaterThan(0);
    expect(landscape.offsetY).toBeCloseTo(0);

    const portrait = computeViewportTransform(375, 667, 2);
    expect(portrait.isPortrait).toBe(true);
    expect(portrait.stageWidth).toBe(1080);
    expect(portrait.stageHeight).toBeGreaterThan(1080);
    expect(portrait.scale).toBeCloseTo(375 / 1080);
    expect(portrait.offsetX).toBeCloseTo(0);
    expect(portrait.offsetY).toBeCloseTo(0, 0);
  });

  it('projects 8 backbencher seats from Row 3 forward with increasing depth scale', () => {
    const seats = computeBackbencherSeats(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']);
    const projected = seats.map((s) => ({
      row: s.row,
      ...projectSeatToStage(s.row, s.xNorm),
    }));

    expect(projected[0]?.row).toBe(3);
    expect(projected[0]?.scale).toBe(1.18);
    expect(projected[3]?.row).toBe(2);
    expect(projected[3]?.scale).toBe(1.08);
    expect(projected[6]?.row).toBe(1);
    expect(projected[6]?.scale).toBe(0.98);
    expect(projected[0]!.y).toBeGreaterThan(projected[3]!.y);
    expect(projected[3]!.y).toBeGreaterThan(projected[6]!.y);
  });

  it('keeps all 9 seats within portrait stage bounds without side clipping', () => {
    const layout = getStageLayout(true, 1920);
    const seats = computeBackbencherSeats(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9']);
    for (const s of seats) {
      const pos = projectSeatToStage(s.row, s.xNorm, layout);
      expect(pos.x).toBeGreaterThan(100);
      expect(pos.x).toBeLessThan(layout.stageWidth - 100);
      expect(pos.y).toBeLessThan(layout.stageHeight);
    }
  });

  it('produces deterministic rig appearance per playerId', () => {
    expect(getStudentAppearance('player-alpha')).toEqual(getStudentAppearance('player-alpha'));
  });
});
