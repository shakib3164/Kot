import type { BenchRow } from '@kot/shared';
import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';
import { drawStudentDeskProps, drawStudentRig } from './rigs/drawStudentRig';
import { drawTeacherRig } from './rigs/drawTeacherRig';
import { drawBenchBack, drawBenchFront } from './stage/drawBenches';
import { drawChalkboard } from './stage/drawChalkboard';
import { drawClassroomBg } from './stage/drawClassroomBg';
import {
  computeViewportTransform,
  getStageLayout,
  projectSeatToStage,
  type StageLayout,
  type ViewportTransform,
} from './viewport';

export interface ClassroomCanvasProps {
  onRenderOverlay?: (
    ctx: CanvasRenderingContext2D,
    animTimeMs: number,
    serverNowMs: number,
    layout: StageLayout,
  ) => void;
}

const ROWS: readonly BenchRow[] = [1, 2, 3];

export function ClassroomCanvas({ onRenderOverlay }: ClassroomCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef(onRenderOverlay);
  overlayRef.current = onRenderOverlay;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let transform: ViewportTransform = computeViewportTransform(
      container.clientWidth,
      container.clientHeight,
      window.devicePixelRatio,
    );

    const applySize = () => {
      transform = computeViewportTransform(
        container.clientWidth,
        container.clientHeight,
        window.devicePixelRatio,
      );
      canvas.width = transform.backingWidth;
      canvas.height = transform.backingHeight;
    };

    applySize();
    const observer = new ResizeObserver(applySize);
    observer.observe(container);

    let rafId = 0;

    const renderFrame = (animTimeMs: number) => {
      const state = useGameStore.getState();
      const serverNowMs = state.getEstimatedServerNowMs();
      const match = state.match;
      const teacherState = match?.teacher.state ?? 'WRITING';
      const rageActive = match?.rageActive ?? false;
      const players = match?.players ?? state.room?.players ?? [];
      const localPlayer = players.find((p) => p.id === state.playerId);
      const isLocalCaught = localPlayer?.poseState === 'CAUGHT';
      const hitUntilMs =
        state.lastImpact && serverNowMs - state.lastImpact.serverNowMs < 350
          ? animTimeMs + 50
          : 0;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#F5F0E1';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(
        transform.dpr * transform.scale,
        0,
        0,
        transform.dpr * transform.scale,
        transform.dpr * transform.offsetX,
        transform.dpr * transform.offsetY,
      );

      const layout = getStageLayout(transform.isPortrait, transform.stageHeight);
      drawClassroomBg(ctx, rageActive, layout);
      drawChalkboard(ctx, teacherState, rageActive, animTimeMs, layout);
      drawTeacherRig(ctx, {
        state: teacherState,
        rageActive,
        animTimeMs,
        hitUntilMs,
        teacherPos: layout.teacherPos,
        scale: layout.isPortrait ? 1.18 : 1,
      });

      for (const row of ROWS) {
        const rowPlayers = players.filter((p) => p.row === row);
        drawBenchBack(ctx, row, layout);
        for (const p of rowPlayers) {
          const pos = projectSeatToStage(row, p.xNorm, layout);
          drawStudentRig(ctx, {
            player: p,
            x: pos.x,
            y: pos.y,
            scale: pos.scale,
            isLocal: p.id === state.playerId,
            serverNowMs,
            animTimeMs,
          });
        }
        drawBenchFront(ctx, row, layout);
        for (const p of rowPlayers) {
          const pos = projectSeatToStage(row, p.xNorm, layout);
          drawStudentDeskProps(
            ctx,
            p,
            pos.x,
            pos.y,
            pos.scale,
            p.id === state.playerId,
            layout.isPortrait,
          );
        }
      }

      if (overlayRef.current) {
        overlayRef.current(ctx, animTimeMs, serverNowMs, layout);
      }

      if (isLocalCaught) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = 'rgba(214, 69, 69, 0.16)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const outerR = Math.hypot(cx, cy);
        const vignette = ctx.createRadialGradient(cx, cy, outerR * 0.45, cx, cy, outerR);
        vignette.addColorStop(0, 'rgba(214, 69, 69, 0)');
        vignette.addColorStop(1, 'rgba(180, 30, 30, 0.28)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#F5F0E1] select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
