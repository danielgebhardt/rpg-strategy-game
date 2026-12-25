import { defineConfig } from 'vite';
import { webApp } from './scripts/lib/webapp.ts';

const run = process.env.GITHUB_RUN_NUMBER;

export default defineConfig({
  // relative paths: published under /rpg-strategy-game/
  base: './',
  plugins: [webApp()],
  define: { __APP_VERSION__: JSON.stringify(run ? `0.1.${run}` : 'dev') },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
});
