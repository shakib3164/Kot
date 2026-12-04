import type { ItemId } from '@kot/shared';

export const MAX_PARTICLES = 48;
export const MAX_DECALS = 12;
export const MAX_POPUPS = 16;

export interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  bornAtMs: number;
  lifeMs: number;
  isStar: boolean;
}

export interface DecalSlot {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  color: string;
  bornAtMs: number;
  lifeMs: number;
}

export interface ScorePopupSlot {
  active: boolean;
  x: number;
  y: number;
  text: string;
  color: string;
  bornAtMs: number;
  lifeMs: number;
}

export class ImpactEffectsPool {
  readonly particles: ParticleSlot[] = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, radius: 5, color: '#F4D35E',
    bornAtMs: 0, lifeMs: 600, isStar: false,
  }));

  readonly decals: DecalSlot[] = Array.from({ length: MAX_DECALS }, () => ({
    active: false, x: 0, y: 0, radius: 22, color: '#F4D35E', bornAtMs: 0, lifeMs: 6000,
  }));

  readonly popups: ScorePopupSlot[] = Array.from({ length: MAX_POPUPS }, () => ({
    active: false, x: 0, y: 0, text: '+1', color: '#2E8B57', bornAtMs: 0, lifeMs: 1100,
  }));

  private particleCursor = 0;
  private decalCursor = 0;
  private popupCursor = 0;

  spawnImpact(itemId: ItemId, x: number, y: number, nowMs: number): void {
    const isEgg = itemId === 'egg';
    const isWater = itemId === 'water_balloon' || itemId === 'water_bottle';
    const isBrick = itemId === 'full_brick' || itemId === 'brick_chunk';
    const color = isEgg ? '#F4D35E' : isWater ? '#3DA5D9' : isBrick ? '#B94A38' : '#FFFDF7';

    // Spawn 6 comic particles (stars + droplets/dust)
    for (let i = 0; i < 6; i++) {
      const slot = this.particles[this.particleCursor]!;
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const angle = (Math.PI * 2 * i) / 6 + 0.3;
      const speed = 2.2 + (i % 3) * 1.4;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = Math.sin(angle) * speed - 1.5;
      slot.radius = i % 2 === 0 ? 11 : 6;
      slot.color = i % 2 === 0 ? '#F4D35E' : color;
      slot.bornAtMs = nowMs;
      slot.lifeMs = 550;
      slot.isStar = i % 2 === 0;
    }

    if (isEgg || isWater || itemId === 'chalk_piece' || isBrick) {
      const decal = this.decals[this.decalCursor]!;
      this.decalCursor = (this.decalCursor + 1) % MAX_DECALS;
      decal.active = true;
      decal.x = x + ((this.decalCursor % 3) - 1) * 28;
      decal.y = y - 10;
      decal.radius = isEgg ? 26 : isWater ? 32 : 20;
      decal.color = isEgg ? 'rgba(244, 211, 94, 0.72)' : isWater ? 'rgba(61, 165, 217, 0.55)' : 'rgba(255, 253, 247, 0.35)';
      decal.bornAtMs = nowMs;
      decal.lifeMs = 6000;
    }
  }

  spawnPopup(x: number, y: number, text: string, color: string, nowMs: number): void {
    const slot = this.popups[this.popupCursor]!;
    this.popupCursor = (this.popupCursor + 1) % MAX_POPUPS;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.text = text;
    slot.color = color;
    slot.bornAtMs = nowMs;
    slot.lifeMs = 1100;
  }

  render(ctx: CanvasRenderingContext2D, nowMs: number): void {
    for (const decal of this.decals) {
      if (!decal.active) continue;
      const age = nowMs - decal.bornAtMs;
      if (age >= decal.lifeMs) { decal.active = false; continue; }
      const alpha = Math.max(0, 1 - age / decal.lifeMs);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = decal.color;
      ctx.beginPath();
      ctx.arc(decal.x, decal.y, decal.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of this.particles) {
      if (!p.active) continue;
      const age = nowMs - p.bornAtMs;
      if (age >= p.lifeMs) { p.active = false; continue; }
      const t = age / p.lifeMs;
      const px = p.x + p.vx * (age * 0.06);
      const py = p.y + p.vy * (age * 0.06) + 0.002 * age * age * 0.15;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = p.color;
      if (p.isStar) {
        drawMiniStar(ctx, px, py, p.radius);
      } else {
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const pop of this.popups) {
      if (!pop.active) continue;
      const age = nowMs - pop.bornAtMs;
      if (age >= pop.lifeMs) { pop.active = false; continue; }
      const t = age / pop.lifeMs;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#1F2421';
      ctx.strokeText(pop.text, pop.x, pop.y - t * 54);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y - t * 54);
      ctx.restore();
    }
  }
}

function drawMiniStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const angle = (Math.PI * i) / 5 - Math.PI / 2;
    const sx = cx + Math.cos(angle) * rad;
    const sy = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
}
