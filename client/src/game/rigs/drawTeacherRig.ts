import type { TeacherState } from '@kot/shared';
import { TEACHER_POS } from '../viewport';

export interface TeacherRenderInput {
  readonly state: TeacherState;
  readonly rageActive: boolean;
  readonly animTimeMs: number;
  readonly hitUntilMs: number;
  readonly teacherPos?: { readonly x: number; readonly y: number };
  readonly scale?: number;
}

export function drawTeacherRig(ctx: CanvasRenderingContext2D, input: TeacherRenderInput): void {
  const { state, rageActive, animTimeMs, hitUntilMs, teacherPos = TEACHER_POS, scale = 1 } = input;
  const isHit = animTimeMs < hitUntilMs;
  const staggerX = isHit ? Math.sin(animTimeMs * 0.09) * 10 : 0;
  const staggerY = isHit ? -4 : 0;
  const skinColor = rageActive ? '#E88A78' : '#E7B991';
  const jacketColor = '#3A4A58';

  ctx.save();
  ctx.translate(teacherPos.x + staggerX, teacherPos.y + staggerY);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }

  // Subtle floor shadow
  ctx.fillStyle = 'rgba(31, 36, 33, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 86, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs / trousers
  ctx.fillStyle = '#252B31';
  ctx.fillRect(-26, 26, 20, 58);
  ctx.fillRect(6, 26, 20, 58);

  // Jacket torso
  ctx.fillStyle = jacketColor;
  ctx.strokeStyle = '#1F2421';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-42, -52, 84, 84, 16);
  ctx.fill();
  ctx.stroke();

  // Collar shirt
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(-14, -52);
  ctx.lineTo(14, -52);
  ctx.lineTo(0, -24);
  ctx.closePath();
  ctx.fill();

  if (state === 'WRITING') {
    // Back of head facing chalkboard
    const writeOffset = Math.sin(animTimeMs * 0.008) * 18;
    ctx.strokeStyle = jacketColor;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(38, -36);
    ctx.lineTo(66 + writeOffset * 0.4, -76 + Math.cos(animTimeMs * 0.012) * 8);
    ctx.stroke();

    // Chalk tip
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(62 + writeOffset * 0.4, -84 + Math.cos(animTimeMs * 0.012) * 8, 10, 6);

    ctx.fillStyle = '#2B2B2B';
    ctx.strokeStyle = '#1F2421';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -82, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Facing / glancing toward classroom
    const turnOffsetX = state === 'TELEGRAPH' ? 10 : state === 'FAKEOUT' ? -12 : 0;
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = '#1F2421';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(turnOffsetX, -82, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair cap
    ctx.fillStyle = '#2B2B2B';
    ctx.beginPath();
    ctx.arc(turnOffsetX, -90, 32, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();

    // Glasses & scanning pupils
    const scanX = state === 'WATCHING' ? Math.sin(animTimeMs * 0.005) * 4 : 0;
    ctx.strokeStyle = '#1F2421';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(turnOffsetX - 20, -88, 15, 11);
    ctx.strokeRect(turnOffsetX + 5, -88, 15, 11);
    ctx.beginPath();
    ctx.moveTo(turnOffsetX - 5, -83);
    ctx.lineTo(turnOffsetX + 5, -83);
    ctx.stroke();

    ctx.fillStyle = '#1F2421';
    ctx.beginPath();
    ctx.arc(turnOffsetX - 12 + scanX, -82, 3, 0, Math.PI * 2);
    ctx.arc(turnOffsetX + 12 + scanX, -82, 3, 0, Math.PI * 2);
    ctx.fill();

    // Angry brows in Rage Mode or Scolding
    if (rageActive || state === 'SCOLDING') {
      ctx.strokeStyle = '#982929';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(turnOffsetX - 20, -94);
      ctx.lineTo(turnOffsetX - 6, -90);
      ctx.moveTo(turnOffsetX + 20, -94);
      ctx.lineTo(turnOffsetX + 6, -90);
      ctx.stroke();
    }

    // Pointing arm when SCOLDING
    if (state === 'SCOLDING') {
      ctx.strokeStyle = jacketColor;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-40, -34);
      ctx.lineTo(-78, -10);
      ctx.stroke();
      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.arc(-82, -8, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Telegraph "!" warning spark
  if (state === 'TELEGRAPH') {
    ctx.fillStyle = '#F4D35E';
    ctx.strokeStyle = '#1F2421';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(46, -126, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1F2421';
    ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 46, -125);
  }

  // Rage steam puff
  if (rageActive) {
    const puffY = -128 - ((animTimeMs * 0.04) % 18);
    ctx.fillStyle = 'rgba(214, 69, 69, 0.55)';
    ctx.beginPath();
    ctx.arc(-34, puffY, 7, 0, Math.PI * 2);
    ctx.arc(34, puffY - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
