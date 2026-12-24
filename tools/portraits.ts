/**
 * Contact sheets of the portraits (SPOILERS: the sheet of everyone shows faces the story keeps back).
 * `npx tsx tools/portraits.ts out.png` everyone in all six moods, `... out.png one` everyone once, `... out.png grand` every promotion,
 * `... out.png some <id>...` those, in all moods,
 * `... out.png row <id>...` those, once each. SCALE=3 for bigger pixels.
 */
import { CAST } from '../src/data/cast';
import { CLASSES } from '../src/data/classes';
import { MOODS, paintPortrait, SAT } from '../src/art/portrait';
import type { PixelCanvas } from '../src/art/pixel';
import { sheet } from './png';

const [out, mode = 'all', ...ids] = process.argv.slice(2);
const wrap = (c: PixelCanvas[], n: number) => Array.from({ length: Math.ceil(c.length / n) }, (_, i) => c.slice(i * n, i * n + n));
const moods = (who: string[], people: number) => wrap(who.flatMap((id) => MOODS.map((m) => paintPortrait(id, m))), people * MOODS.length);
const grand = Object.values(CAST).flatMap((p) => (CLASSES[p.klass].into ?? []).map((k) => `${p.id}:${k}`));
const rows = mode === 'one' ? wrap(SAT.map((id) => paintPortrait(id)), 7) : mode === 'grand' ? wrap(grand.map((id) => paintPortrait(id)), 6) : mode === 'some' ? moods(ids, 1) : mode === 'row' ? wrap(ids.map((id) => paintPortrait(id)), 6) : moods(SAT, 2);
sheet(rows, out, Number(process.env.SCALE ?? 2), 0xe6d5b0);
