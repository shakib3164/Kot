import { DEFAULT_STAGE_LAYOUT, type StageLayout } from '../viewport';

export function drawClassroomBg(
  ctx: CanvasRenderingContext2D,
  rageActive: boolean,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): void {
  const { stageWidth, stageHeight, wallHeight, isPortrait } = layout;

  // Warm plaster classroom wall (#F5F0E1)
  ctx.fillStyle = '#F5F0E1';
  ctx.fillRect(0, 0, stageWidth, stageHeight);

  // Subtle floor perspective zone
  ctx.fillStyle = '#E6DEC6';
  ctx.fillRect(0, wallHeight, stageWidth, stageHeight - wallHeight);

  // Lower wooden wainscoting trim
  ctx.fillStyle = '#D5C7A3';
  ctx.fillRect(0, wallHeight - 18, stageWidth, 18);
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(0, wallHeight - 22, stageWidth, 6);

  // Left & right sunlit classroom windows
  const winW = isPortrait ? 104 : 220;
  const winH = isPortrait ? 190 : 270;
  const winX = isPortrait ? 24 : 70;
  const winY = isPortrait ? 68 : 82;
  drawWindow(ctx, winX, winY, winW, winH);
  drawWindow(ctx, stageWidth - winX - winW, winY, winW, winH);

  // Soft sunbeam diagonal wash
  ctx.save();
  ctx.fillStyle = rageActive ? 'rgba(214, 69, 69, 0.08)' : 'rgba(244, 211, 94, 0.11)';
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.lineTo(winX + winW + 370, stageHeight);
  ctx.lineTo(winX + 110, stageHeight);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Classroom wall clock
  if (isPortrait) {
    drawWallClock(ctx, stageWidth - 76, winY + winH + 46, 32);
  } else {
    drawWallClock(ctx, 1510, 128, 44);
  }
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
