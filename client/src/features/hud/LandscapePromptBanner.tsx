import { Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { translate } from '../../i18n';
import { useUiStore } from '../../stores/uiStore';

export function LandscapePromptBanner() {
  const lang = useUiStore((s) => s.lang);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#8B5A2B] bg-[#F4D35E] px-3 py-1.5 text-xs font-bold text-[#1F2421] sm:hidden landscape:hidden">
      <div className="flex items-center gap-2">
        <Smartphone size={16} className="shrink-0 rotate-90" />
        <span>{translate(lang, 'hud.rotateHint')}</span>
      </div>
      <Button
        size="sm"
        variant="secondary"
        aria-label={translate(lang, 'common.close')}
        onClick={() => setDismissed(true)}
        icon={<X size={14} />}
      />
    </div>
  );
}
