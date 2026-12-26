/** Contact sheets of the portraits (SPOILERS): `/faces.html?who=tamsin,edda&moods=1&k=2` */
import type { Mood } from './art/portrait/index.ts';
import { CAST } from './story/cast.ts';
import { BOSSES } from './story/looks.ts';
import { picture } from './art/faces.ts';
import { PEOPLE } from './story/people.ts';
const q = new URLSearchParams(location.search), all = [...Object.keys(CAST), ...Object.keys(BOSSES), ...Object.keys(PEOPLE)], who = q.get('who')?.split(',') ?? all, k = Number(q.get('k') ?? 2), t0 = performance.now();
for (const id of who) for (const m of (q.has('moods') ? ['plain', 'glad', 'sad', 'angry', 'shock', 'shut'] : ['plain']) as Mood[]) { const c = picture(id, m); c.style.width = `${160 * k}px`; document.body.append(c); }
console.log('ms each', (performance.now() - t0) / document.querySelectorAll('canvas').length); (window as unknown as { ready: boolean }).ready = true;
