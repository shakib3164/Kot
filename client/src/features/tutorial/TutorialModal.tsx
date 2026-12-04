import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Hand,
  SkipForward,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LanguageToggle } from '../../components/ui/LanguageToggle';
import { Modal } from '../../components/ui/Modal';
import { translate } from '../../i18n';
import { useUiStore } from '../../stores/uiStore';

interface TutorialCardSpec {
  readonly titleKey: string;
  readonly bodyKey: string;
  readonly icon: ReactNode;
}

const CARDS: readonly TutorialCardSpec[] = [
  {
    titleKey: 'tutorial.card1Title',
    bodyKey: 'tutorial.card1Body',
    icon: <BookOpen size={28} className="text-[#F4D35E]" />,
  },
  {
    titleKey: 'tutorial.card2Title',
    bodyKey: 'tutorial.card2Body',
    icon: <Hand size={28} className="text-[#2E8B57]" />,
  },
  {
    titleKey: 'tutorial.card3Title',
    bodyKey: 'tutorial.card3Body',
    icon: <Eye size={28} className="text-[#F4D35E]" />,
  },
  {
    titleKey: 'tutorial.card4Title',
    bodyKey: 'tutorial.card4Body',
    icon: <AlertTriangle size={28} className="text-[#D64545]" />,
  },
];

export function TutorialModal() {
  const lang = useUiStore((s) => s.lang);
  const toggleLang = useUiStore((s) => s.toggleLang);
  const tutorialOpen = useUiStore((s) => s.tutorialOpen);
  const closeTutorial = useUiStore((s) => s.closeTutorial);

  const [step, setStep] = useState(0);

  if (!tutorialOpen) return null;

  const current = CARDS[step] ?? CARDS[0]!;
  const isFirst = step === 0;
  const isLast = step === CARDS.length - 1;

  const handleClose = () => {
    setStep(0);
    closeTutorial(true);
  };

  return (
    <Modal
      open={tutorialOpen}
      title={translate(lang, current.titleKey)}
      onClose={handleClose}
      closeLabel={translate(lang, 'common.close')}
      headerRight={
        <div className="flex items-center gap-2">
          <LanguageToggle lang={lang} onToggle={toggleLang} compact />
          <Button
            size="sm"
            variant="secondary"
            onClick={handleClose}
            icon={<SkipForward size={16} />}
          >
            {translate(lang, 'common.skip')}
          </Button>
        </div>
      }
    >
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#8B5A2B] bg-[#1E3A2F]">
              {current.icon}
            </div>
            <Badge tone="chalk">
              {translate(lang, 'tutorial.stepOf', { current: step + 1, total: CARDS.length })}
            </Badge>
          </div>

          <p className="h-44 overflow-y-auto rounded-xl border border-[#E4DEC9] bg-white/80 p-4 text-base leading-relaxed text-[#1F2421]">
            {translate(lang, current.bodyKey)}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex justify-center gap-2">
            {CARDS.map((card, idx) => (
              <span
                key={card.titleKey}
                className={`h-2.5 w-2.5 rounded-full border border-[#8B5A2B] ${
                  idx === step ? 'bg-[#F4D35E]' : 'bg-[#E4DEC9]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button
              size="md"
              variant="secondary"
              disabled={isFirst}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              icon={<ChevronLeft size={18} />}
              className="w-32"
            >
              {translate(lang, 'common.back')}
            </Button>

            {isLast ? (
              <Button
                size="md"
                variant="primary"
                onClick={handleClose}
                icon={<CheckCircle2 size={18} />}
                className="w-52"
              >
                {translate(lang, 'tutorial.finish')}
              </Button>
            ) : (
              <Button
                size="md"
                variant="primary"
                onClick={() => setStep((s) => Math.min(CARDS.length - 1, s + 1))}
                icon={<ChevronRight size={18} />}
                className="w-32"
              >
                {translate(lang, 'common.next')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
