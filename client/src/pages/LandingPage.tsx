import { CircleHelp } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { LanguageToggle } from '../components/ui/LanguageToggle';
import { MuteToggle } from '../components/ui/MuteToggle';
import { LobbyForm } from '../features/lobby';
import { translate } from '../i18n';
import { useUiStore } from '../stores/uiStore';

export function LandingPage() {
  const lang = useUiStore((s) => s.lang);
  const toggleLang = useUiStore((s) => s.toggleLang);
  const audioMuted = useUiStore((s) => s.audioMuted);
  const toggleAudioMuted = useUiStore((s) => s.toggleAudioMuted);
  const setHelpOpen = useUiStore((s) => s.setHelpOpen);

  return (
    <div className="flex min-h-full flex-col bg-[#F5F0E1] p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-end gap-2">
        <LanguageToggle lang={lang} onToggle={toggleLang} />
        <MuteToggle lang={lang} muted={audioMuted} onToggle={toggleAudioMuted} compact />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setHelpOpen(true)}
          icon={<CircleHelp size={18} />}
        >
          {translate(lang, 'common.howToPlay')}
        </Button>
      </div>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 py-6">
        <div className="chalkboard-surface w-full max-w-md rounded-2xl px-6 py-5 text-center shadow-lg">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#F4D35E] sm:text-5xl">
            {translate(lang, 'app.title')}
          </h1>
          <p className="mt-2 text-sm font-medium text-[#F8F6EC]/90 sm:text-base">
            {translate(lang, 'app.subtitle')}
          </p>
        </div>

        <LobbyForm />
      </main>
    </div>
  );
}
