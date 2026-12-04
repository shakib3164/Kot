import type { LanguageCode } from '@kot/shared';
import { create } from 'zustand';

const KEY_LANG = 'kot_lang';
const KEY_MUTED = 'kot_audio_muted';
const KEY_TUTORIAL = 'kot_tutorial_seen';
const KEY_PLAYER_NAME = 'kot_player_name';

function safeGet(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function initialLang(): LanguageCode {
  return safeGet(KEY_LANG) === 'bn' ? 'bn' : 'en';
}

export interface UiStoreState {
  lang: LanguageCode;
  audioMuted: boolean;
  tutorialOpen: boolean;
  tutorialSeen: boolean;
  helpOpen: boolean;
  playerName: string;
  setLang: (lang: LanguageCode) => void;
  toggleLang: () => void;
  setAudioMuted: (muted: boolean) => void;
  toggleAudioMuted: () => void;
  openTutorial: () => void;
  closeTutorial: (markSeen?: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  setPlayerName: (name: string) => void;
}

const initialTutorialSeen = safeGet(KEY_TUTORIAL) === '1';

export const useUiStore = create<UiStoreState>((set, get) => ({
  lang: initialLang(),
  audioMuted: safeGet(KEY_MUTED) === '1',
  tutorialOpen: !initialTutorialSeen,
  tutorialSeen: initialTutorialSeen,
  helpOpen: false,
  playerName: safeGet(KEY_PLAYER_NAME) ?? '',

  setLang: (lang) => {
    safeSet(KEY_LANG, lang);
    set({ lang });
  },

  toggleLang: () => {
    const next: LanguageCode = get().lang === 'en' ? 'bn' : 'en';
    safeSet(KEY_LANG, next);
    set({ lang: next });
  },

  setAudioMuted: (muted) => {
    safeSet(KEY_MUTED, muted ? '1' : '0');
    set({ audioMuted: muted });
  },

  toggleAudioMuted: () => {
    const next = !get().audioMuted;
    safeSet(KEY_MUTED, next ? '1' : '0');
    set({ audioMuted: next });
  },

  openTutorial: () => set({ tutorialOpen: true }),

  closeTutorial: (markSeen = true) => {
    if (markSeen) {
      safeSet(KEY_TUTORIAL, '1');
      set({ tutorialOpen: false, tutorialSeen: true });
    } else {
      set({ tutorialOpen: false });
    }
  },

  setHelpOpen: (open) => set({ helpOpen: open }),

  setPlayerName: (name) => {
    safeSet(KEY_PLAYER_NAME, name);
    set({ playerName: name });
  },
}));
