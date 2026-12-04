import type { TeacherState } from '@kot/shared';
import { DEFAULT_STAGE_LAYOUT, type StageLayout } from '../viewport';

export function drawChalkboard(
  ctx: CanvasRenderingContext2D,
  teacherState: TeacherState,
  rageActive: boolean,
  timeMs: number,
  layout: StageLayout = DEFAULT_STAGE_LAYOUT,
): void {
  const { x: boardX, y: boardY, w: boardW, h: boardH } = layout.boardRect;
  ctx.save();

  // Wooden frame (#8B5A2B)
  ctx.fillStyle = '#8B5A2B';
  ctx.beginPath();
  ctx.roundRect(boardX - 18, boardY - 18, boardW + 36, boardH + 36, 14);
  ctx.fill();

  // Slate green board gradient (#1E3A2F -> #244738)
  const grad = ctx.createLinearGradient(boardX, boardY, boardX, boardY + boardH);
  grad.addColorStop(0, '#1E3A2F');
  grad.addColorStop(1, '#244738');
  ctx.fillStyle = grad;
  ctx.fillRect(boardX, boardY, boardW, boardH);

  // Subtle chalk dust smudge
  ctx.fillStyle = 'rgba(255, 253, 247, 0.04)';
  ctx.fillRect(boardX + 48, boardY + 36, Math.round(boardW * 0.32), 110);
  ctx.fillRect(boardX + Math.round(boardW * 0.54), boardY + 84, Math.round(boardW * 0.34), 100);

  // Danger / Rage header strip when watching or scolding
  if (teacherState === 'WATCHING' || teacherState === 'SCOLDING') {
    ctx.fillStyle = 'rgba(214, 69, 69, 0.25)';
    ctx.fillRect(boardX, boardY, boardW, 24);
  } else if (rageActive) {
    ctx.fillStyle = 'rgba(214, 69, 69, 0.12)';
    ctx.fillRect(boardX, boardY, boardW, 14);
  }

  // Chalk equations & progressive writing line
  ctx.fillStyle = 'rgba(248, 246, 236, 0.72)';
  ctx.font = layout.isPortrait
    ? 'bold 22px "Plus Jakarta Sans", sans-serif'
    : 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('a² + b² = c²', boardX + 36, boardY + 68);
  ctx.fillText('F = m × a', boardX + 36, boardY + 116);
  ctx.fillText('∫ (2x + 3) dx = x² + 3x + C', boardX + 36, boardY + 166);

  const cycle = (timeMs / 1000) % 4;
  const maxStroke = layout.isPortrait ? 160 : 220;
  const activeStrokeLen = teacherState === 'WRITING' ? Math.min(maxStroke, cycle * 65) : maxStroke - 40;
  const strokeStartX = boardX + Math.round(boardW * 0.56);
  ctx.strokeStyle = 'rgba(248, 246, 236, 0.65)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(strokeStartX, boardY + 116);
  ctx.lineTo(strokeStartX + activeStrokeLen, boardY + 116);
  ctx.stroke();

  // Chalk ledge & chalk sticks
  ctx.fillStyle = '#7C4D25';
  ctx.fillRect(boardX - 10, boardY + boardH + 10, boardW + 20, 16);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(boardX + 110, boardY + boardH + 2, 36, 8);
  ctx.fillStyle = '#F4D35E';
  ctx.fillRect(boardX + 160, boardY + boardH + 2, 30, 8);

  ctx.restore();
}
