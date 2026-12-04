import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';
import { DEFAULT_STAGE_LAYOUT, projectSeatToStage, type StageLayout } from '../viewport';
import { drawTeacherSpeechBubble } from './drawSpeechBubble';
import { ImpactEffectsPool } from './impactEffects';
import { drawActiveProjectile } from './projectileArc';

export class ClassroomFxManager {
  private readonly pool = new ImpactEffectsPool();
  private lastHandledImpactId: string | null = null;
  private lastHandledCatchAtMs = 0;

  renderOverlay(
    ctx: CanvasRenderingContext2D,
    animTimeMs: number,
    serverNowMs: number,
    layout: StageLayout = DEFAULT_STAGE_LAYOUT,
  ): void {
    const game = useGameStore.getState();
    const lang = useUiStore.getState().lang;
    const match = game.match;

    if (game.lastImpact && game.lastImpact.projectileId !== this.lastHandledImpactId) {
      this.lastHandledImpactId = game.lastImpact.projectileId;
      this.pool.spawnImpact(
        game.lastImpact.itemId,
        layout.teacherPos.x,
        layout.teacherPos.y - 68,
        animTimeMs,
      );
      this.pool.spawnPopup(
        layout.teacherPos.x,
        layout.teacherPos.y - 115,
        `+${game.lastImpact.pointsAwarded}`,
        game.lastImpact.pointsAwarded === 2 ? '#F4D35E' : '#2E8B57',
        animTimeMs,
      );
    }

    if (game.lastCatch && game.lastCatch.serverNowMs > this.lastHandledCatchAtMs) {
      this.lastHandledCatchAtMs = game.lastCatch.serverNowMs;
      const players = match?.players ?? [];
      for (const caughtId of game.lastCatch.caughtPlayerIds) {
        const p = players.find((x) => x.id === caughtId);
        if (p) {
          const seat = projectSeatToStage(p.row, p.xNorm, layout);
          this.pool.spawnPopup(seat.x, seat.y - 135, '-1', '#D64545', animTimeMs);
        }
      }
    }

    if (match) {
      for (const proj of match.projectiles) {
        drawActiveProjectile(ctx, proj, serverNowMs, layout);
      }
      drawTeacherSpeechBubble(
        ctx,
        match.teacher.bubbleKey,
        lang,
        match.teacher.state === 'SCOLDING',
        layout,
      );
    }

    this.pool.render(ctx, animTimeMs);
  }
}
