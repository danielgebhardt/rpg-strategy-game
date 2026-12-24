/**
 * Where a battle takes too long for one frame, and how long each turn takes to watch: npx tsx tools/hitches.ts <battle>...
 * Counts the work of the page itself, not of the graphics card. Times are for the machine this runs on.
 */
import { open } from './lib';
import { saveAt } from './saves';
import { ROUTE } from '../src/story/route';

async function one(id: string) {
  const at = ROUTE.findIndex((s) => s.k === 'battle' && s.id === id);
  const s = await open({ storage: { 'ninthbridge.save.auto.v1': JSON.stringify(saveAt(at, undefined, true)), 'ninthbridge.settings.v1': JSON.stringify({ speed: 1, text: 0 }) } });
  const p = s.page;
  await p.click('text=Continue');
  const mode = () => p.evaluate(() => (window as any).__nb.app.fight?.state?.mode);
  const quiet = async () => {
    if (await p.evaluate(() => document.body.classList.contains('talking'))) await p.keyboard.press('Escape');
  };
  for (let i = 0; i < 60 && (await mode()) !== 'deploy'; i++) await quiet(), await s.run(200, 40, false), await p.waitForTimeout(30);
  await p.keyboard.press('Enter');
  for (let i = 0; i < 200 && (await mode()) !== 'idle'; i++) await quiet(), await s.run(200, 40, false), await p.waitForTimeout(30);
  // the work behind pointing at every tile
  const hover = await p.evaluate(() => {
    const f = (window as any).__nb.app.fight;
    const out: number[] = [];
    for (let y = 0; y < f.b.field.h; y++)
      for (let x = 0; x < f.b.field.w; x++) {
        const t = performance.now();
        f.hover([x, y]);
        out.push(performance.now() - t);
      }
    out.sort((a, b) => b - a);
    return { worst: out[0], mean: out.reduce((a, c) => a + c, 0) / out.length };
  });
  // the battle on Auto, a sixtieth of a second at a time
  await p.keyboard.press('t');
  const r = await p.evaluate(async () => {
    const a = (window as any).__nb.app;
    a.scene.stage.render = () => {};
    // what the slow frames were busy with
    let busy: Record<string, number> = {};
    const watch = (o: any, k: string) => {
      const f = o[k];
      o[k] = function (...x: unknown[]) {
        const t = performance.now();
        try {
          return f.apply(this, x);
        } finally {
          busy[k] = (busy[k] ?? 0) + performance.now() - t;
        }
      };
    };
    for (const k of ['rebuild', 'effects', 'add', 'swap']) watch(a.scene, k);
    for (const k of ['emit', 'quad', 'glow']) watch(a.scene.fx, k);
    for (const k of ['turns', 'heads', 'goals', 'card', 'commands']) watch(a.fight.hud, k);
    for (const k of ['show', 'path']) watch(a.scene.over, k);
    for (const k of ['idle', 'write', 'aims', 'strip']) watch(a.fight, k);
    const slow: { ms: number; turn: number; what: string }[] = [];
    const turns: { side: string; ms: number; idle: boolean }[] = [];
    const saves: number[] = [];
    const set = Storage.prototype.setItem;
    let size = 0;
    Storage.prototype.setItem = function (k: string, v: string) {
      const t = performance.now();
      set.call(this, k, v);
      saves.push(performance.now() - t);
      if (k.includes('save')) size = v.length;
    };
    let turn = -1;
    let since = 0;
    let clock = 0;
    let who: any = null;
    let was = '';
    const t0 = performance.now();
    while (performance.now() - t0 < 20000 && a.fight?.b && !a.fight.b.over) {
      const b = a.fight.b;
      if (document.body.classList.contains('talking')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (b.active && b.turn !== turn) {
        if (who) turns.push({ side: who.side, ms: clock - since, idle: `${who.x},${who.y},${who.acts ?? 0}` === was });
        turn = b.turn;
        since = clock;
        who = b.units.find((u: any) => u.id === b.active);
        was = `${who.x},${who.y},${who.acts ?? 0}`;
      }
      busy = {};
      const t = performance.now();
      a.step(16.7);
      // promises between the frames belong to the frame
      await new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = ok; c.port2.postMessage(0); });
      const ms = performance.now() - t;
      clock += 16.7;
      if (ms > 12) slow.push({ ms, turn: b.turn, what: `${who?.id ?? ''}: ${Object.entries(busy).filter(([, v]) => v > 2).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ')}` });
    }
    slow.sort((x, y) => y.ms - x.ms);
    const mean = (n: number[]) => Math.round(n.reduce((x, y) => x + y, 0) / Math.max(1, n.length));
    return {
      frames: Math.round(clock / 16.7), round: a.fight?.b?.round, slow: slow.length, worst: slow.slice(0, 6).map((q) => `${q.ms.toFixed(0)} ms (turn ${q.turn}, ${q.what})`),
      foe: mean(turns.filter((q) => q.side === 'foe').map((q) => q.ms)), ours: mean(turns.filter((q) => q.side !== 'foe').map((q) => q.ms)), turns: turns.length, saveMs: Math.max(0, ...saves).toFixed(1), saveSize: size,
    };
  });
  console.log(id, `pointing: ${hover.mean.toFixed(1)} ms, at worst ${hover.worst.toFixed(1)}`, JSON.stringify(r), s.errors.slice(0, 2).join('\n'));
  await s.stop();
}
await Promise.all(process.argv.slice(2).map(one));
