import {
  TARGET_SCORES,
  type RoomSettings,
  type TargetScore,
  type TeacherDifficulty,
} from '@kot/shared';
import { Bot, Gauge, Lock, Sparkles, Target } from 'lucide-react';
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

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            size="sm"
            variant={settings.rareItemsEnabled ? 'success' : 'secondary'}
            disabled={!isHost}
            icon={<Sparkles size={16} />}
            onClick={() => patch({ rareItemsEnabled: !settings.rareItemsEnabled })}
          >
            {`${translate(lang, 'waiting.rareItems')}: ${translate(
              lang,
              settings.rareItemsEnabled ? 'common.on' : 'common.off',
            )}`}
          </Button>

          <Button
            size="sm"
            variant={settings.botsEnabled ? 'success' : 'secondary'}
            disabled={!isHost}
            icon={<Bot size={16} />}
            onClick={() => patch({ botsEnabled: !settings.botsEnabled })}
          >
            {`${translate(lang, 'waiting.aiBots')}: ${translate(
              lang,
              settings.botsEnabled ? 'common.on' : 'common.off',
            )}`}
          </Button>
        </div>
      </div>
    </PaperCard>
  );
}
