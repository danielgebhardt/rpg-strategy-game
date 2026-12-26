/** Plays a battle by tapping, as a person would, with the choices of the player on paper. Run in the page by tools/through.ts. */
import { decide, inTurn } from './sim.ts';
import * as R from '../src/rules/battle.ts';
type Fight = import('../src/game/fight.ts').Fight;
const shown = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter((e) => !e.closest('.out')).pop();
let stuck = 0, last = '';
/** the next tap; says what it did */
export function step(bn: { app: import('../src/game/app.ts').App; game: import('../src/game/campaign.ts').Campaign }): string {
  const veil = shown('.veil'), skip = shown('#skip'), stage = shown('.stage'), f = bn.game.fight as unknown as (Fight & Record<string, never>) | null, a = bn.game.atlas as unknown as { walking: boolean } | null;
  const did = (s: string) => { if (s === last && s !== '-') { if (++stuck > 60) return `STUCK ${s}`; } else stuck = 0; last = s; return s; };
  if (stage) { const l = stage.querySelector('.speech p')?.textContent ?? ''; (window as unknown as { __said: Set<string> }).__said ??= new Set(); if (l) (window as unknown as { __said: Set<string> }).__said.add(l); if (skip) skip.click(); else stage.click(); return did('talk'); }
  if (veil) { const b = veil.querySelector<HTMLElement>('#yes, #retry, #battle, .ask .btn.main') ; if (veil.querySelector('#retry')) return 'LOST'; if (b) { b.click(); return did(`button ${b.id}`); } if (veil.matches('.clear, .dim') || veil.querySelector('.levelup')) { veil.click(); return did('news'); } if (veil.querySelector('#close')) { veil.querySelector<HTMLElement>('#close')!.click(); return did('close'); } return did('veil?'); }
  if (a && !a.walking) { const m = shown('#march'); if (m) { m.click(); return did('march'); } return bn.game.g?.next ? '-' : 'MAP'; }
  if (!f || f.busy) return '-';
  const F = f as unknown as { b: import('../src/rules/types.ts').Battle; state: string; tap: (x: number, y: number) => void; view: Fight['view']; def: Fight['def'] }, b = F.b, S = bn.app.stage;
  const tile = (x: number, y: number) => { F.view.look(x, y, true); const [sx, sy] = S.screenAt(x + 0.5, y + 0.6, F.view.field.land.height(x + 0.5, y + 0.6)); F.tap(sx, sy); };
  if (F.state === 'place') { shown('.dock .btn.main')!.click(); return did('begin'); }
  if (F.state === 'aim') { const A = (f as unknown as { aim: { d: { id: string }; w: unknown } }).aim, w = want; if (w && w.act.k !== 'wait' && 'v' in w.act && A.d.id !== w.act.v.id) { const v = w.act.v; tile(v.x, v.y); } shown('#go')!.click(); return did('go'); }
  const act = (t: string) => [...document.querySelectorAll<HTMLElement>('.acts button')].find((e) => e.textContent!.trim() === t);
  if (F.state === 'menu') {
    const w = want!; for (const t of ['Seize', 'Escape', 'Talk', 'Visit', 'Open']) { const e = act(t); if (e) { e.click(); return did(t); } }
    const e = w.act.k === 'attack' ? act('Attack') : w.act.k === 'staff' ? act('Heal') : null; if (e) { e.click(); return did(w.act.k); } act('Wait')!.click(); return did(`wait ${who}`);
  }
  if (F.state === 'picked') { const b2 = shown('#back')!; b2.click(); return did('back'); }
  if (F.state === 'idle') {
    if (b.turn > 40) return `STUCK turn ${b.turn}`; if (b.turn >= 3 && b.rows.some((r) => r.includes('D'))) { b.rows = b.rows.map((r) => r.replaceAll('D', 'i')); F.view.field.change(b.rows); }
    const open = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.done && !u.carriedBy).sort(inTurn); if (!open.length) { shown('#end')?.click(); return did('end'); }
    for (let pass = 0; pass < 3; pass++) for (const u of open) {
      const p = decide(b, u, pass); if (pass < 2 && p.s < 0) continue; want = p; who = u.id; if (p.act.k === 'drink') { p.act = { k: 'wait' }; }
      tile(u.x, u.y); if (p.x === u.x && p.y === u.y) tile(u.x, u.y); else tile(p.x, p.y); return did(`move ${u.id} ${p.x},${p.y} ${p.act.k}`);
    }
  }
  return did(`? ${F.state}`);
}
let want: ReturnType<typeof decide> | null = null, who = '';
void R;
