/// <reference types="vitest/config" />
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Deployed as a GitHub Pages project site (vnaidin/game-collection), served under
// /game-collection/ rather than the domain root. Keep the dev server at "/" though.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/game-collection/' : '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
}));
