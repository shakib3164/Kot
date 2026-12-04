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
  readonly isPortrait: boolean;
  readonly stageWidth: number;
  readonly stageHeight: number;
}

export interface RowGeometry {
  readonly row: BenchRow;
  readonly deskY: number;
  readonly scale: number;
  readonly benchLeftX: number;
  readonly benchWidth: number;
}

export interface StageLayout {
  readonly isPortrait: boolean;
  readonly stageWidth: number;
  readonly stageHeight: number;
  readonly wallHeight: number;
  readonly teacherPos: { readonly x: number; readonly y: number };
  readonly boardRect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly rows: Readonly<Record<BenchRow, RowGeometry>>;
}

export const ROW_GEOMETRY: Readonly<Record<BenchRow, RowGeometry>> = {
  1: { row: 1, deskY: 585, scale: 0.86, benchLeftX: 460, benchWidth: 1000 },
  2: { row: 2, deskY: 758, scale: 0.94, benchLeftX: 360, benchWidth: 1200 },
  3: { row: 3, deskY: 945, scale: 1.02, benchLeftX: 260, benchWidth: 1400 },
};

export const DEFAULT_STAGE_LAYOUT: StageLayout = {
  isPortrait: false,
  stageWidth: STAGE_WIDTH,
  stageHeight: STAGE_HEIGHT,
  wallHeight: 440,
  teacherPos: TEACHER_POS,
  boardRect: { x: 430, y: 66, w: 1060, h: 290 },
  rows: ROW_GEOMETRY,
};

export function getStageLayout(isPortrait: boolean, stageHeight = STAGE_HEIGHT): StageLayout {
  if (!isPortrait) return DEFAULT_STAGE_LAYOUT;

  const h = Math.max(1080, stageHeight);
  const wallHeight = Math.round(h * 0.34);
  return {
    isPortrait: true,
    stageWidth: 1080,
    stageHeight: h,
    wallHeight,
    teacherPos: { x: 540, y: Math.round(wallHeight - 62) },
    boardRect: { x: 160, y: 54, w: 760, h: Math.max(200, wallHeight - 170) },
    rows: {
      1: { row: 1, deskY: Math.round(h * 0.52), scale: 0.72, benchLeftX: 140, benchWidth: 800 },
      2: { row: 2, deskY: Math.round(h * 0.69), scale: 0.78, benchLeftX: 100, benchWidth: 880 },
      3: { row: 3, deskY: Math.round(h * 0.86), scale: 0.84, benchLeftX: 60, benchWidth: 960 },
    },
  };
}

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
  const stageWidth = isPortrait ? 1080 : STAGE_WIDTH;
  const stageHeight = isPortrait ? Math.max(1080, Math.round(1080 * (safeH / safeW))) : STAGE_HEIGHT;
  const scale = isPortrait ? safeW / stageWidth : Math.min(safeW / stageWidth, safeH / stageHeight);
  const offsetX = (safeW - stageWidth * scale) / 2;
  const offsetY = (safeH - stageHeight * scale) / 2;

  return {
    dpr,
    backingWidth: Math.round(safeW * dpr),
    backingHeight: Math.round(safeH * dpr),
    scale,
    offsetX,
    offsetY,
    isPortrait,
    stageWidth,
    stageHeight,
  };
}

export function projectSeatToStage(
  row: BenchRow,
  xNorm: number,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): ProjectedSeat {
  const geom = layout.rows[row];
  return {
    x: geom.benchLeftX + geom.benchWidth * xNorm,
    y: geom.deskY,
    scale: geom.scale,
  };
}
