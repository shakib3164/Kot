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
    <div className="flex min-h-full flex-col bg-[#F5F0E1] p-4 sm:p-6 max-lg:landscape:p-3">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-5 py-2 max-lg:landscape:flex-row max-lg:landscape:items-center max-lg:landscape:justify-between max-lg:landscape:gap-5 max-lg:landscape:py-0">
        <div className="flex w-full max-w-md flex-col items-center gap-4 max-lg:landscape:max-w-xs max-lg:landscape:flex-1 max-lg:landscape:gap-3">
          <div className="flex w-full flex-wrap items-center justify-end gap-2 max-lg:landscape:order-2 max-lg:landscape:justify-center max-lg:landscape:gap-1.5">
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

          <div className="chalkboard-surface w-full rounded-2xl px-6 py-5 text-center shadow-lg max-lg:landscape:order-1 max-lg:landscape:px-4 max-lg:landscape:py-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#F4D35E] sm:text-5xl max-lg:landscape:text-3xl">
              {translate(lang, 'app.title')}
            </h1>
            <p className="mt-2 text-sm font-medium text-[#F8F6EC]/90 sm:text-base max-lg:landscape:text-xs">
              {translate(lang, 'app.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex w-full justify-center max-lg:landscape:flex-1">
          <LobbyForm />
        </div>
      </main>
    </div>
  );
}
