import { AlertTriangle, Clock, FastForward, Flame, Minus, ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react';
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
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4 text-sm text-[#1F2421]">
        {summary.caughtPlayers.length > 0 ? (
          <div className="rounded-xl border-2 border-[#D64545] bg-[#D64545]/10 p-3">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-[#982929]">
              <AlertTriangle size={16} />
              <span>{translate(lang, 'roundEnd.caughtHeader')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {summary.caughtPlayers.map((c) => (
                <Badge key={c.playerId} tone="red">
                  {`${c.playerName} (-${c.penaltyApplied} -> ${c.newScore})`}
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border-2 border-[#2E8B57] bg-[#2E8B57]/10 p-3 font-bold text-[#1D5E3A]">
            <ShieldCheck size={18} />
            <span>{translate(lang, 'roundEnd.noCatches')}</span>
          </div>
        )}

        <div>
          <div className="mb-1.5 font-bold text-[#1E3A2F]">
            {translate(lang, 'roundEnd.throwsHeader')}
          </div>
          {summary.throwsLanded.length === 0 ? (
            <p className="text-xs text-[#525B56]">{translate(lang, 'roundEnd.noThrows')}</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {summary.throwsLanded.map((t, idx) => (
                <Badge key={`${t.playerId}-${idx}`} tone={t.tier === 'rare' ? 'yellow' : 'green'}>
                  {`${t.playerName}: ${translate(lang, `items.${t.itemId}`)} (+${t.pointsAwarded})`}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-1.5 font-bold text-[#1E3A2F]">
            {translate(lang, 'roundEnd.yourUpdateHeader')}
          </div>
          <div
            data-testid="round-end-player-update"
            className={`flex items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 ${deltaStyle.cardClass}`}
          >
            <div className="flex items-center gap-2 font-bold">
              <DeltaIcon size={18} />
              <span>{deltaStyle.statusText}</span>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <Badge tone={deltaStyle.badgeTone}>{deltaStyle.badgeLabel}</Badge>
              <span className="font-extrabold text-[#1F2421]">
                {translate(lang, 'roundEnd.totalScore', { score: currentScore, unit })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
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
