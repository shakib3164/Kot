import type { LanguageCode } from '@kot/shared';
import { Volume2, VolumeX } from 'lucide-react';
import { translate } from '../../i18n';
import { Button } from './Button';

export interface MuteToggleProps {
  lang: LanguageCode;
  muted: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function MuteToggle({ lang, muted, onToggle, compact = false }: MuteToggleProps) {
  const label = translate(lang, muted ? 'common.unmute' : 'common.mute');
  const icon = muted ? <VolumeX size={18} strokeWidth={2.25} /> : <Volume2 size={18} strokeWidth={2.25} />;

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onToggle}
      aria-label={label}
      title={label}
      icon={icon}
    >
      {compact ? null : label}
    </Button>
  );
}
