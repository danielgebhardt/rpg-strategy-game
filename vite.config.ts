import { defineConfig } from 'vite';

const run = process.env.GITHUB_RUN_NUMBER;

export default defineConfig({
  // relative paths: published under /rpg-strategy-game/
  base: './',
  define: { __APP_VERSION__: JSON.stringify(run ? `0.1.${run}` : 'dev') },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
});
