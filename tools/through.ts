/** Plays the route from one step to another on Auto with a company strong enough to get there, sides too, and says what broke: npx tsx tools/through.ts <from> <to> [shots dir] */
import { open } from './lib';
import { saveAt } from './saves';
import { ROUTE, SIDES } from '../src/story/route';
import { battleOf } from '../src/story/battles';

const num = (a: string | undefined, or: number) => (a === undefined ? or : /^\d+$/.test(a) ? Number(a) : ROUTE.findIndex((s) => 'id' in s && s.id === a));
const [from, to] = [num(process.argv[2], 0), num(process.argv[3], ROUTE.length)];
const dir = process.argv[4];
const start = saveAt(from, undefined, true);
const s = await open({ storage: { 'ninthbridge.save.auto.v1': JSON.stringify(start), 'ninthbridge.settings.v1': JSON.stringify({ speed: 4, text: 0 }) } });
const p = s.page;
await s.run(300);
await p.click('text=Continue');
const look = () =>
  p.evaluate(() => {
    const n = (window as any).__nb;
    const f = n.app.fight;
    const g = n.story.g;
    return { step: g?.step ?? -1, talk: document.body.classList.contains('talking'), chapter: !!document.querySelector('.chapter'), win: document.querySelector('.win')?.className ?? '', camp: !!document.querySelector('.camp'), ready: !!document.querySelector('.ready'), id: f?.b?.id ?? '', mode: f?.state?.mode ?? '', auto: f?.state?.auto ?? false, over: f?.b?.over ?? null, done: Object.keys(g?.done ?? {}), round: f?.b?.round ?? 0 };
  });
const seen = new Set<string>();
let was = '';
const t0 = Date.now();
for (let i = 0; i < 4000; i++) {
  const q = await look();
  const now = `${q.step}/${q.id}`;
  if (q.win) console.log('   ', q.win, q.id);
  if (now !== was) console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s  step ${q.step} ${JSON.stringify(ROUTE[q.step] ?? 'end')} ${q.id}`), (was = now);
  if (q.step >= to || (q.step < 0 && i > 20)) break;
  if (s.errors.length) break;
  if (q.talk) await p.keyboard.press('Enter');
  else if (q.chapter) await p.click('.chapter').catch(() => {});
  else if (q.win.includes('worldmap')) {
    const side = SIDES.find((x) => !q.done.includes(x.battle) && !seen.has(x.battle) && q.done.includes(x.after));
    if (side) {
      seen.add(side.battle);
      const name = battleOf(side.battle).id;
      await p.evaluate((n) => (document.querySelector(`[data-id="${n}"]`) as HTMLElement)?.click(), name);
      await s.run(80);
    }
    await p.click('.win.worldmap .btn');
  } else if (q.over === 'lost' && q.win) {
    console.log(`    LOST ${q.id} in round ${q.round}`);
    await p.click('text=Start the battle again');
  } else if (q.win.includes('ask') && (await p.isVisible('.win.ask .btn:text-is("Set out")'))) await p.click('.win.ask .btn:text-is("Set out")');
  else if (q.win.includes('ask') && (await p.isVisible('.win.ask >> text=Later'))) await p.click('.win.ask >> text=Later');
  else if (q.win.includes('results') || q.win.includes('ask') || q.win.includes('chend')) await p.click('.win .btn.main');
  else if (q.win) throw new Error(`a window nobody expected: ${q.win} ${await p.textContent('.win')}`);
  else if (q.mode === 'deploy') {
    if (dir) await s.run(300), await s.shot(`${dir}/${q.id}-0.png`);
    await p.keyboard.press('Enter');
    await p.keyboard.press('t');
  } else if (q.ready) {
    await p.waitForTimeout(450);
    await p.click('.ready .setout', { timeout: 1500 }).catch(() => {});
  } else if (q.camp && !q.mode) {
    await p.waitForTimeout(450);
    await p.keyboard.press('Enter');
  } else if (dir && q.round === 4 && !seen.has(`shot${q.id}`)) seen.add(`shot${q.id}`), await s.shot(`${dir}/${q.id}-4.png`);
  await s.run(q.mode === 'watch' || q.mode === 'idle' ? 900 : 260, 60);
}
console.log('ended at', JSON.stringify(await look()), s.errors.slice(0, 5).join('\n') || 'no errors');
await s.stop();
