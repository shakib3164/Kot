import { COMMON_ITEM_IDS, RARE_ITEM_IDS } from '@kot/shared';
import { BookOpen, Eye, Gamepad2, Package, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LanguageToggle } from '../../components/ui/LanguageToggle';
import { Modal } from '../../components/ui/Modal';
import { translate } from '../../i18n';
import { useUiStore } from '../../stores/uiStore';

export function HowToPlayModal() {
  const lang = useUiStore((s) => s.lang);
  const toggleLang = useUiStore((s) => s.toggleLang);
  const helpOpen = useUiStore((s) => s.helpOpen);
  const setHelpOpen = useUiStore((s) => s.setHelpOpen);
  const openTutorial = useUiStore((s) => s.openTutorial);

  if (!helpOpen) return null;

  return (
    <Modal
      open={helpOpen}
      title={translate(lang, 'help.title')}
      onClose={() => setHelpOpen(false)}
      closeLabel={translate(lang, 'common.close')}
      headerRight={<LanguageToggle lang={lang} onToggle={toggleLang} compact />}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5 text-sm text-[#1F2421]">
        <section className="rounded-xl border border-[#E4DEC9] bg-white p-3.5">
          <div className="mb-1.5 flex items-center gap-2 font-bold text-[#1E3A2F]">
            <Gamepad2 size={18} />
            <span>{translate(lang, 'help.controlsTitle')}</span>
          </div>
          <p className="mb-1">{translate(lang, 'help.desktopControls')}</p>
          <p>{translate(lang, 'help.mobileControls')}</p>
        </section>

        <section className="rounded-xl border border-[#E4DEC9] bg-white p-3.5">
          <div className="mb-2 flex items-center gap-2 font-bold text-[#1E3A2F]">
            <Package size={18} />
            <span>{translate(lang, 'help.itemsTitle')}</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Badge tone="green" className="mb-2">
                {translate(lang, 'help.commonHeader')}
              </Badge>
              <ul className="list-disc space-y-0.5 pl-5 text-xs">
                {COMMON_ITEM_IDS.map((id) => (
                  <li key={id}>{translate(lang, `items.${id}`)}</li>
                ))}
              </ul>
            </div>

            <div>
              <Badge tone="yellow" className="mb-2">
                {translate(lang, 'help.rareHeader')}
              </Badge>
              <ul className="list-disc space-y-0.5 pl-5 text-xs">
                {RARE_ITEM_IDS.map((id) => (
                  <li key={id}>{translate(lang, `items.${id}`)}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E4DEC9] bg-white p-3.5">
          <div className="mb-1.5 flex items-center gap-2 font-bold text-[#1E3A2F]">
            <Eye size={18} />
            <span>{translate(lang, 'help.teacherTitle')}</span>
          </div>
          <p className="leading-relaxed">{translate(lang, 'help.teacherRules')}</p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            size="sm"
            variant="secondary"
            icon={<BookOpen size={16} />}
            onClick={() => {
              setHelpOpen(false);
              openTutorial();
            }}
          >
            {translate(lang, 'tutorial.replay')}
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={<X size={16} />}
            onClick={() => setHelpOpen(false)}
          >
            {translate(lang, 'common.close')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
