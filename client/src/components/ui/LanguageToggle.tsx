import type { LanguageCode } from '@kot/shared';
import { Languages } from 'lucide-react';
import { translate } from '../../i18n';
import { Button } from './Button';

export interface LanguageToggleProps {
  lang: LanguageCode;
  onToggle: () => void;
  compact?: boolean;
}

export function LanguageToggle({ lang, onToggle, compact = false }: LanguageToggleProps) {
  const label = compact ? (lang === 'en' ? 'EN' : 'বাংলা') : translate(lang, 'common.languageLabel');

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onToggle}
      aria-label={translate(lang, 'common.languageLabel')}
      icon={<Languages size={18} strokeWidth={2.25} />}
    >
      {label}
    </Button>
  );
}
