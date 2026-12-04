import type { BenchRow } from '@kot/shared';

export const STAGE_WIDTH = 1280 as const;
export const STAGE_HEIGHT = 720 as const;
export const MAX_CANVAS_DPR = 2 as const;

export interface ViewportTransform {
  readonly dpr: number;
  readonly backingWidth: number;
  readonly backingHeight: number;
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

export interface RowGeometry {
  readonly row: BenchRow;
  readonly seatY: number;
  readonly deskLeftX: number;
  readonly deskWidth: number;
  readonly scale: number;
}

export const ROW_GEOMETRY: Readonly<Record<BenchRow, RowGeometry>> = {
  1: { row: 1, seatY: 390, deskLeftX: 250, deskWidth: 780, scale: 0.86 },
  2: { row: 2, seatY: 505, deskLeftX: 210, deskWidth: 860, scale: 0.94 },
  3: { row: 3, seatY: 630, deskLeftX: 165, deskWidth: 950, scale: 1.02 },
};

export const TEACHER_STAGE_POS = { x: 640, y: 235 } as const;

export function computeViewportTransform(
  cssWidth: number,
  cssHeight: number,
  rawDpr = 1,
): ViewportTransform {
  const safeW = Math.max(1, cssWidth);
  const safeH = Math.max(1, cssHeight);
  const dpr = Math.min(Math.max(rawDpr || 1, 1), MAX_CANVAS_DPR);
  const scale = Math.min(safeW / STAGE_WIDTH, safeH / STAGE_HEIGHT);
  const offsetX = (safeW - STAGE_WIDTH * scale) / 2;
  const offsetY = (safeH - STAGE_HEIGHT * scale) / 2;

  return {
    dpr,
    backingWidth: Math.round(safeW * dpr),
    backingHeight: Math.round(safeH * dpr),
    scale,
    offsetX,
    offsetY,
  };
}

export interface SeatCanvasPoint {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

export function projectSeatToCanvas(row: BenchRow, xNorm: number): SeatCanvasPoint {
  const geom = ROW_GEOMETRY[row];
  const clampedNorm = Math.min(1, Math.max(0, xNorm));
  return {
    x: geom.deskLeftX + clampedNorm * geom.deskWidth,
    y: geom.seatY,
    scale: geom.scale,
  };
}
