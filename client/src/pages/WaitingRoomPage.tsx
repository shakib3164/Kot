import { MIN_PLAYERS } from '@kot/shared';
import { Clock, Play } from 'lucide-react';
import { classroomAudio } from '../audio';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { BenchPreviewCard, HostSettingsCard, RoomHeaderBar } from '../features/lobby';
import { translate } from '../i18n';
import { startMatch } from '../services/socket/socketClient';
import { useGameStore } from '../stores/gameStore';
import { useUiStore } from '../stores/uiStore';

export function WaitingRoomPage() {
  const lang = useUiStore((s) => s.lang);
  const room = useGameStore((s) => s.room);
  const localId = useGameStore((s) => s.playerId);

  if (!room) return null;

  const isHost = room.hostId === localId;
  const canStart = room.players.length >= MIN_PLAYERS;

  const handleStart = async () => {
    classroomAudio.unlock();
    await startMatch();
  };

  return (
    <div className="min-h-full bg-[#F5F0E1] p-3 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-5">
        <RoomHeaderBar />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <BenchPreviewCard />
          <div className="flex flex-col justify-between gap-4">
            <HostSettingsCard />

            {isHost ? (
              <div className="space-y-1.5">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!canStart}
                  onClick={handleStart}
                  icon={<Play size={20} strokeWidth={2.25} />}
                  className="w-full"
                >
                  {translate(lang, 'waiting.startMatch')}
                </Button>
                {!canStart ? (
                  <p className="text-center text-xs font-semibold text-[#525B56]">
                    {translate(lang, 'errors.NOT_ENOUGH_PLAYERS')}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex justify-center rounded-2xl border-2 border-[#8B5A2B]/40 bg-[#FFFDF7] p-4">
                <Badge tone="chalk" icon={<Clock size={16} />}>
                  {translate(lang, 'waiting.waitingForHost')}
                </Badge>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
