import type { TeacherState } from '@kot/shared';

const BOARD_X = 430;
const BOARD_Y = 66;
const BOARD_W = 1060;
const BOARD_H = 290;

export function drawChalkboard(
  ctx: CanvasRenderingContext2D,
  teacherState: TeacherState,
  rageActive: boolean,
  timeMs: number,
): void {
  ctx.save();

  // Wooden frame (#8B5A2B)
  ctx.fillStyle = '#8B5A2B';
  ctx.beginPath();
  ctx.roundRect(BOARD_X - 18, BOARD_Y - 18, BOARD_W + 36, BOARD_H + 36, 14);
  ctx.fill();

  // Slate green board gradient (#1E3A2F -> #244738)
  const grad = ctx.createLinearGradient(BOARD_X, BOARD_Y, BOARD_X, BOARD_Y + BOARD_H);
  grad.addColorStop(0, '#1E3A2F');
  grad.addColorStop(1, '#244738');
  ctx.fillStyle = grad;
  ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, BOARD_H);

  // Subtle chalk dust smudge
  ctx.fillStyle = 'rgba(255, 253, 247, 0.04)';
  ctx.fillRect(BOARD_X + 60, BOARD_Y + 40, 340, 120);
  ctx.fillRect(BOARD_X + 580, BOARD_Y + 90, 360, 110);

  // Danger / Rage header strip when watching or scolding
  if (teacherState === 'WATCHING' || teacherState === 'SCOLDING') {
    ctx.fillStyle = 'rgba(214, 69, 69, 0.25)';
    ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, 24);
  } else if (rageActive) {
    ctx.fillStyle = 'rgba(214, 69, 69, 0.12)';
    ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, 14);
  }

  // Chalk equations & progressive writing line
  ctx.fillStyle = 'rgba(248, 246, 236, 0.72)';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('a² + b² = c²', BOARD_X + 48, BOARD_Y + 72);
  ctx.fillText('F = m × a', BOARD_X + 48, BOARD_Y + 124);
  ctx.fillText('∫ (2x + 3) dx = x² + 3x + C', BOARD_X + 48, BOARD_Y + 178);

  const cycle = (timeMs / 1000) % 4;
  const activeStrokeLen = teacherState === 'WRITING' ? Math.min(220, cycle * 65) : 180;
  ctx.strokeStyle = 'rgba(248, 246, 236, 0.65)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(BOARD_X + 580, BOARD_Y + 120);
  ctx.lineTo(BOARD_X + 580 + activeStrokeLen, BOARD_Y + 120);
  ctx.stroke();

  // Chalk ledge & chalk sticks
  ctx.fillStyle = '#7C4D25';
  ctx.fillRect(BOARD_X - 10, BOARD_Y + BOARD_H + 10, BOARD_W + 20, 16);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(BOARD_X + 140, BOARD_Y + BOARD_H + 2, 36, 8);
  ctx.fillStyle = '#F4D35E';
  ctx.fillRect(BOARD_X + 190, BOARD_Y + BOARD_H + 2, 30, 8);

  ctx.restore();
}
