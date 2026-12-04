import type { MatchAwardKey } from '@kot/shared';
import { AlertOctagon, Award, Crosshair, Crown, LogOut, RotateCcw, Zap } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { classroomAudio } from '../../audio';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { translate } from '../../i18n';
import { emitPlayAgain, leaveRoom } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';
import { PodiumDisplay } from './PodiumDisplay';

const AWARD_ICONS: Readonly<Record<MatchAwardKey, ReactNode>> = {
  'award.topBackbencher': <Crown size={16} className="text-[#C8A227]" />,
  'award.mostScolded': <AlertOctagon size={16} className="text-[#D64545]" />,
  'award.heavyArtillery': <Zap size={16} className="text-[#F4D35E]" />,
  'award.sharpshooter': <Crosshair size={16} className="text-[#2E8B57]" />,
};

export function MatchSummaryModal() {
  const lang = useUiStore((s) => s.lang);
  const summary = useGameStore((s) => s.matchSummary);
  const room = useGameStore((s) => s.room);
  const localId = useGameStore((s) => s.playerId);

  useEffect(() => {
    if (summary) {
      classroomAudio.playMatchWin();
    }
  }, [summary]);

  if (!summary) return null;

  const isHost = room?.hostId === localId;
  const ptsLabel = translate(lang, 'common.pointsShort');

  return (
    <Modal
      open
      title={translate(lang, 'matchEnd.winnerBanner', { name: summary.winnerName })}
      headerRight={
        <Badge tone="yellow" icon={<Award size={14} />}>
          {translate(lang, 'matchEnd.roundsPlayed', { count: summary.roundCount })}
        </Badge>
      }
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            size="md"
            variant="danger"
            onClick={leaveRoom}
            icon={<LogOut size={18} />}
          >
            {translate(lang, 'matchEnd.leave')}
          </Button>

          {isHost ? (
            <Button
              size="md"
              variant="primary"
              onClick={emitPlayAgain}
              icon={<RotateCcw size={18} />}
            >
              {translate(lang, 'matchEnd.playAgain')}
            </Button>
          ) : (
            <span className="text-xs font-semibold text-[#525B56]">
              {translate(lang, 'matchEnd.waitingHost')}
            </span>
          )}
        </div>
      }
    >
      <div className="space-y-5 text-sm text-[#1F2421]">
        <PodiumDisplay podium={summary.podium} pointsShort={ptsLabel} />

        {summary.awards.length > 0 ? (
          <div>
            <div className="mb-2 font-bold text-[#1E3A2F]">
              {translate(lang, 'matchEnd.awardsTitle')}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {summary.awards.map((a) => (
                <div
                  key={`${a.key}-${a.playerId}`}
                  className="flex items-center gap-2 rounded-xl border border-[#8B5A2B]/40 bg-white p-2.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A2F] text-white">
                    {AWARD_ICONS[a.key]}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#525B56]">
                      {translate(lang, a.key.replace(/^award\./, 'awards.'))}
                    </div>
                    <div className="truncate text-sm font-extrabold">{a.playerName}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <div className="mb-2 font-bold text-[#1E3A2F]">
            {translate(lang, 'matchEnd.standingsTitle')}
          </div>
          <div className="space-y-1">
            {summary.standings.map((s, idx) => (
              <div
                key={s.playerId}
                className="flex items-center justify-between rounded-lg border border-[#E4DEC9] bg-white px-3 py-1.5 text-xs sm:text-sm"
              >
                <span className="font-bold">{`${idx + 1}. ${s.playerName}`}</span>
                <span className="font-extrabold tabular-nums">
                  {`${s.score} ${ptsLabel} · ${s.throwsLanded} hits · ${s.caughtCount} kot`}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Modal>
  );
}
