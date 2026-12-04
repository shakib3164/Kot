import type { BenchRow } from '@kot/shared';
import { ROW_GEOMETRY } from '../viewport';

export function drawTeacherDesk(ctx: CanvasRenderingContext2D): void {
  const dx = 480;
  const dy = 248;
  const dw = 320;
  const dh = 44;

  ctx.fillStyle = '#8B5A2B';
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 6);
  ctx.fill();

  ctx.fillStyle = '#A46B39';
  ctx.fillRect(dx + 6, dy + 4, dw - 12, 12);

  // Stack of textbooks on teacher desk
  ctx.fillStyle = '#2E8B57';
  ctx.fillRect(dx + 22, dy - 10, 44, 10);
  ctx.fillStyle = '#D64545';
  ctx.fillRect(dx + 26, dy - 18, 38, 8);
}

export function drawBenchRowBack(ctx: CanvasRenderingContext2D, row: BenchRow): void {
  const geom = ROW_GEOMETRY[row];
  const benchY = geom.seatY + 10 * geom.scale;
  const benchH = 14 * geom.scale;

  ctx.fillStyle = '#7C4D25';
  ctx.beginPath();
  ctx.roundRect(geom.deskLeftX - 18, benchY, geom.deskWidth + 36, benchH, 4);
  ctx.fill();
}

export function drawBenchRowFront(ctx: CanvasRenderingContext2D, row: BenchRow): void {
  const geom = ROW_GEOMETRY[row];
  const topY = geom.seatY + 14 * geom.scale;
  const deskH = 34 * geom.scale;
  const left = geom.deskLeftX - 24;
  const width = geom.deskWidth + 48;

  // Desk legs
  ctx.fillStyle = '#5E3818';
  ctx.fillRect(left + 20, topY + deskH, 14, 22 * geom.scale);
  ctx.fillRect(left + width - 34, topY + deskH, 14, 22 * geom.scale);

  // Desk front panel
  ctx.fillStyle = '#7C4D25';
  ctx.beginPath();
  ctx.roundRect(left, topY, width, deskH, 5);
  ctx.fill();

  // Varnished desk top bevel
  ctx.fillStyle = '#A46B39';
  ctx.beginPath();
  ctx.roundRect(left - 4, topY - 4, width + 8, 12 * geom.scale, 4);
  ctx.fill();

  // Subtle vertical segment dividers for 3-seat desk visual clarity
  ctx.strokeStyle = 'rgba(94, 56, 24, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(geom.deskLeftX + geom.deskWidth / 3, topY + 2);
  ctx.lineTo(geom.deskLeftX + geom.deskWidth / 3, topY + deskH - 2);
  ctx.moveTo(geom.deskLeftX + (geom.deskWidth * 2) / 3, topY + 2);
  ctx.lineTo(geom.deskLeftX + (geom.deskWidth * 2) / 3, topY + deskH - 2);
  ctx.stroke();
}
