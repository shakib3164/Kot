import type { BenchRow } from '@kot/shared';

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;
export const MAX_CANVAS_DPR = 2;

export const TEACHER_POS = { x: 960, y: 352 } as const;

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
  readonly deskY: number;
  readonly scale: number;
  readonly benchLeftX: number;
  readonly benchWidth: number;
}

export const ROW_GEOMETRY: Readonly<Record<BenchRow, RowGeometry>> = {
  1: { row: 1, deskY: 585, scale: 0.86, benchLeftX: 460, benchWidth: 1000 },
  2: { row: 2, deskY: 758, scale: 0.94, benchLeftX: 360, benchWidth: 1200 },
  3: { row: 3, deskY: 945, scale: 1.02, benchLeftX: 260, benchWidth: 1400 },
};

export interface ProjectedSeat {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

export function computeViewportTransform(
  cssWidth: number,
  cssHeight: number,
  devicePixelRatio = 1,
): ViewportTransform {
  const safeW = Math.max(1, cssWidth);
  const safeH = Math.max(1, cssHeight);
  const dpr = Math.min(Math.max(devicePixelRatio || 1, 1), MAX_CANVAS_DPR);
  const isPortrait = safeH > safeW;
  const scale = isPortrait
    ? Math.max(safeW / STAGE_WIDTH, safeH / STAGE_HEIGHT)
    : Math.min(safeW / STAGE_WIDTH, safeH / STAGE_HEIGHT);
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

export function projectSeatToStage(row: BenchRow, xNorm: number): ProjectedSeat {
  const geom = ROW_GEOMETRY[row];
  return {
    x: geom.benchLeftX + geom.benchWidth * xNorm,
    y: geom.deskY,
    scale: geom.scale,
  };
}
