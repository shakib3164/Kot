import { useMemo } from 'react';
import {
  LandscapePromptBanner,
  ThrowControlDock,
  TopHudBar,
  useClassroomAudioSync,
} from '../features/hud';
import { ClassroomCanvas } from '../game/ClassroomCanvas';
import { ClassroomFxManager } from '../game/fx/fxManager';

export function ClassroomPage() {
  useClassroomAudioSync();
  const fxManager = useMemo(() => new ClassroomFxManager(), []);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F5F0E1] p-1.5 sm:p-3">
      <div className="z-10 shrink-0 space-y-1.5">
        <LandscapePromptBanner />
        <TopHudBar />
      </div>

      <div className="relative my-1.5 min-h-0 flex-1 overflow-hidden rounded-2xl border-2 border-[#8B5A2B]">
        <ClassroomCanvas
          onRenderOverlay={(ctx, animTimeMs, serverNowMs) =>
            fxManager.renderOverlay(ctx, animTimeMs, serverNowMs)
          }
        />
      </div>

      <div className="z-10 shrink-0">
        <ThrowControlDock />
      </div>
    </div>
  );
}
