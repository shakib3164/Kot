import { Clock, FastForward, Flame, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { classroomAudio } from '../../audio';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { translate } from '../../i18n';
import { emitNextRound } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';

export function RoundEndModal() {
  const lang = useUiStore((s) => s.lang);
  const summary = useGameStore((s) => s.roundSummary);
  const room = useGameStore((s) => s.room);
  const localId = useGameStore((s) => s.playerId);
  const [remainingSec, setRemainingSec] = useState(5);

  useEffect(() => {
    if (!summary) return;
    classroomAudio.playRoundEnd();

    const updateTimer = () => {
      const now = useGameStore.getState().getEstimatedServerNowMs();
      const secs = Math.max(0, Math.ceil((summary.autoAdvanceAtMs - now) / 1000));
      setRemainingSec(secs);
    };
    updateTimer();
    const id = setInterval(updateTimer, 200);
    return () => clearInterval(id);
  }, [summary]);

  if (!summary || room?.phase === 'MATCH_END') return null;

  const isHost = room?.hostId === localId;
  const currentStanding = summary.standings.find((s) => s.playerId === localId);
  const currentPlayer = room?.players.find((p) => p.id === localId);
  const currentScore = currentStanding?.score ?? currentPlayer?.score ?? 0;
  const delta = localId ? (summary.pointsDeltaByPlayer[localId] ?? 0) : 0;
  const unit = translate(lang, 'common.pointsShort');

  const deltaStyle =
    delta > 0
      ? {
          cardClass: 'border-[#2E8B57] bg-[#2E8B57]/12 text-[#1D5E3A]',
          badgeTone: 'green' as const,
          badgeLabel: `+${delta}`,
          statusText: translate(lang, 'roundEnd.gainedPoints', { delta, unit }),
          Icon: TrendingUp,
        }
      : delta < 0
        ? {
            cardClass: 'border-[#D64545] bg-[#D64545]/12 text-[#982929]',
            badgeTone: 'red' as const,
            badgeLabel: `${delta}`,
            statusText: translate(lang, 'roundEnd.lostPoints', { delta: Math.abs(delta), unit }),
            Icon: TrendingDown,
          }
        : {
            cardClass: 'border-[#E4DEC9] bg-white text-[#525B56]',
            badgeTone: 'neutral' as const,
            badgeLabel: '0',
            statusText: translate(lang, 'roundEnd.noPointChange'),
            Icon: Minus,
          };
  const DeltaIcon = deltaStyle.Icon;

  return (
    <Modal
      open
      title={translate(lang, 'roundEnd.title', { round: summary.roundNumber })}
      headerRight={
        <div className="flex items-center gap-2">
          {summary.rageActive ? (
            <Badge tone="red" icon={<Flame size={13} />}>
              {translate(lang, 'hud.rageMode')}
            </Badge>
          ) : null}
          <Badge tone="yellow" icon={<Clock size={13} />}>
            {`${remainingSec}s`}
          </Badge>
        </div>
      }
      maxWidthClass="max-w-md"
      heightClass="h-auto max-h-[82vh]"
    >
      <div className="flex flex-col justify-between gap-5 text-sm text-[#1F2421]">
        <div>
          <div className="mb-2 font-bold text-[#1E3A2F]">
            {translate(lang, 'roundEnd.yourUpdateHeader')}
          </div>
          <div
            data-testid="round-end-player-update"
            className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 ${deltaStyle.cardClass}`}
          >
            <div className="flex items-center gap-2.5 text-base font-bold">
              <DeltaIcon size={20} />
              <span>{deltaStyle.statusText}</span>
            </div>
            <div className="flex items-center gap-2.5 tabular-nums">
              <Badge tone={deltaStyle.badgeTone}>{deltaStyle.badgeLabel}</Badge>
              <span className="text-base font-extrabold text-[#1F2421]">
                {translate(lang, 'roundEnd.totalScore', { score: currentScore, unit })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DEC9] pt-3">
          <span className="text-xs font-semibold text-[#525B56]">
            {translate(lang, 'roundEnd.nextIn', { sec: remainingSec })}
          </span>
          {isHost ? (
            <Button
              size="sm"
              variant="success"
              onClick={emitNextRound}
              icon={<FastForward size={16} />}
            >
              {translate(lang, 'roundEnd.nextRoundNow')}
            </Button>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
