import { AlertCircle, Loader2, LogIn, PlusCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { classroomAudio } from '../../audio';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PaperCard } from '../../components/ui/PaperCard';
import { translate } from '../../i18n';
import { createRoom, joinRoom } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';

export function LobbyForm() {
  const lang = useUiStore((s) => s.lang);
  const playerName = useUiStore((s) => s.playerName);
  const setPlayerName = useUiStore((s) => s.setPlayerName);
  const connected = useGameStore((s) => s.connected);
  const lastErrorKey = useGameStore((s) => s.lastErrorKey);
  const setErrorKey = useGameStore((s) => s.setErrorKey);

  const [roomCode, setRoomCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code) {
      setRoomCode(code.trim().toUpperCase().slice(0, 6));
    }
  }, []);

  const validateName = (): string | null => {
    const trimmed = playerName.trim();
    if (!trimmed) {
      setErrorKey('lobby.nameRequired');
      return null;
    }
    return trimmed;
  };

  const handleCreate = async () => {
    classroomAudio.unlock();
    const name = validateName();
    if (!name) return;
    setSubmitting(true);
    await createRoom(name, lang);
    setSubmitting(false);
  };

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault();
    classroomAudio.unlock();
    const name = validateName();
    if (!name) return;
    const normalized = roomCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,6}$/.test(normalized)) {
      setErrorKey('lobby.codeInvalid');
      return;
    }
    setSubmitting(true);
    await joinRoom(normalized, name, lang);
    setSubmitting(false);
  };

  const disabled = !connected || submitting;

  return (
    <PaperCard className="w-full max-w-md max-lg:landscape:p-3">
      <div className="space-y-4 max-lg:landscape:space-y-2">
        {!connected ? (
          <div className="flex items-center justify-center">
            <Badge tone="yellow" icon={<Loader2 size={14} className="animate-spin" />}>
              {translate(lang, 'app.connecting')}
            </Badge>
          </div>
        ) : null}

        {lastErrorKey ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border-2 border-[#D64545] bg-[#D64545]/10 px-3 py-2 text-sm font-semibold text-[#982929]"
          >
            <AlertCircle size={18} className="shrink-0" />
            <span>{translate(lang, lastErrorKey)}</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="kot-player-name" className="mb-1.5 block text-sm font-bold text-[#1F2421] max-lg:landscape:mb-1 max-lg:landscape:text-xs">
            {translate(lang, 'lobby.playerNameLabel')}
          </label>
          <input
            id="kot-player-name"
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => {
              setPlayerName(e.target.value);
              if (lastErrorKey) setErrorKey(null);
            }}
            placeholder={translate(lang, 'lobby.playerNamePlaceholder')}
            className="w-full rounded-xl border-2 border-[#8B5A2B] bg-white px-3.5 py-2.5 text-base font-medium text-[#1F2421] outline-none focus:border-[#1E3A2F] max-lg:landscape:px-2.5 max-lg:landscape:py-1.5 max-lg:landscape:text-sm"
          />
        </div>

        <Button
          variant="primary"
          size="lg"
          disabled={disabled}
          onClick={handleCreate}
          icon={<PlusCircle size={20} strokeWidth={2.25} />}
          className="w-full"
        >
          {translate(lang, 'lobby.createRoom')}
        </Button>

        <div className="flex items-center gap-3 py-1 max-lg:landscape:py-0">
          <div className="h-[2px] flex-1 bg-[#E4DEC9]" />
          <span className="text-xs font-bold tracking-wider text-[#525B56]">
            {translate(lang, 'lobby.orJoin')}
          </span>
          <div className="h-[2px] flex-1 bg-[#E4DEC9]" />
        </div>

        <form onSubmit={handleJoin} className="space-y-3 max-lg:landscape:space-y-2">
          <div>
            <label htmlFor="kot-room-code" className="mb-1.5 block text-sm font-bold text-[#1F2421] max-lg:landscape:mb-1 max-lg:landscape:text-xs">
              {translate(lang, 'lobby.roomCodeLabel')}
            </label>
            <input
              id="kot-room-code"
              type="text"
              maxLength={6}
              value={roomCode}
              onChange={(e) => {
                setRoomCode(e.target.value.toUpperCase());
                if (lastErrorKey) setErrorKey(null);
              }}
              placeholder={translate(lang, 'lobby.roomCodePlaceholder')}
              className="w-full rounded-xl border-2 border-[#8B5A2B] bg-white px-3.5 py-2.5 text-base font-bold tracking-widest text-[#1F2421] uppercase outline-none focus:border-[#1E3A2F] max-lg:landscape:px-2.5 max-lg:landscape:py-1.5 max-lg:landscape:text-sm"
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            size="md"
            disabled={disabled}
            icon={<LogIn size={18} strokeWidth={2.25} />}
            className="w-full"
          >
            {translate(lang, 'lobby.joinRoom')}
          </Button>
        </form>
      </div>
    </PaperCard>
  );
}
