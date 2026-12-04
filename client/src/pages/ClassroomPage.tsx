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
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#F5F0E1] p-1.5 sm:p-2 landscape:flex-row landscape:gap-2">
      <div className="z-10 shrink-0 space-y-1.5 landscape:flex landscape:w-36 landscape:flex-col landscape:space-y-0 sm:landscape:w-44 lg:landscape:w-52">
        <LandscapePromptBanner />
        <TopHudBar />
      </div>

      <div className="relative my-1.5 min-h-0 flex-1 overflow-hidden rounded-2xl border-2 border-[#8B5A2B] landscape:my-0">
        <ClassroomCanvas
          onRenderOverlay={(ctx, animTimeMs, serverNowMs, layout) =>
            fxManager.renderOverlay(ctx, animTimeMs, serverNowMs, layout)
          }
        />
      </div>

      <div className="z-10 shrink-0 landscape:flex landscape:w-40 sm:landscape:w-48 lg:landscape:w-56">
        <ThrowControlDock />
      </div>
    </div>
  );
}
