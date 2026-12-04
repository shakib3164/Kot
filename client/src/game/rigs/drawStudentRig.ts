import { getItemSpec, type PlayerPublicState } from '@kot/shared';
import { getStudentAppearance, type StudentAppearance } from './rigAppearance';

export interface StudentRenderInput {
  readonly player: PlayerPublicState;
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly isLocal: boolean;
  readonly serverNowMs: number;
  readonly animTimeMs: number;
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number, x2: number, y2: number,
  width: number, color: string,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawHair(
  ctx: CanvasRenderingContext2D,
  app: StudentAppearance,
  headY: number,
): void {
  ctx.fillStyle = app.hairColor;
  ctx.beginPath();
  ctx.arc(0, headY - 6, 26, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();

  if (app.hairStyle === 1 || app.hairStyle === 4) {
    // Side fringe
    ctx.beginPath();
    ctx.ellipse(-10, headY - 14, 16, 8, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (app.hairStyle === 2 || app.hairStyle === 5) {
    // Ponytail / twin puffs
    ctx.beginPath();
    ctx.arc(-24, headY - 4, 10, 0, Math.PI * 2);
    if (app.hairStyle === 5) ctx.arc(24, headY - 4, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  if (app.hasRibbon) {
    ctx.fillStyle = '#D64545';
    ctx.beginPath();
    ctx.arc(-20, headY - 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawStudentRig(ctx: CanvasRenderingContext2D, input: StudentRenderInput): void {
  const { player, x, y, scale, isLocal, serverNowMs, animTimeMs } = input;
  const app = getStudentAppearance(player.id);

  let chargeProgress = 0;
  if (player.poseState === 'CHARGING' && player.chargeStartedAtMs !== null) {
    chargeProgress = Math.min(1, Math.max(0, (serverNowMs - player.chargeStartedAtMs) / player.requiredChargeMs));
  }

  const tremorX = player.poseState === 'CHARGING' && chargeProgress >= 0.75
    ? Math.sin(animTimeMs * 0.08) * 2.4
    : 0;
  const standOffsetY = player.poseState === 'CAUGHT' ? -44 : 0;
  const breathY = player.poseState === 'IDLE' ? Math.sin(animTimeMs * 0.004 + player.seatIndex) * 2 : 0;
  const leanRad =
    player.poseState === 'CHARGING'
      ? -0.22 * chargeProgress
      : player.poseState === 'THROWING'
        ? 0.2
        : 0;

  ctx.save();
  ctx.translate(x + tremorX, y + standOffsetY + breathY);
  ctx.scale(scale, scale);

  // Local student highlight halo
  if (isLocal) {
    ctx.fillStyle = 'rgba(244, 211, 94, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, -14, 48, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.rotate(leanRad);

  // Uniformed torso
  ctx.fillStyle = app.shirtColor;
  ctx.strokeStyle = '#1F2421';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-24, -46, 48, 56, 12);
  ctx.fill();
  ctx.stroke();

  // School tie
  ctx.fillStyle = app.tieColor;
  ctx.beginPath();
  ctx.moveTo(-4, -42);
  ctx.lineTo(4, -42);
  ctx.lineTo(6, -14);
  ctx.lineTo(0, -8);
  ctx.lineTo(-6, -14);
  ctx.closePath();
  ctx.fill();

  // Head & neck
  const headY = -72;
  ctx.fillStyle = app.skinColor;
  ctx.fillRect(-7, -54, 14, 12);
  ctx.beginPath();
  ctx.arc(0, headY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawHair(ctx, app, headY);

  // Eyes & expression
  ctx.fillStyle = '#1F2421';
  if (player.poseState === 'CAUGHT') {
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(-8, headY - 2, 5, 0, Math.PI * 2);
    ctx.arc(8, headY - 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1F2421';
    ctx.beginPath();
    ctx.arc(-8, headY - 2, 2, 0, Math.PI * 2);
    ctx.arc(8, headY - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    // Shocked O mouth
    ctx.beginPath();
    ctx.arc(0, headY + 10, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-8, headY - 2, 3, 0, Math.PI * 2);
    ctx.arc(8, headY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (app.hasGlasses) {
    ctx.strokeStyle = '#1F2421';
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, headY - 7, 11, 9);
    ctx.strokeRect(3, headY - 7, 11, 9);
  }

  // Arms by poseState
  if (player.poseState === 'CAUGHT') {
    // Holding both ears (kan dhora)
    drawLimb(ctx, -22, -38, -32, -56, 10, app.shirtColor);
    drawLimb(ctx, -32, -56, -24, headY + 2, 8, app.skinColor);
    drawLimb(ctx, 22, -38, 32, -56, 10, app.shirtColor);
    drawLimb(ctx, 32, -56, 24, headY + 2, 8, app.skinColor);
  } else if (player.poseState === 'CHARGING') {
    drawLimb(ctx, -20, -36, -12, -10, 10, app.shirtColor);
    const armAngle = -Math.PI * 0.45 - chargeProgress * 0.7;
    const elbowX = 24 + Math.cos(armAngle) * 22;
    const elbowY = -38 + Math.sin(armAngle) * 22;
    const handX = elbowX + Math.cos(armAngle - 0.5) * 22;
    const handY = elbowY + Math.sin(armAngle - 0.5) * 22;
    drawLimb(ctx, 22, -38, elbowX, elbowY, 10, app.shirtColor);
    drawLimb(ctx, elbowX, elbowY, handX, handY, 8, app.skinColor);

    // Readiness ring & held item marker
    const isRare = getItemSpec(player.nextItemId).tier === 'rare';
    ctx.strokeStyle = chargeProgress >= 0.75 ? '#F4D35E' : '#2E8B57';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handX, handY, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chargeProgress);
    ctx.stroke();

    ctx.fillStyle = isRare ? '#F4D35E' : '#FFFDF7';
    ctx.strokeStyle = '#1F2421';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(handX, handY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (player.poseState === 'THROWING') {
    drawLimb(ctx, -20, -36, -10, -10, 10, app.shirtColor);
    drawLimb(ctx, 22, -38, 34, -64, 10, app.shirtColor);
    drawLimb(ctx, 34, -64, 18, -86, 8, app.skinColor);
  } else {
    // Idle writing in notebook
    const scribble = Math.sin(animTimeMs * 0.01 + player.seatIndex) * 3;
    drawLimb(ctx, -20, -36, -12, -8, 10, app.shirtColor);
    drawLimb(ctx, 20, -36, 12 + scribble, -8, 10, app.shirtColor);
  }

  ctx.restore();
  ctx.restore();
}

export function drawStudentDeskProps(
  ctx: CanvasRenderingContext2D,
  player: PlayerPublicState,
  x: number,
  y: number,
  scale: number,
  isLocal: boolean,
  isPortrait = false,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Open notebook on desk
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#8B5A2B';
  ctx.lineWidth = 2;
  ctx.fillRect(-26, 4, 34, 16);
  ctx.strokeRect(-26, 4, 34, 16);

  // Next item badge beside notebook
  if (player.poseState === 'IDLE') {
    const isRare = getItemSpec(player.nextItemId).tier === 'rare';
    ctx.fillStyle = isRare ? '#F4D35E' : '#E4DEC9';
    ctx.strokeStyle = '#1F2421';
    ctx.beginPath();
    ctx.arc(20, 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Nameplate + score pill below desk top
  const label = `${player.name} (${player.score})`;
  const fontSize = isPortrait ? 24 : 19;
  const pillH = isPortrait ? 38 : 30;
  ctx.font = `bold ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const textW = ctx.measureText(label).width;
  const pillW = Math.max(isPortrait ? 124 : 104, textW + 28);
  ctx.fillStyle = player.poseState === 'CAUGHT' ? '#D64545' : isLocal ? '#F4D35E' : '#1E3A2F';
  ctx.strokeStyle = '#8B5A2B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-pillW / 2, 34, pillW, pillH, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isLocal && player.poseState !== 'CAUGHT' ? '#1F2421' : '#FFFDF7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 34 + pillH / 2 + 1);

  ctx.restore();
}
