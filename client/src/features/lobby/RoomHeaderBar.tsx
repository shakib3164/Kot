import { Check, CircleHelp, Copy, Link2, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LanguageToggle } from '../../components/ui/LanguageToggle';
import { MuteToggle } from '../../components/ui/MuteToggle';
import { translate } from '../../i18n';
import { leaveRoom } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';

export function RoomHeaderBar() {
  const lang = useUiStore((s) => s.lang);
  const toggleLang = useUiStore((s) => s.toggleLang);
  const audioMuted = useUiStore((s) => s.audioMuted);
  const toggleAudioMuted = useUiStore((s) => s.toggleAudioMuted);
  const setHelpOpen = useUiStore((s) => s.setHelpOpen);
  const room = useGameStore((s) => s.room);

  const [copiedCode, setCopiedCode] = useState(false);

  if (!room) return null;

  const copyText = (text: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const inviteUrl = `${window.location.origin}/?room=${room.roomCode}`;

  return (
    <header className="chalkboard-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F4D35E]">
          {translate(lang, 'waiting.roomCode')}
        </span>
        <Badge tone="yellow" className="px-3 py-1.5 text-base tracking-widest">
          {room.roomCode}
        </Badge>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => copyText(room.roomCode)}
          icon={copiedCode ? <Check size={16} /> : <Copy size={16} />}
        >
          {translate(lang, copiedCode ? 'waiting.copied' : 'waiting.copyCode')}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => copyText(inviteUrl)}
          icon={<Link2 size={16} />}
        >
          {translate(lang, 'waiting.copyInvite')}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <LanguageToggle lang={lang} onToggle={toggleLang} compact />
        <MuteToggle lang={lang} muted={audioMuted} onToggle={toggleAudioMuted} compact />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setHelpOpen(true)}
          icon={<CircleHelp size={18} />}
        >
          {translate(lang, 'common.howToPlay')}
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={leaveRoom}
          icon={<LogOut size={18} />}
        >
          {translate(lang, 'waiting.leave')}
        </Button>
      </div>
    </header>
  );
}
