import { AlertTriangle, Send } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '../../components/ui/Button';
import { translate } from '../../i18n';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';
import { NextItemCard } from './NextItemCard';
import { useThrowInput } from './useThrowInput';

export function ThrowControlDock() {
  const lang = useUiStore((s) => s.lang);
  const match = useGameStore((s) => s.match);
  const localId = useGameStore((s) => s.playerId);

  const localPlayer = match?.players.find((p) => p.id === localId);
  const isCaught = localPlayer?.poseState === 'CAUGHT';
  const roundEnded = match?.teacher.state === 'ROUND_END';
  const disabled = !localPlayer || isCaught || roundEnded;

  const { onPointerDown, onPointerUp, onPointerCancel } = useThrowInput(disabled);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const tickBar = () => {
      const bar = barRef.current;
      if (bar) {
        const state = useGameStore.getState();
        const player = state.match?.players.find((p) => p.id === state.playerId);
        let pct = 0;
        if (player?.poseState === 'CHARGING' && player.chargeStartedAtMs !== null) {
          const elapsed = state.getEstimatedServerNowMs() - player.chargeStartedAtMs;
          pct = Math.min(100, Math.max(0, (elapsed / player.requiredChargeMs) * 100));
        }
        bar.style.setProperty('--charge-pct', `${pct.toFixed(1)}%`);
        bar.style.backgroundColor =
          state.match?.teacher.state === 'WATCHING'
            ? '#D64545'
            : pct >= 75
              ? '#F4D35E'
              : '#2E8B57';
      }
      rafId = window.requestAnimationFrame(tickBar);
    };
    rafId = window.requestAnimationFrame(tickBar);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (!localPlayer) return null;

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#8B5A2B] bg-[#FFFDF7]/95 p-2.5 shadow-lg select-none landscape:h-full landscape:w-full landscape:flex-col landscape:flex-nowrap landscape:items-stretch landscape:justify-between landscape:gap-2 max-lg:landscape:p-1.5"
      style={{ touchAction: 'none', paddingRight: 'max(10px, env(safe-area-inset-right))' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <NextItemCard itemId={localPlayer.nextItemId} isCaught={isCaught} />

      <div className="flex min-w-[200px] flex-1 flex-col gap-1.5 landscape:min-h-[60px] landscape:min-w-0 landscape:flex-1 landscape:items-center">
        <div className="h-3.5 w-full overflow-hidden rounded-full border-2 border-[#8B5A2B] bg-[#E4DEC9] landscape:flex landscape:h-full landscape:w-6 landscape:flex-1 landscape:flex-col landscape:justify-end">
          <div
            ref={barRef}
            className="h-full w-[var(--charge-pct,0%)] transition-none landscape:h-[var(--charge-pct,0%)] landscape:w-full"
            style={{ backgroundColor: '#2E8B57' }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#525B56] landscape:justify-center landscape:text-center max-lg:landscape:text-[10px] max-lg:landscape:leading-tight">
          <span>{translate(lang, 'hud.releaseToCancel')}</span>
          <span className="hidden sm:inline landscape:hidden">Space</span>
        </div>
      </div>

      <Button
        variant={isCaught ? 'danger' : 'throw'}
        size="lg"
        disabled={disabled}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        icon={isCaught ? <AlertTriangle size={20} /> : <Send size={20} strokeWidth={2.5} />}
        className="h-[60px] w-full shrink-0 touch-none select-none sm:w-56 landscape:h-auto landscape:min-h-[56px] landscape:w-full max-lg:landscape:flex-col max-lg:landscape:gap-1 max-lg:landscape:py-2"
        style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
      >
        {translate(lang, isCaught ? 'hud.caughtLocked' : 'hud.holdToThrow')}
      </Button>
    </div>
  );
}
