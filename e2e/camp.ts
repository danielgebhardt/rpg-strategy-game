/** The browser check of the camp on a laptop, with mouse and keys: talents, gear, the shop, the map, saves and moving a game. `npx tsx e2e/camp.ts [--size=1440x790] [--shots=<dir>]` */
import { mkdirSync } from 'node:fs';
import { open } from '../tools/lib';
import { saveAt } from '../tools/saves';
import { ROUTE, SIDES } from '../src/story/route';
import { TALKS } from '../src/story/talks';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const [w, h] = (arg('size') ?? '1440x790').split('x').map(Number);
const dir = arg('shots');
if (dir) mkdirSync(dir, { recursive: true });
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Error(what);
  console.log(`ok  ${what}`);
};
// the camp before the battle that closes the most side battles
const last = ROUTE.findIndex((q) => q.k === 'camp' && q.to === 'stagfield');
const g = saveAt(last, 12);
g.party.forEach((p, i) => i > 1 && (p.talents = ['x', 'x', 'x']));
g.party[1].gear.charm = 'millstone';
delete g.bag.millstone;
const old = saveAt(5);
old.born = g.born;
// Continue takes the newest one, and these two are made within a millisecond
old.saved = g.saved - 60000;
const s = await open({ w, h, storage: { 'ninthbridge.save.auto.v1': JSON.stringify(g), 'ninthbridge.save.1.v1': JSON.stringify(old) } });
const p = s.page;
let k = 0;
const shot = async (name: string) => {
  await p.waitForTimeout(250);
  if (dir) await s.shot(`${dir}/${String(++k).padStart(2, '0')}-${name}.png`);
};
const game = <T>(f: string): Promise<T> => p.evaluate(`(${f})(window.__nb.story.g)`) as Promise<T>;
try {
  await s.run(400);
  await p.click('text=Continue');
  for (let i = 0; i < 300 && !(await p.isVisible('.navs')); i++) await s.run(300, 40, false), await p.waitForTimeout(10);
  await s.run(900);
  await shot('camp');
  await p.click('.campmenu');
  must(await p.isVisible('.win.menu >> text=How to play'), 'the menu can be opened with the mouse');
  await p.click('text=How to play');
  for (const t of ['The buttons', 'Growing stronger']) await p.click(`.tab:has-text("${t}")`), await shot(t.replace(/ /g, '-'));
  await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');

  await p.keyboard.press('c');
  await shot('company');
  await p.click('.ctalent .gopt >> nth=0');
  must(await p.isVisible('.ask'), 'a talent asks first');
  await p.click('.ask .btn >> nth=1');
  must((await game<number>('(g) => g.party[0].talents.length')) === 0, 'and can be left for later');
  await p.click('.ctalent .gopt >> nth=0');
  await p.click('.ask .btn.main');
  must((await game<number>('(g) => g.party[0].talents.length')) === 1, 'or taken');
  await p.click('.gslot >> nth=2');
  await shot('charms');
  await p.click('.gopt:has-text("wears it")');
  must(await game<boolean>('(g) => g.party[0].gear.charm === "millstone" && g.party[1].gear.charm !== "millstone"'), 'a charm goes from one to another with one click');
  await p.click('text=Best gear for all');
  must((await p.textContent('.told'))!.length > 10, 'it is said who got what');
  await shot('best');
  await p.click('.btn.wide');
  await shot('promotion');
  await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');

  await p.keyboard.press('m');
  await p.click('.tab:has-text("Weapons")');
  await shot('weapons');
  await p.click('.tab:has-text("Sell")');
  await p.click('.sit >> nth=0');
  await p.click('.sinfo .btn.main');
  await shot('sell');
  await p.keyboard.press('Escape');

  await p.keyboard.press('v');
  await p.click('.slotrow >> nth=1 >> text=Save here');
  must((await p.textContent('.ask'))!.includes('battles ago'), 'saving over a much older point asks');
  await shot('save-over');
  await p.click('.ask .btn >> nth=1');
  await p.click('.slotrow >> nth=1 >> text=Copy');
  await p.waitForSelector('.carry textarea');
  const text = await p.inputValue('.carry textarea');
  await p.keyboard.press('Escape');
  await p.click('text=Bring in a game');
  await p.fill('.carry textarea', text);
  await p.click('text=Use this text');
  await p.waitForSelector('.ask');
  await p.click('.ask .btn >> nth=1');
  await shot('saves');
  await p.keyboard.press('Escape');

  await p.keyboard.press('Enter');
  await p.waitForSelector('.win.worldmap');
  await p.waitForTimeout(200);
  await shot('map');
  const closing = SIDES.filter((q) => q.until === 'stagfield').length;
  must(closing > 0 && (await p.isVisible('.msoon')), 'the map says what won’t wait');
  await p.click('.node.side >> nth=0');
  must((await p.textContent('.msoon'))!.includes('won’t wait'), 'and says it at the place itself');
  await shot('map-side');
  await p.click('.node.main');
  await p.waitForTimeout(100);
  await p.keyboard.press('Enter');
  await p.waitForSelector('.ask');
  must(TALKS.some((t) => t.until === 'stagfield') && (await p.textContent('.ask'))!.includes('in camp'), 'Enter sets out, and talks that will be missed are mentioned');
  await shot('talks');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  must((await p.isVisible('.navs')) && !(await p.isVisible('.win')), 'one can stay');
  must(!s.errors.length, `no errors${s.errors.join('\n')}`);
} catch (e) {
  if (dir) await s.shot(`${dir}/99-failed.png`);
  throw e;
} finally {
  await s.stop();
}
