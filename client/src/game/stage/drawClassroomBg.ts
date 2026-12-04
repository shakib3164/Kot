import { STAGE_HEIGHT, STAGE_WIDTH } from '../viewport';

export function drawClassroomBg(ctx: CanvasRenderingContext2D, rageActive: boolean): void {
  // Warm cream plaster wall
  ctx.fillStyle = rageActive ? '#F4E4DC' : '#F5F0E1';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  // Subtle classroom floor perspective strip
  ctx.fillStyle = '#E6D9BE';
  ctx.fillRect(0, 290, STAGE_WIDTH, STAGE_HEIGHT - 290);

  // Wooden wainscoting trim along front wall
  ctx.fillStyle = '#D5C39F';
  ctx.fillRect(0, 250, STAGE_WIDTH, 42);
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(0, 248, STAGE_WIDTH, 5);
  ctx.fillRect(0, 290, STAGE_WIDTH, 4);

  // Left classroom window with warm sunbeam
  ctx.fillStyle = '#DCEEF2';
  ctx.strokeStyle = '#8B5A2B';
  ctx.lineWidth = 6;
  ctx.fillRect(42, 42, 130, 175);
  ctx.strokeRect(42, 42, 130, 175);
  ctx.beginPath();
  ctx.moveTo(107, 42);
  ctx.lineTo(107, 217);
  ctx.moveTo(42, 128);
  ctx.lineTo(172, 128);
  ctx.stroke();

  // Soft diagonal sunbeam
  ctx.save();
  ctx.fillStyle = 'rgba(244, 211, 94, 0.10)';
  ctx.beginPath();
  ctx.moveTo(42, 217);
  ctx.lineTo(172, 217);
  ctx.lineTo(420, STAGE_HEIGHT);
  ctx.lineTo(110, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right wall noticeboard & wall clock
  ctx.fillStyle = '#C99B66';
  ctx.strokeStyle = '#8B5A2B';
  ctx.lineWidth = 5;
  ctx.fillRect(1085, 65, 155, 135);
  ctx.strokeRect(1085, 65, 155, 135);

  // Pinned paper notes
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(1102, 82, 52, 64);
  ctx.fillStyle = '#F4D35E';
  ctx.fillRect(1168, 92, 54, 48);

  // Wall clock above chalkboard right
  ctx.beginPath();
  ctx.arc(1020, 72, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#8B5A2B';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1020, 72);
  ctx.lineTo(1020, 56);
  ctx.moveTo(1020, 72);
  ctx.lineTo(1033, 76);
  ctx.strokeStyle = '#1F2421';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}
