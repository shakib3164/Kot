import { getItemSpec, type ItemId } from '@kot/shared';
import { useEffect, useRef } from 'react';
import { Badge } from '../../components/ui/Badge';
import { drawItemSprite } from '../../game/fx/drawItemSprite';
import { translate } from '../../i18n';
import { useUiStore } from '../../stores/uiStore';

export interface NextItemCardProps {
  readonly itemId: ItemId;
  readonly isCaught: boolean;
}

export function NextItemCard({ itemId, isCaught }: NextItemCardProps) {
  const lang = useUiStore((s) => s.lang);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = getItemSpec(itemId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawItemSprite(ctx, itemId, 24, 24, 1.1, 0);
  }, [itemId]);

  return (
    <div className="notebook-paper flex h-[72px] w-full shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 sm:w-64 landscape:h-auto landscape:w-full max-lg:landscape:flex-col max-lg:landscape:gap-1 max-lg:landscape:p-1.5 max-lg:landscape:text-center">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#8B5A2B]/40 bg-[#F5F0E1] max-lg:landscape:h-9 max-lg:landscape:w-9">
        <canvas ref={canvasRef} width={48} height={48} className="h-12 w-12 max-lg:landscape:h-9 max-lg:landscape:w-9" />
      </div>

      <div className="min-w-0 max-lg:landscape:w-full">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#525B56] max-lg:landscape:hidden">
          {translate(lang, 'hud.nextItem')}
        </div>
        <div className="truncate text-sm font-extrabold text-[#1F2421] max-lg:landscape:text-[11px]">
          {translate(lang, spec.i18nKey)}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 max-lg:landscape:justify-center max-lg:landscape:gap-1">
          <Badge tone={spec.tier === 'rare' ? 'yellow' : 'green'}>
            {`+${spec.points} ${translate(lang, 'common.pointsShort')}`}
          </Badge>
          <span className="text-xs font-semibold tabular-nums text-[#525B56] max-lg:landscape:text-[10px]">
            {`${(spec.chargeMs / 1000).toFixed(1)}s`}
          </span>
          {isCaught ? (
            <Badge tone="red" className="max-lg:landscape:hidden">{translate(lang, 'hud.caughtLocked')}</Badge>
          ) : null}
        </div>
      </div>
    </div>
  );
}
