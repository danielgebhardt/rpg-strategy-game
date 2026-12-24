/** Pictures of a battle at its telling moments, to look at: npx tsx tools/look.ts <dir> [width] [height] */
import { mkdirSync } from 'node:fs';
import { open } from './lib';
const dir = process.argv[2] ?? '/tmp/look';
mkdirSync(dir, { recursive: true });
const s = await open({ w: Number(process.argv[3] ?? 1440), h: Number(process.argv[4] ?? 790) });
const p = s.page;
const state = () => p.evaluate(() => { const f = (window as any).__nb.app.fight; return { ...f.state, active: f.b.active, talk: document.body.classList.contains('talking'), over: f.b.over }; });
/** until somebody of ours may choose */
async function mine() {
  for (let i = 0; i < 200; i++) {
    const q = await state();
    if (q.talk) await p.keyboard.press('Escape');
    if (q.mode === 'idle' || q.over) return q;
    await s.run(400);
  }
}
await s.run(600);
await s.shot(`${dir}/1-deploy.png`);
await p.keyboard.press('Enter');
await mine();
await s.run(500);
await s.shot(`${dir}/2-idle.png`);
const at = (x: number, y: number) => p.evaluate(([x, y]) => { const s = (window as any).__nb.app.scene; const f = s.field; return s.stage.project(x + 0.5, f.z[y * f.w + x] * 0.4 + 0.1, y + 0.5); }, [x, y]);
let shots = 3;
for (let turn = 0; turn < 7; turn++) {
  const q = await mine();
  if (q?.over) break;
  await s.run(700);
  // whoever can be attacked: hover, choose, go
  const foe = await p.evaluate(() => { const f = (window as any).__nb.app.fight; const u = f.b.units.find((x: any) => x.id === f.b.active); return f.strikable(u, 'attack').map((t: any) => [t.x, t.y])[0] ?? null; });
  if (foe) {
    const c = await at(foe[0], foe[1]);
    await p.mouse.move(c.x, c.y - 18);
    await s.run(300);
    if (shots < 12) await s.shot(`${dir}/${shots++}-hover.png`);
    await p.mouse.click(c.x, c.y - 18);
    await s.run(100);
    await p.keyboard.press('Enter');
    for (let i = 0; i < 6; i++) {
      await s.run(330);
      if (turn < 4 && i % 2) await s.shot(`${dir}/${shots++}-play${i}.png`);
    }
  }
  for (let i = 0; i < 30; i++) {
    const q = await state();
    if (q.mode === 'idle' || q.mode === 'face' || q.over) break;
    await s.run(300);
  }
  if ((await state()).mode === 'idle') await p.keyboard.press('Space');
  await s.run(100);
  if (turn === 1) await s.shot(`${dir}/${shots++}-face.png`);
  await p.keyboard.press('Enter');
  await s.run(200);
}
await mine();
await p.keyboard.press('2');
await s.run(300);
await s.shot(`${dir}/${shots++}-skill.png`);
await p.keyboard.press('Escape');
await p.keyboard.press('l');
await s.run(300);
await s.shot(`${dir}/${shots++}-ledger.png`);
console.log(s.errors.slice(0, 6).join('\n') || 'no errors');
await s.stop();
