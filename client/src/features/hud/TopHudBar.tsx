import type { TeacherState } from '@kot/shared';
import { CircleHelp, Flame, LogOut, Maximize2, Minimize2, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge, type BadgeTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LanguageToggle } from '../../components/ui/LanguageToggle';
import { MuteToggle } from '../../components/ui/MuteToggle';
import { translate } from '../../i18n';
import { leaveRoom } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';

const TEACHER_BADGE_MAP: Readonly<Record<TeacherState, { key: string; tone: BadgeTone }>> = {
  WRITING: { key: 'hud.stateWriting', tone: 'green' },
  TELEGRAPH: { key: 'hud.stateTelegraph', tone: 'yellow' },
  FAKEOUT: { key: 'hud.stateFakeout', tone: 'yellow' },
  WATCHING: { key: 'hud.stateWatching', tone: 'red' },
  SCOLDING: { key: 'hud.stateScolding', tone: 'red' },
  ROUND_END: { key: 'hud.stateRoundEnd', tone: 'chalk' },
};

export function TopHudBar() {
  const lang = useUiStore((s) => s.lang);
  const toggleLang = useUiStore((s) => s.toggleLang);
  const audioMuted = useUiStore((s) => s.audioMuted);
  const toggleAudioMuted = useUiStore((s) => s.toggleAudioMuted);
  const setHelpOpen = useUiStore((s) => s.setHelpOpen);

  const match = useGameStore((s) => s.match);
  const localId = useGameStore((s) => s.playerId);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFs = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    syncFs();
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
      return;
    }
    void document.documentElement.requestFullscreen?.().catch(() => {});
  };

  if (!match) return null;

  const badgeInfo = TEACHER_BADGE_MAP[match.teacher.state];
  const sorted = [...match.players].sort((a, b) => b.score - a.score);
  const topChips = sorted.slice(0, 3);
  const localPlayer = sorted.find((p) => p.id === localId);
  if (localPlayer && !topChips.some((p) => p.id === localId)) {
    topChips.push(localPlayer);
  }

  return (
    <header className="chalkboard-surface flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs sm:px-4 sm:py-2 max-sm:portrait:flex-nowrap max-sm:portrait:gap-1 max-sm:portrait:px-2 landscape:h-full landscape:w-full landscape:flex-col landscape:flex-nowrap landscape:items-stretch landscape:justify-between landscape:overflow-y-auto landscape:p-1.5 lg:landscape:p-2.5">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-sm:portrait:min-w-0 max-sm:portrait:gap-1 landscape:flex-col landscape:items-stretch landscape:gap-1">
        <Badge tone="chalk">{translate(lang, 'hud.round', { round: match.roundNumber })}</Badge>
        <Badge tone="neutral" icon={<Target size={13} />}>
          {translate(lang, 'hud.target', { score: match.targetScore })}
        </Badge>
        <Badge tone={badgeInfo.tone}>{translate(lang, badgeInfo.key)}</Badge>
        {match.rageActive ? (
          <Badge tone="red" icon={<Flame size={13} />}>
            {translate(lang, 'hud.rageMode')}
          </Badge>
        ) : null}
      </div>

      <div className="hidden items-center gap-1.5 md:flex landscape:flex landscape:flex-col landscape:items-stretch">
        {topChips.map((p) => (
          <Badge key={p.id} tone={p.id === localId ? 'yellow' : 'neutral'} className="landscape:justify-between">
            {`${p.name}: ${p.score}`}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 max-sm:portrait:shrink-0 max-sm:portrait:flex-nowrap max-sm:portrait:gap-1">
        <LanguageToggle lang={lang} onToggle={toggleLang} compact />
        <MuteToggle lang={lang} muted={audioMuted} onToggle={toggleAudioMuted} compact />
        <Button
          size="sm"
          variant="secondary"
          aria-label={translate(lang, isFullscreen ? 'hud.exitFullscreen' : 'hud.enterFullscreen')}
          onClick={toggleFullscreen}
          icon={isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        />
        <Button
          size="sm"
          variant="secondary"
          aria-label={translate(lang, 'common.howToPlay')}
          onClick={() => setHelpOpen(true)}
          icon={<CircleHelp size={16} />}
        />
        <Button
          size="sm"
          variant="danger"
          aria-label={translate(lang, 'waiting.leave')}
          onClick={leaveRoom}
          icon={<LogOut size={16} />}
        />
      </div>
    </header>
  );
}
