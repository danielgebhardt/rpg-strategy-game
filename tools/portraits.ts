/**
 * Contact sheets of the portraits (SPOILERS: the sheet of everyone shows faces the story keeps back).
 * `npx tsx tools/portraits.ts out.png` everyone in all six moods, `... out.png one` everyone once, `... out.png grand` every promotion,
 * `... out.png some <id>...` those, in all moods, `... out.png row <id>...` those, once each. PX=192 is their size in the game.
 */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { CAST } from '../src/data/cast';
import { CLASSES } from '../src/data/classes';
import { MOODS, paintPortrait, SAT } from '../src/art/portrait';

const [out, mode = 'all', ...ids] = process.argv.slice(2);
const grand = Object.values(CAST).flatMap((p) => (CLASSES[p.klass].into ?? []).map((k) => `${p.id}:${k}`));
const moods = (who: string[]) => who.flatMap((id) => MOODS.map((m) => paintPortrait(id, m)));
const once = (who: string[]) => who.map((id) => paintPortrait(id));
const pics = mode === 'one' ? once(SAT) : mode === 'grand' ? once(grand) : mode === 'row' ? once(ids) : moods(mode === 'some' ? ids : SAT);
const px = Number(process.env.PX ?? 240);
const across = mode === 'all' ? 12 : mode === 'one' ? 8 : 6;
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch({ executablePath: existsSync(exe) ? exe : undefined });
const page = await browser.newPage({ viewport: { width: px * Math.min(across, pics.length), height: px } });
await page.setContent(`<body style="margin:0;background:#e6d5b0;font-size:0">${pics.map((s) => `<img width="${px}" height="${px}" src="data:image/svg+xml,${encodeURIComponent(s)}">`).join('')}</body>`);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
