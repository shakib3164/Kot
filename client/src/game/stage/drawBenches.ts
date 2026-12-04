import type { BenchRow } from '@kot/shared';
import { DEFAULT_STAGE_LAYOUT, type StageLayout } from '../viewport';

export function drawBenchBack(
  ctx: CanvasRenderingContext2D,
  row: BenchRow,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): void {
  const { deskY, scale, benchLeftX, benchWidth } = layout.rows[row];
  const backH = Math.round(30 * scale);
  const backY = deskY + Math.round(18 * scale);

  ctx.save();
  ctx.fillStyle = '#7C4D25';
  ctx.beginPath();
  ctx.roundRect(benchLeftX - 24, backY, benchWidth + 48, backH, 6);
  ctx.fill();
  ctx.restore();
}

export function drawBenchFront(
  ctx: CanvasRenderingContext2D,
  row: BenchRow,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): void {
  const { deskY, scale, benchLeftX, benchWidth } = layout.rows[row];
  const topH = Math.round(28 * scale);
  const frontH = Math.round(74 * scale);
  const x = benchLeftX - 28;
  const w = benchWidth + 56;

  ctx.save();
  // Desk front apron (#A46B39)
  ctx.fillStyle = '#A46B39';
  ctx.beginPath();
  ctx.roundRect(x, deskY + topH - 4, w, frontH, [0, 0, 10, 10]);
  ctx.fill();

  // Desk dark wood bottom trim (#7C4D25)
  ctx.fillStyle = '#7C4D25';
  ctx.fillRect(x, deskY + topH + frontH - 12, w, 10);

  // Desk top surface with highlight bevel
  ctx.fillStyle = '#BA7D48';
  ctx.strokeStyle = '#7C4D25';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 8, deskY, w + 16, topH, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle vertical dividers between 3 desk sections
  ctx.strokeStyle = 'rgba(124, 77, 37, 0.35)';
  ctx.lineWidth = 2;
  for (const frac of [1 / 3, 2 / 3]) {
    const divX = benchLeftX + benchWidth * frac;
    ctx.beginPath();
    ctx.moveTo(divX, deskY + topH);
    ctx.lineTo(divX, deskY + topH + frontH - 12);
    ctx.stroke();
  }
  ctx.restore();
}
