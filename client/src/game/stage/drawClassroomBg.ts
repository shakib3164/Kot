import { STAGE_HEIGHT, STAGE_WIDTH } from '../viewport';

export function drawClassroomBg(ctx: CanvasRenderingContext2D, rageActive: boolean): void {
  // Warm plaster classroom wall (#F5F0E1)
  ctx.fillStyle = '#F5F0E1';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  // Subtle floor perspective zone
  ctx.fillStyle = '#E6DEC6';
  ctx.fillRect(0, 440, STAGE_WIDTH, STAGE_HEIGHT - 440);

  // Lower wooden wainscoting trim
  ctx.fillStyle = '#D5C7A3';
  ctx.fillRect(0, 422, STAGE_WIDTH, 18);
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(0, 418, STAGE_WIDTH, 6);

  // Left & right sunlit classroom windows
  drawWindow(ctx, 70, 82, 220, 270);
  drawWindow(ctx, STAGE_WIDTH - 290, 82, 220, 270);

  // Soft sunbeam diagonal wash
  ctx.save();
  ctx.fillStyle = rageActive ? 'rgba(214, 69, 69, 0.08)' : 'rgba(244, 211, 94, 0.11)';
  ctx.beginPath();
  ctx.moveTo(70, 352);
  ctx.lineTo(290, 352);
  ctx.lineTo(660, STAGE_HEIGHT);
  ctx.lineTo(180, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Classroom wall clock above right side of chalkboard
  drawWallClock(ctx, 1510, 128, 44);
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  ctx.fillStyle = '#D8EEF5';
  ctx.fillRect(x, y, w, h);

  // Window panes
  ctx.strokeStyle = '#FFFDF7';
  ctx.lineWidth = 6;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.45);
  ctx.lineTo(x + w, y + h * 0.45);
  ctx.stroke();
}

function drawWallClock(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#8B5A2B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#1F2421';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - r * 0.52);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + r * 0.42, cy + r * 0.18);
  ctx.stroke();
  ctx.restore();
}
