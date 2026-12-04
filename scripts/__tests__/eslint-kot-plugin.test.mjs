import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';
import { kotPlugin } from '../eslint-kot-plugin.mjs';

function lintCode(code, filename) {
  const linter = new Linter({ configType: 'flat' });
  return linter.verify(
    code,
    [
      {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: {
          parser: tseslint.parser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { kot: kotPlugin },
        rules: {
          'kot/layer-boundaries': 'error',
          'kot/no-emoji-in-buttons': 'error',
        },
      },
    ],
    filename,
  );
}

describe('eslint-kot-plugin', () => {
  it('blocks Unicode emojis inside <button> and <Button>', () => {
    const messages = lintCode(
      'export function Demo() { return <Button>🚀 Launch</Button>; }',
      'client/src/components/ui/Demo.tsx',
    );
    expect(messages.some((m) => m.ruleId === 'kot/no-emoji-in-buttons')).toBe(true);
  });

  it('allows Lucide icons and clean text inside <Button>', () => {
    const messages = lintCode(
      'export function Demo() { return <Button><Play /> Start Class</Button>; }',
      'client/src/components/ui/Demo.tsx',
    );
    expect(messages).toHaveLength(0);
  });

  it('blocks cross-feature imports in client/src/features/', () => {
    const messages = lintCode(
      "import { Foo } from '../hud/Foo';",
      'client/src/features/lobby/LobbyForm.tsx',
    );
    expect(messages.some((m) => m.ruleId === 'kot/layer-boundaries')).toBe(true);
  });

  it('blocks socket.io-client imports in client/src/game/', () => {
    const messages = lintCode(
      "import { io } from 'socket.io-client';",
      'client/src/game/ClassroomCanvas.tsx',
    );
    expect(messages.some((m) => m.ruleId === 'kot/layer-boundaries')).toBe(true);
  });

  it('blocks socket.io imports in server/src/engine/', () => {
    const messages = lintCode(
      "import { Server } from 'socket.io';",
      'server/src/engine/classroomEngine.ts',
    );
    expect(messages.some((m) => m.ruleId === 'kot/layer-boundaries')).toBe(true);
  });
});
