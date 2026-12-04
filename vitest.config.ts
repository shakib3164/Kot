import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedAlias = path.resolve(__dirname, 'shared/src/index.ts');

export default defineConfig({
  resolve: {
    alias: {
      '@kot/shared': sharedAlias,
    },
  },
  test: {
    projects: [
      {
        resolve: { alias: { '@kot/shared': sharedAlias } },
        test: {
          name: 'node',
          globals: true,
          environment: 'node',
          include: [
            'shared/src/**/*.test.ts',
            'server/src/**/*.test.ts',
            'scripts/**/*.test.mjs',
          ],
        },
      },
      {
        resolve: { alias: { '@kot/shared': sharedAlias } },
        test: {
          name: 'client',
          globals: true,
          environment: 'jsdom',
          include: ['client/src/**/*.test.{ts,tsx}'],
        },
      },
    ],
  },
});
