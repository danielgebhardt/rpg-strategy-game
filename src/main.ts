import '@fontsource/im-fell-english-sc/400.css';
import '@fontsource/alegreya/400.css';
import '@fontsource/alegreya/500.css';
import '@fontsource/alegreya/400-italic.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/500.css';
import '@fontsource/alegreya-sans/700.css';
import './style.css';
import { App } from './game/app';

void new App().start();

// kept on the device, so that it can be installed and also plays without a connection (scripts/lib/webapp.ts)
if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load', () => void navigator.serviceWorker.register('sw.js').catch(() => {}));
