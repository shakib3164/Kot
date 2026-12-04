import type { TeacherState } from '@kot/shared';

export function drawChalkboard(
  ctx: CanvasRenderingContext2D,
  teacherState: TeacherState,
  timeMs: number,
  rageActive: boolean,
): void {
  const bx = 260;
  const by = 28;
  const bw = 720;
  const bh = 212;

  // Outer wooden frame
  ctx.fillStyle = '#8B5A2B';
  ctx.beginPath();
  ctx.roundRect(bx - 12, by - 12, bw + 24, bh + 24, 8);
  ctx.fill();

  // Slate-green chalkboard surface
  const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
  grad.addColorStop(0, '#1E3A2F');
  grad.addColorStop(1, '#244738');
  ctx.fillStyle = grad;
  ctx.fillRect(bx, by, bw, bh);

  // Danger red top trim when WATCHING or SCOLDING
  if (teacherState === 'WATCHING' || teacherState === 'SCOLDING') {
    ctx.fillStyle = 'rgba(214, 69, 69, 0.22)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#D64545';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
  }

  // Chalk equations & doodles
  ctx.save();
  ctx.fillStyle = 'rgba(248, 246, 236, 0.78)';
  ctx.strokeStyle = 'rgba(248, 246, 236, 0.65)';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('E = mc²   a² + b² = c²', bx + 28, by + 44);
  ctx.font = '16px monospace';
  ctx.fillText('∫ f(x) dx = F(b) - F(a)', bx + 32, by + 84);

  // Animated progressive chalk line while WRITING
  const writeProgress = teacherState === 'WRITING' ? ((timeMs % 3200) / 3200) : 1;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bx + 36, by + 124);
  ctx.lineTo(bx + 36 + 210 * writeProgress, by + 124);
  ctx.stroke();

  if (rageActive) {
    ctx.fillStyle = 'rgba(244, 211, 94, 0.9)';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SILENCE IN CLASS!', bx + 460, by + 50);
  } else {
    ctx.fillStyle = 'rgba(248, 246, 236, 0.55)';
    ctx.font = '15px monospace';
    ctx.fillText('HOMEWORK: Q1 - Q12', bx + 470, by + 44);
  }

  // Chalk ledge & chalk sticks
  ctx.fillStyle = '#7C4D25';
  ctx.fillRect(bx - 12, by + bh + 4, bw + 24, 12);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(bx + 60, by + bh, 26, 5);
  ctx.fillStyle = '#F4D35E';
  ctx.fillRect(bx + 98, by + bh, 20, 5);
  ctx.restore();
}
