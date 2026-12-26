/** What can be seen as a battle opens: for each one, the foes that are off the screen or under a panel while people are being placed, and on the first turn how small the blue tiles are and where whoever has the turn stands. npx tsx tools/seen.ts [--phone] [--size=844x390] [--shots=<dir>] [battle]... */
import { mkdirSync } from 'node:fs';
import { open } from './lib';
import { saveAt } from './saves';
import { BATTLES } from '../src/story/battles';
import { ROUTE, SIDES } from '../src/story/route';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const small = process.argv.includes('--phone');
const [w, h] = (arg('size') ?? (small ? '844x390' : '1440x790')).split('x').map(Number);
const dir = arg('shots');
if (dir) mkdirSync(dir, { recursive: true });
const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let bad = 0;
for (const d of BATTLES.filter((b) => !ids.length || ids.includes(b.id))) {
  const at = ROUTE.findIndex((q) => q.k === 'battle' && q.id === d.id);
  const side = SIDES.find((q) => q.battle === d.id);
  const s = await open({ w, h, touch: small, storage: { 'ninthbridge.settings.v1': JSON.stringify({ speed: 4, text: 0 }), 'ninthbridge.save.auto.v1': JSON.stringify(saveAt(at >= 0 ? at : ROUTE.findIndex((q) => q.k === 'battle' && q.id === side!.after) + 1, undefined, true)) } });
  const p = s.page;
  await s.run(200);
  await p.evaluate(async (id) => {
    const n = (window as any).__nb;
    const g = JSON.parse(localStorage.getItem('ninthbridge.save.auto.v1')!);
    n.story.g = g;
    document.querySelector('#ui > .title')?.remove();
    void n.story.battle(g, n.battleOf(id));
  }, d.id);
  const mode = () => p.evaluate(() => (window as any).__nb.app.fight?.state?.mode);
  const wait = async (m: string) => {
    for (let i = 0; i < 80 && (await mode()) !== m; i++) {
      if (await p.evaluate(() => document.body.classList.contains('talking'))) await p.keyboard.press('Escape');
      await s.run(400, 60, false);
      await p.waitForTimeout(10);
    }
  };
  await wait('deploy');
  await s.run(900);
  await p.waitForTimeout(450);
  const seen = await p.evaluate(() => {
    const a = (window as any).__nb.app;
    const out: string[] = [];
    let least = 99;
    for (const u of a.fight.b.units) {
      if (u.side === 'hero' || u.thing) continue;
      const q = a.scene.project(u.id, 0.8);
      const e = q && document.elementsFromPoint(q.x, q.y).find((x) => x.closest('.strip, .goalbox, .tools, .card, .cmds, .hintline.on, .spins button, .ground'));
      if (!q || q.x < 0 || q.y < 0 || q.x > innerWidth || q.y > innerHeight) out.push(`${u.name} off`);
      else if (e) out.push(`${u.name} under ${e.closest('.strip, .goalbox, .tools, .card, .cmds, .hintline, .spins, .ground')!.className.split(' ')[0]}`);
    }
    for (const [x, y] of a.fight.open) {
      const [l, r] = [a.scene.spotOf(x, y), a.scene.spotOf(x + 1, y)];
      least = Math.min(least, Math.hypot(l.x - r.x, l.y - r.y));
    }
    return { out, least: Math.round(least), dist: a.scene.stage.dist.toFixed(1) };
  });
  if (dir) await s.shot(`${dir}/${d.id}-0.png`);
  await p.evaluate(() => (window as any).__nb.app.fight.beginNow());
  await wait('idle');
  await s.run(1200);
  const first = await p.evaluate(() => {
    const a = (window as any).__nb.app;
    const f = a.fight;
    if (!f?.u) return 'no turn';
    const over = (x: number, y: number) => x < 0 || y < 0 || x > innerWidth || y > innerHeight || document.elementFromPoint(x, y)?.tagName !== 'CANVAS';
    const q = a.scene.project(f.u.id, 0.6);
    const hid = f.open.filter(([x, y]: number[]) => { const t = a.scene.spotOf(x, y); return over(t.x, t.y); }).length;
    return `${f.u.name} at ${Math.round(q.x)},${Math.round(q.y)}${over(q.x, q.y) ? ' HIDDEN' : ''}; tiles hidden ${hid} of ${f.open.length}`;
  });
  if (dir) await s.shot(`${dir}/${d.id}-1.png`);
  if (seen.out.length) bad++;
  console.log(d.id.padEnd(12), `dist ${seen.dist} tile ${seen.least}px`, seen.out.join(', ') || 'all seen', '|', first, s.errors[0] ?? '');
  await s.stop();
}
console.log(`${bad} battles hide a foe`);
