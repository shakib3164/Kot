import { ALL_ITEMS } from '@kot/shared';
import { fireEvent, render, screen } from '@testing-library/react';
import { Play } from 'lucide-react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../components/ui/Button';
import { bn, en, translate } from '../i18n';
import { useUiStore } from '../stores/uiStore';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
      expect(typeof v === 'string' && v.trim().length > 0, `Empty value at ${full}`).toBe(true);
    }
  }
  return keys.sort();
}

describe('i18n en & bn dictionaries', () => {
  it('maintains 100% key parity between en.json and bn.json', () => {
    const enKeys = collectKeys(en as unknown as Record<string, unknown>);
    const bnKeys = collectKeys(bn as unknown as Record<string, unknown>);
    expect(bnKeys).toEqual(enKeys);
  });

  it('includes localized names for all 17 backpack items in both languages', () => {
    for (const item of ALL_ITEMS) {
      expect(translate('en', item.i18nKey)).not.toBe(item.i18nKey);
      expect(translate('bn', item.i18nKey)).not.toBe(item.i18nKey);
    }
  });

  it('interpolates template variables cleanly', () => {
    expect(translate('en', 'hud.round', { round: 3 })).toBe('Round 3');
    expect(translate('bn', 'hud.round', { round: 3 })).toBe('রাউন্ড 3');
  });
});

describe('Tactile Button & uiStore', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => {
          store.set(key, val);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => {
          store.clear();
        },
      },
    });
  });

  it('renders Lucide icon and label and triggers click', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" icon={<Play size={18} />} onClick={onClick}>
        Start Class
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Start Class' });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('persists lang, mute, and tutorialSeen in localStorage via uiStore', () => {
    const store = useUiStore.getState();
    store.setLang('bn');
    store.setAudioMuted(true);
    store.closeTutorial(true);

    expect(window.localStorage.getItem('kot_lang')).toBe('bn');
    expect(window.localStorage.getItem('kot_audio_muted')).toBe('1');
    expect(window.localStorage.getItem('kot_tutorial_seen')).toBe('1');
  });
});
