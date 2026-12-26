/**
 * Plays a battle with random clicks and keys, reloading the page now and then, and says if it hangs or breaks:
 * npx tsx tools/monkey.ts <battle | trial:1> [seed] [seconds] [1440x790]. An odd seed plays with lasting losses.
 */
import { open } from './lib';
import { saveAt } from './saves';
import { ROUTE } from '../src/story/route';
const [id, seed0 = '1', secs = '50', size='1440x790'] = process.argv.slice(2);
let r = Number(seed0) * 7919 + 13;
const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
const [w,hh]=size.split('x').map(Number);
const trial = id.match(/^trial:(\d)$/)?.[1];
const at = ROUTE.findIndex((s) => s.k === 'battle' && s.id === id);
if (at < 0 && !trial) throw new Error(`${id} is not a battle of the route`);
const g = saveAt(Math.max(at, 0), undefined, true); g.lasting = Number(seed0) % 2 === 1;
const s = await open({ w, h: hh, storage: { 'ninthbridge.save.auto.v1': JSON.stringify(g), 'ninthbridge.settings.v1': JSON.stringify({ speed: 4, text: 0, autoFace: rnd() < 0.3, confirm: rnd() < 0.7 }) } });
const p = s.page;
await p.evaluate(() => { (window as any).__nb.app.scene.stage.render = () => {}; });
const run = (ms: number) => p.evaluate(async (ms) => { const a = (window as any).__nb.app; for (let t = 0; t < ms; t += 50) { a.step(50); await new Promise((r) => setTimeout(r, 0)); } }, ms);
await run(300);
if (trial) await p.click('text=Test battles'), await p.click(`.trials .lcard:nth-child(${trial})`);
else await p.click('text=Continue');
const look = () => p.evaluate(() => { const n = (window as any).__nb; const f = n.app.fight; const g = n.story.g; return { step: g?.step ?? -1, talk: document.body.classList.contains('talking'), win: document.querySelector('.win')?.className ?? '', camp: !!document.querySelector('.camp'), mode: f?.state?.mode, busy: f?.state?.busy, over: f?.b?.over, turn: f?.b?.turn, round: f?.b?.round, active: f?.b?.active, strikes: f?.b?.strikes, kept: g?.fight ? 1 : 0 , title: !!document.querySelector('.tmenu')}; });
const t0 = Date.now(); let last = '', still = 0, lost = 0; let n = 0; const log: string[] = []; let reloads = 0, ends = 0, strikes = 0;
const act = (a: string) => { log.push(a); if (log.length > 14) log.shift(); };
while (Date.now() - t0 < Number(secs) * 1000) {
  if (s.errors.length) break;
  const q = await look(); n++;
  const key = JSON.stringify(q);
  if (q.mode === 'watch' && !q.win && !q.talk) { if (key === last) still++; else still = 0; if (still > 25) { console.log('HANG?', id, seed0, key, log.join(' ')); break; } }
  else still = 0;
  last = key;
  if (q.step !== at && q.step >= 0 && !q.mode) { ends++; if (ends) { console.log('left battle', key); break; } }
  if (q.step < 0 && !q.title && !trial) { if (!lost) lost = Date.now(); if (Date.now() - lost > 6000) { console.log('NOWHERE?', id, seed0, key, log.join(' '), await p.evaluate(() => document.getElementById('ui')!.innerHTML.slice(0, 300))); break; } } else lost = 0;
  if (q.title && !(trial && n < 40)) { console.log('at title', log.join(' ')); break; }
  if (q.talk) { act('talk'); await p.keyboard.press(pick(['Enter', 'Escape', ' '])); await run(100); continue; }
  if (q.mode === 'deploy') { act('begin'); if (rnd() < 0.5) await p.mouse.click(300 + rnd() * 800, 200 + rnd() * 380); await p.keyboard.press('Enter'); await run(300); continue; }
  if (q.win) {
    if (q.win.includes('results')) { console.log('won', key); break; }
    const b = pick(await p.$$('.shade:last-child .win button'));
    if (q.win.includes('ledger') && (await p.$('.strikeb')) && rnd() < 0.7) { strikes++; act('strike'); const q = pick(await p.$$('.strikeb')); await q.click().catch(() => {}); await q.click({ timeout: 300 }).catch(() => {}); }
    else { const txt = (await b?.textContent()) ?? ''; act('win:' + txt.slice(0, 12)); if (/title|camp|Give up/.test(txt) && rnd() < 0.8) await p.keyboard.press('Escape'); else await b?.click({ timeout: 1000 }).catch(() => {}); if (rnd() < 0.3) await p.keyboard.press('Escape'); }
    await run(150); continue;
  }
  if (!q.mode) { await run(200); continue; }
  const c = rnd();
  if (c < 0.012 && q.kept) { act('RELOAD'); reloads++; await p.reload(); await p.waitForFunction(() => !!(window as any).__nb?.app.scene.field); await p.evaluate(() => { const a = (window as any).__nb.app; a.manual = true; a.scene.stage.autoQuality = false; a.scene.stage.render = () => {}; }); await run(400); await p.click('text=Continue'); await run(1500); continue; }
  if (c < 0.4) { const k = pick(['1', '2', '3', '4', '5', 'i', ' ', ' ', 'Enter', 'Enter', 'Enter', 'Tab', 'Tab', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'z', 'l', 'g', 't', 'Escape', 'q', 'e', 'c']); act(k); await p.keyboard.press(k); }
  else if (c < 0.85) {
    const xy = await p.evaluate(([a, foe]) => { const n = (window as any).__nb; const f = n.app.fight; if (!f?.b?.units.length) return [5, 5]; const us = f.b.units.filter((u: any) => u.hp > 0 && (foe < 0.6 ? u.side === 'foe' : true)); const me = f.b.units.find((u: any) => u.id === f.b.active) ?? f.b.units[0]; const t = foe < 0.6 && us.length ? us[Math.floor(a * us.length)] : { x: me.x + Math.round(a * 8 - 4), y: me.y + Math.round(((a * 97) % 1) * 8 - 4) }; const st = n.app.scene.stage; const F = f.b.field; const X = Math.max(0, Math.min(F.w - 1, t.x)), Y = Math.max(0, Math.min(F.h - 1, t.y)); const q = st.project(X + 0.5, F.z[Y * F.w + X] * 0.4, Y + 0.5); return [q.x, q.y]; }, [rnd(), rnd()]);
    act('click'); await p.mouse.move(xy[0], xy[1]); await p.mouse.click(xy[0], xy[1], { button: rnd() < 0.08 ? 'right' : 'left' });
    if (rnd() < 0.6) await p.mouse.click(xy[0], xy[1]);
  } else { const b = pick(await p.$$('.cmds button, .tools button')); act('btn'); await b?.click({ timeout: 500 }).catch(() => {}); }
  await run(q.mode === 'watch' ? 700 : 200);
}
console.log(id, seed0, 'steps', n, 'reloads', reloads, 'strikes', strikes, log.slice(-4).join(' '), JSON.stringify(await look().catch(() => 'gone')), s.errors.slice(0, 3).join('\n') || 'no errors');
await s.stop();
