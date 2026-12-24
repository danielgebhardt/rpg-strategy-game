/** The browser check: opens the built game, plays the first battle on Auto and by hand, and fails on any error in the page. */
import { open } from '../tools/lib';

const s = await open({ w: 1440, h: 790 });
const p = s.page;
const state = () => p.evaluate(() => { const f = (window as any).__nb.app.fight; return f && { ...f.state, active: f.b.active, over: f.b.over, round: f.b.round, strikes: f.b.strikes, moved: f.b.moved, turn: f.b.turn }; });
const need = (ok: unknown, what: string) => {
  if (!ok) throw new Error(`${what}\n${s.errors.join('\n')}`);
  console.log(`ok  ${what}`);
};
async function until(f: (q: Awaited<ReturnType<typeof state>>) => boolean, what: string, tries = 220) {
  for (let i = 0; i < tries; i++) {
    const q = await state();
    if (f(q)) return q;
    if (await p.evaluate(() => document.body.classList.contains('talking'))) await p.keyboard.press('Escape');
    await s.run(400);
  }
  throw new Error(`never happened: ${what}; ${JSON.stringify(await state())}\n${s.errors.join('\n')}`);
}
try {
  await s.run(200);
  need((await state()).mode === 'deploy', 'the battle opens on placing people');
  await p.keyboard.press('Enter');
  const a = await until((q) => q.mode === 'idle', 'a turn of ours');
  // walk, take it back, end the turn
  const go = await p.evaluate(() => { const n = (window as any).__nb.app; const f = n.fight; const u = f.b.units.find((x: any) => x.id === f.b.active); const F = n.scene.field; for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0], [2, 0]]) { const [x, y] = [u.x + dx, u.y + dy]; if (x < 0 || y < 0 || F.t[y * F.w + x] === 'deep' || f.b.units.some((o: any) => o.x === x && o.y === y)) continue; return n.scene.stage.project(x + 0.5, F.z[y * F.w + x] * 0.4, y + 0.5); } return null; });
  need(go, 'there is a tile to walk to');
  await s.run(800);
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('Space');
  await p.keyboard.press('Enter');
  const c = await until((q) => q.mode === 'idle' && q.active !== a.active, 'the next one’s turn');
  // strike the first turn out
  await p.keyboard.press('l');
  await p.click('.strikeb');
  const d = await until((q) => q.mode === 'idle', 'the struck turn begins again');
  need(d.active === a.active && d.strikes === c.strikes - 1, 'striking a line goes back to that turn and costs a strike');
  // the rest by itself, fast
  for (let i = 0; i < 2; i++) await p.keyboard.press('f');
  await p.keyboard.press('t');
  await until((q) => !q || !!q.over, 'the end of the battle on Auto', 500);
  await s.run(1500);
  need(await p.isVisible('.win'), 'a window tells how it went');
  need(!s.errors.length, 'no errors in the page');
} finally {
  if (s.errors.length) console.log(s.errors.slice(0, 5).join('\n'));
  await s.stop();
}
