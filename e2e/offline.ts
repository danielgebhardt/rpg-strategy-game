/** The browser check of the installed game: Chrome finds nothing that stands in the way of installing it, and it opens again without a connection. `npx tsx e2e/offline.ts` */
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { serve } from '../tools/lib';

const must = (ok: unknown, what: string) => {
  if (!ok) throw new Error(what);
  console.log(`ok  ${what}`);
};
const site = await serve();
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch({ executablePath: existsSync(exe) ? exe : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const cdp = await p.context().newCDPSession(p);
  await p.goto(site.url);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((r) => setTimeout(r, 300))));
  const m = await cdp.send('Page.getAppManifest');
  must(m.data && !m.errors.length, 'the manifest is read without errors');
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // a window of its own kind that these checks always have
  const bad = installabilityErrors.filter((e) => e.errorId !== 'in-incognito');
  must(!bad.length, `it can be installed${bad.length ? `: ${JSON.stringify(bad)}` : ''}`);
  site.stop();
  await p.context().setOffline(true);
  await p.reload();
  await p.waitForSelector('.tmenu', { timeout: 30000 });
  must(await p.evaluate(() => document.fonts.check('20px "IM Fell English SC"')), 'and opens without a connection');
} finally {
  await browser.close();
  site.stop();
}
