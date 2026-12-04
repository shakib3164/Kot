import { ALL_ITEMS, type ActiveProjectile } from '@kot/shared';
import { describe, expect, it, vi } from 'vitest';
import { drawItemSprite } from '../fx/drawItemSprite';
import { ImpactEffectsPool, MAX_DECALS, MAX_PARTICLES } from '../fx/impactEffects';
import { sampleProjectileArc } from '../fx/projectileArc';
import { TEACHER_POS } from '../viewport';

function mockCtx(): CanvasRenderingContext2D {
  return new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'save' || prop === 'restore') return vi.fn();
        return vi.fn();
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
}

describe('projectileArc & bounded FX pools', () => {
  it('interpolates parabolic arc from student seat to teacher impact', () => {
    const proj: ActiveProjectile = {
      projectileId: 'p1',
      throwerId: 's1',
      seatIndex: 0,
      row: 3,
      xNorm: 0.5,
      itemId: 'full_brick',
      tier: 'rare',
      launchedAtMs: 1000,
      impactAtMs: 1580,
    };

    const start = sampleProjectileArc(proj, 1000);
    const mid = sampleProjectileArc(proj, 1290);
    const end = sampleProjectileArc(proj, 1580);

    expect(start.u).toBe(0);
    expect(mid.u).toBeCloseTo(0.5);
    expect(mid.y).toBeLessThan((start.y + end.y) / 2); // Parabolic apex rises upward (smaller Y)
    expect(end.u).toBe(1);
    expect(end.x).toBe(TEACHER_POS.x);
  });

  it('bounds particle and decal pools without growing beyond MAX_PARTICLES / MAX_DECALS', () => {
    const pool = new ImpactEffectsPool();
    for (let i = 0; i < 20; i++) {
      pool.spawnImpact('egg', 960, 280, 1000 + i * 10);
      pool.spawnImpact('water_balloon', 960, 280, 1005 + i * 10);
    }
    expect(pool.particles).toHaveLength(MAX_PARTICLES);
    expect(pool.decals).toHaveLength(MAX_DECALS);
  });

  it('draws all 17 Common and Rare item sprites cleanly', () => {
    const ctx = mockCtx();
    for (const item of ALL_ITEMS) {
      expect(() => drawItemSprite(ctx, item.id, 100, 100, 1.2, 0.5)).not.toThrow();
    }
  });
});
