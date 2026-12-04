import type { LanguageCode } from '@kot/shared';
import bn from './bn.json';
import en from './en.json';

export type TranslationDict = typeof en;

const DICTIONARIES: Readonly<Record<LanguageCode, TranslationDict>> = {
  en,
  bn,
};

function lookupPath(dict: TranslationDict, key: string): string {
  const parts = key.split('.');
  let current: unknown = dict;

  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }

  return typeof current === 'string' ? current : key;
}

export function translate(
  lang: LanguageCode,
  key: string,
  vars?: Readonly<Record<string, string | number>>,
): string {
  const raw = lookupPath(DICTIONARIES[lang], key);
  if (!vars) {
    return raw;
  }
  return raw.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const val = vars[name];
    return val !== undefined ? String(val) : `{${name}}`;
  });
}

export { en, bn };
