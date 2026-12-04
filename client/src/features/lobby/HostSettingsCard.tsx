import {
  MAX_PLAYERS,
  TARGET_SCORES,
  type RoomSettings,
  type TargetScore,
  type TeacherDifficulty,
} from '@kot/shared';
import { Bot, Gauge, Lock, Minus, Plus, Sparkles, Target } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PaperCard } from '../../components/ui/PaperCard';
import { translate } from '../../i18n';
import { updateRoomSettings } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';

const DIFFICULTIES: readonly { id: TeacherDifficulty; key: string }[] = [
  { id: 'chill', key: 'waiting.diffChill' },
  { id: 'normal', key: 'waiting.diffNormal' },
  { id: 'strict', key: 'waiting.diffStrict' },
];

export function HostSettingsCard() {
  const lang = useUiStore((s) => s.lang);
  const room = useGameStore((s) => s.room);
  const localId = useGameStore((s) => s.playerId);

  if (!room) return null;

  const isHost = room.hostId === localId;
  const settings = room.settings;
  const humanCount = room.players.filter((p) => !p.isBot).length;
  const maxBots = Math.max(0, MAX_PLAYERS - humanCount);

  const patch = (partial: Partial<RoomSettings>) => {
    if (!isHost) return;
    updateRoomSettings({ ...settings, ...partial });
  };

  return (
    <PaperCard
      title={translate(lang, 'waiting.settingsTitle')}
      headerRight={
        !isHost ? (
          <Badge tone="neutral" icon={<Lock size={13} />}>
            {translate(lang, 'common.locked')}
          </Badge>
        ) : null
      }
    >
      <div className="space-y-4">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#1F2421]">
            <Target size={16} />
            <span>{translate(lang, 'waiting.targetScore')}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {TARGET_SCORES.map((score: TargetScore) => (
              <Button
                key={score}
                size="sm"
                variant={settings.targetScore === score ? 'primary' : 'secondary'}
                disabled={!isHost}
                onClick={() => patch({ targetScore: score })}
              >
                {score}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#1F2421]">
            <Gauge size={16} />
            <span>{translate(lang, 'waiting.difficulty')}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((d) => (
              <Button
                key={d.id}
                size="sm"
                variant={settings.difficulty === d.id ? 'primary' : 'secondary'}
                disabled={!isHost}
                onClick={() => patch({ difficulty: d.id })}
              >
                {translate(lang, d.key)}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Button
            size="sm"
            variant={settings.rareItemsEnabled ? 'success' : 'secondary'}
            disabled={!isHost}
            icon={<Sparkles size={16} />}
            className="w-full"
            onClick={() => patch({ rareItemsEnabled: !settings.rareItemsEnabled })}
          >
            {`${translate(lang, 'waiting.rareItems')}: ${translate(
              lang,
              settings.rareItemsEnabled ? 'common.on' : 'common.off',
            )}`}
          </Button>

          <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#8B5A2B]/40 bg-white px-3 py-2">
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#1F2421]">
              <Bot size={16} />
              <span>{translate(lang, 'waiting.aiBots')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={!isHost || settings.botCount <= 0}
                aria-label="Decrease bots"
                onClick={() => patch({ botCount: Math.max(0, settings.botCount - 1) })}
                icon={<Minus size={16} />}
              />
              <span className="w-8 text-center text-base font-extrabold tabular-nums text-[#1F2421]">
                {settings.botCount}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={!isHost || settings.botCount >= maxBots}
                aria-label="Increase bots"
                onClick={() => patch({ botCount: Math.min(maxBots, settings.botCount + 1) })}
                icon={<Plus size={16} />}
              />
            </div>
          </div>
        </div>
      </div>
    </PaperCard>
  );
}
