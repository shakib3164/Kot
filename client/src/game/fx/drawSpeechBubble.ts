import type { LanguageCode } from '@kot/shared';
import { translate } from '../../i18n';
import { TEACHER_POS } from '../viewport';

export function drawTeacherSpeechBubble(
  ctx: CanvasRenderingContext2D,
  bubbleKey: string | null,
  lang: LanguageCode,
  isScolding: boolean,
): void {
  if (!bubbleKey) return;
  const text = translate(lang, bubbleKey);

  ctx.save();
  ctx.font = 'bold 21px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  const boxW = 360;
  const boxH = 56;
  const bx = TEACHER_POS.x + 62;
  const by = TEACHER_POS.y - 148;

  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = isScolding ? '#D64545' : '#8B5A2B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  // Speech tail pointing toward teacher head
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(bx + 10, by + boxH - 12);
  ctx.lineTo(bx - 16, by + boxH + 6);
  ctx.lineTo(bx + 26, by + boxH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isScolding ? '#D64545' : '#1F2421';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + boxW / 2, by + boxH / 2 + 1);
  ctx.restore();
}
