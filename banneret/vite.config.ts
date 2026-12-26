import { defineConfig } from 'vite';
import { webApp } from './scripts/webapp.ts';
export default defineConfig({ base: './', plugins: [webApp()], build: { target: 'es2022', chunkSizeWarningLimit: 4000 }, server: { port: 5210, strictPort: true } });
