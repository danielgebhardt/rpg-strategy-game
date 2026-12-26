/** The browser check: from the title through the first scene into the first battle, by hand and then on Auto, on to camp and its pages, and back out of a save. */
import { open } from '../tools/lib';
import { saveAt } from '../tools/saves';
import { ROUTE } from '../src/story/route';

const s = await open({ w: 1440, h: 790 });
const p = s.page;
const state = () => p.evaluate(() => { const f = (window as any).__nb.app.fight; return f?.b ? { ...f.state, active: f.b.active, over: f.b.over, round: f.b.round, strikes: f.b.strikes, moved: f.b.moved, turn: f.b.turn } : null; });
const need = (ok: unknown, what: string) => {
  if (!ok) throw new Error(`${what}\n${s.errors.join('\n')}`);
  console.log(`ok  ${what}`);
};
const talking = () => p.evaluate(() => document.body.classList.contains('talking'));
async function until(f: (q: Awaited<ReturnType<typeof state>>) => unknown, what: string, tries = 220, ms = 400) {
  for (let i = 0; i < tries; i++) {
    const q = await state();
    if (await f(q)) return q!;
    if (await talking()) await p.keyboard.press('Escape');
    await s.run(ms, 40, i % 12 === 11);
  }
  throw new Error(`never happened: ${what}; ${JSON.stringify(await state())}\n${s.errors.join('\n')}`);
}
try {
  await s.run(200);
  await p.click('text=New Game');
  await p.click('text=They recover');
  await p.waitForSelector('.chapter');
  await p.click('.chapter');
  await until((q) => q?.mode === 'deploy', 'the first battle opens on placing people');
  need(true, 'a new game plays its first scene and gets to the first battle');
  await p.keyboard.press('Enter');
  const a = await until((q) => q?.mode === 'idle', 'a turn of ours');
  await s.run(800);
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('Space');
  await p.keyboard.press('Enter');
  const c = await until((q) => q?.mode === 'idle' && q.active !== a.active, 'the next one’s turn');
  await p.keyboard.press('l');
  await p.click('.strikeb');
  need((await p.isVisible('.win.ledger')) && (await p.textContent('.strikeb.sure')) === 'Strike these out', 'the first press only shows what would be struck out');
  await p.click('.strikeb.sure');
  const d = await until((q) => q?.mode === 'idle', 'the struck turn begins again');
  need(d.active === a.active && d.strikes === c.strikes - 1, 'striking a line goes back to that turn and costs a strike');
  // closing the page in the middle of a battle: Continue goes on from there
  const again = async () => {
    await p.reload();
    await p.waitForFunction(() => !!(window as any).__nb?.app.scene.field);
    await p.evaluate(() => { const a = (window as any).__nb.app; a.manual = true; a.scene.stage.autoQuality = false; });
    await s.run(400);
    await p.click('text=Continue');
  };
  await again();
  const e = await until((q) => q?.mode === 'idle', 'the battle goes on after a reload');
  need(e.active === a.active && e.strikes === d.strikes, 'a battle is taken up where it was left');
  for (let i = 0; i < 2; i++) await p.keyboard.press('f');
  await p.keyboard.press('t');
  await until(async (q) => !q || q.over || (await p.isVisible('.win')), 'the end of the battle on Auto', 250, 1600);
  await s.run(1500);
  need(await p.isVisible('.win.results'), 'the results are shown');
  // closing the page over the results: the battle stays won, and pays only once
  const kept = () => p.evaluate(() => { const g = JSON.parse(localStorage.getItem('ninthbridge.save.auto.v1')!); return `${Object.keys(g.done)} ${g.gold} ${g.party.map((h: any) => `${h.level}.${h.xp}`)}`; });
  const paid = await kept();
  await again();
  await until(async () => (await p.isVisible('.camp')) && !(await talking()), 'the camp');
  await p.waitForTimeout(500);
  need((await kept()) === paid, 'a battle won before the page was closed is not fought again');
  for (const [key, win] of [['c', 'company'], ['m', 'shop'], ['v', 'saves']]) {
    await p.keyboard.press(key);
    need(await p.isVisible(`.win.${win}`), `the page “${win}” opens`);
    if (win === 'saves') await p.click('text=Save here');
    await p.keyboard.press('Escape');
    need(!(await p.isVisible('.win')), 'and closes');
  }
  need(await p.evaluate(() => !!localStorage.getItem('ninthbridge.save.1.v1')), 'the game is saved');
  await p.keyboard.press('Enter');
  need(await p.isVisible('.win.worldmap'), 'the map opens');
  await p.click('text=Go there');
  // somebody in camp still has something to say before this battle
  need(await p.isVisible('.win.ask'), 'a talk that would be missed is mentioned');
  await p.click('.win.ask >> .btn:has-text("Set out")');
  await until((q) => q?.mode === 'deploy', 'the second battle');
  need(true, 'setting out leads to the second battle');
  need(!s.errors.length, 'no errors in the page');
} finally {
  if (s.errors.length) console.log(s.errors.slice(0, 5).join('\n'));
  await s.stop();
}
// a battle off the road was won, and the page closed before its scene: the newcomer still comes
const g = saveAt(ROUTE.findIndex((q) => q.k === 'camp' && q.to === 'signal'));
g.done.wood = { deeds: [], rounds: 6 };
const t = await open({ storage: { 'ninthbridge.save.auto.v1': JSON.stringify(g) } });
try {
  await t.run(300);
  await t.page.click('text=Continue');
  for (let i = 0; i < 60 && !(await t.page.isVisible('.camp')); i++) {
    if (await t.page.evaluate(() => document.body.classList.contains('talking'))) await t.page.keyboard.press('Escape');
    await t.run(400);
  }
  need(await t.page.evaluate(() => JSON.parse(localStorage.getItem('ninthbridge.save.auto.v1')!).party.some((h: { id: string }) => h.id === 'bett')), 'whoever joins after a battle off the road comes even if the page was closed');
} finally {
  await t.stop();
}
