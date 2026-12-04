import type { ActiveProjectile, BenchRow } from '@kot/shared';
import { DEFAULT_STAGE_LAYOUT, projectSeatToStage, type StageLayout } from '../viewport';
import { drawItemSprite } from './drawItemSprite';

const APEX_BY_ROW: Readonly<Record<BenchRow, number>> = {
  1: 140,
  2: 185,
  3: 230,
};

export interface ArcSample {
  readonly x: number;
  readonly y: number;
  readonly u: number;
  readonly scale: number;
  readonly rotationRad: number;
}

export function sampleProjectileArc(
  proj: ActiveProjectile,
  serverNowMs: number,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): ArcSample {
  const start = projectSeatToStage(proj.row, proj.xNorm, layout);
  const x0 = start.x + 18;
  const y0 = start.y - 68 * start.scale;
  const x1 = layout.teacherPos.x;
  const y1 = layout.teacherPos.y - 64;

  const duration = Math.max(1, proj.impactAtMs - proj.launchedAtMs);
  const u = Math.min(1, Math.max(0, (serverNowMs - proj.launchedAtMs) / duration));
  const apex = APEX_BY_ROW[proj.row];

  const x = x0 + (x1 - x0) * u;
  const y = y0 + (y1 - y0) * u - 4 * apex * u * (1 - u);
  const scale = 1 - 0.22 * u;
  const rotationRad = u * Math.PI * (proj.tier === 'rare' ? 4.5 : 3.2);

  return { x, y, u, scale, rotationRad };
}

export function drawActiveProjectile(
  ctx: CanvasRenderingContext2D,
  proj: ActiveProjectile,
  serverNowMs: number,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): void {
  const sample = sampleProjectileArc(proj, serverNowMs, layout);
  if (sample.u >= 1) return;

  // Motion trail
  ctx.save();
  ctx.strokeStyle = proj.tier === 'rare' ? 'rgba(244, 211, 94, 0.55)' : 'rgba(255, 253, 247, 0.45)';
  ctx.lineWidth = proj.tier === 'rare' ? 6 : 4;
  ctx.lineCap = 'round';
  const prevSample = sampleProjectileArc(proj, serverNowMs - 45, layout);
  ctx.beginPath();
  ctx.moveTo(prevSample.x, prevSample.y);
  ctx.lineTo(sample.x, sample.y);
  ctx.stroke();
  ctx.restore();

  drawItemSprite(ctx, proj.itemId, sample.x, sample.y, sample.scale * 1.25, sample.rotationRad);
}
