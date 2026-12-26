/** The browser check of the test battles: each one opens from the first page, is played on Auto to its end and goes back there, and nothing is written to any save. `npx tsx e2e/trials.ts [n]` */
import { TRIALS } from '../src/data/trials';
import { open } from '../tools/lib';

const only = Number(process.argv[2]) || 0;
const s = await open({ w: 1440, h: 790 });
const p = s.page;
const state = () => p.evaluate(() => { const f = (window as any).__nb.app.fight; return f?.b ? { mode: f.state.mode, over: f.b.over, round: f.b.round } : null; });
try {
  await s.run(400);
  for (const [i, t] of TRIALS.entries()) {
    if (only && only !== i + 1) continue;
    await p.click('text=Test battles');
    await p.click(`.trials .lcard:nth-child(${i + 1})`);
    let q = await state();
    for (let k = 0; k < 60 && q?.mode !== 'deploy'; k++) await s.run(200), (q = await state());
    if (q?.mode !== 'deploy') throw new Error(`${t.def.name} never opened`);
    await p.keyboard.press('Enter');
    await s.run(1500);
    if (!i || only) for (let k = 0; k < 2; k++) await p.keyboard.press('f');
    await p.keyboard.press('t');
    for (let k = 0; k < 500 && !(await p.isVisible('.win')); k++) await s.run(1600, 40, false);
    q = await state();
    if (!(await p.isVisible('.win')) || !q?.over) throw new Error(`${t.def.name} never ended: ${JSON.stringify(q)}`);
    await s.run(600);
    await p.click(q.over === 'won' ? 'text=Back to the title' : 'text=Go to the title');
    for (let k = 0; k < 40 && !(await p.isVisible('.tmenu')); k++) await s.run(200);
    const saves = await p.evaluate(() => Object.keys(localStorage).filter((x) => x.includes('.save.')));
    if (saves.length) throw new Error(`saves were written: ${saves}`);
    console.log(`ok  ${t.def.name}: ${q.over} in round ${q.round}`);
  }
  if (s.errors.length) throw new Error(s.errors.join('\n'));
} finally {
  await s.stop();
}
