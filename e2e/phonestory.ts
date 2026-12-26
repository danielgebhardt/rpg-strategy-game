/** The browser check of the story on a phone held sideways, with fingers only: a new game through its first battle, and every page of a camp. `npx tsx e2e/phonestory.ts [camp|new] [--size=844x390] [--shots=<dir>]` */
import { mkdirSync } from 'node:fs';
import { open, type Shell } from '../tools/lib';
import { saveAt } from '../tools/saves';
import { ROUTE } from '../src/story/route';
import { misfits } from './fits';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const only = process.argv[2];
const [w, h] = (arg('size') ?? '844x390').split('x').map(Number);
const dir = arg('shots');
if (dir) mkdirSync(dir, { recursive: true });
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Error(what);
  console.log(`ok  ${what}`);
};
let k = 0;
const talking = (s: Shell) => s.page.evaluate(() => document.body.classList.contains('talking'));
async function look(s: Shell, name: string) {
  await s.page.waitForTimeout(250);
  if (dir) await s.shot(`${dir}/${String(++k).padStart(2, '0')}-${name.replace(/\W+/g, '-')}.png`);
  const bad = await misfits(s.page);
  must(!bad.length, `${name} fits${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
async function until(s: Shell, f: () => Promise<unknown>, what: string, ms = 400) {
  for (let i = 0; i < 400; i++) {
    if (await f()) return must(true, what);
    if (await talking(s)) await s.page.tap('.skip');
    else if (await s.page.isVisible('.chapter')) await s.page.tap('.chapter');
    await s.run(ms, 40, false);
    await s.page.waitForTimeout(10);
  }
  throw new Error(`never happened: ${what}\n${s.errors.join('\n')}`);
}
const mode = (s: Shell) => s.page.evaluate(() => (window as any).__nb.app.fight?.state?.mode);
async function play(name: string, storage: Record<string, string>, f: (s: Shell) => Promise<void>) {
  if (only && only !== name && !only.startsWith('--')) return;
  const s = await open({ w, h, touch: true, storage });
  try {
    await s.run(400);
    await f(s);
    must(!s.errors.length, `no errors${s.errors.length ? `: ${s.errors.join('\n')}` : ''}`);
  } catch (e) {
    if (dir) await s.shot(`${dir}/99-failed.png`);
    throw e;
  } finally {
    await s.stop();
  }
}

await play('new', {}, async (s) => {
  const p = s.page;
  await look(s, 'the first page');
  await p.tap('text=New Game');
  await look(s, 'the choice of losses');
  await p.tap('text=They recover');
  await p.waitForSelector('.chapter');
  await p.tap('.chapter');
  for (let i = 0; i < 200 && !(await talking(s)); i++) await s.run(200, 40, false), await p.waitForTimeout(10);
  // a tap brings the whole line, the next one the line after it
  const line = () => p.textContent('.talk .words');
  await p.tap('.talk');
  await look(s, 'someone talking');
  const was = await line();
  await p.tap('.talk');
  await p.waitForTimeout(60);
  must((await line()) !== was, 'a tap goes on to the next line');
  await until(s, async () => (await mode(s)) === 'deploy', 'the first battle opens');
  await p.tap('.go');
  await until(s, async () => (await mode(s)) === 'idle', 'a turn');
  await s.run(700);
  await look(s, 'the first lesson');
  await p.tap('.lesson .btn');
  await p.tap('.tool:has-text("Speed")');
  await p.tap('.pop .opt:has-text("×2")');
  await p.tap('.tool:has-text("Speed")');
  await p.tap('.pop .opt:has-text("Auto")');
  await until(s, () => p.isVisible('.win'), 'the battle ends', 1600);
  await look(s, 'the end of it');
  await p.tap('.win .btn.main');
  if (await p.isVisible('.win.ledger')) return;
  await until(s, () => p.isVisible('.navs'), 'the camp');
});

const at = ROUTE.findIndex((q) => q.k === 'camp' && q.to === 'heron');
await play('camp', { 'ninthbridge.save.auto.v1': JSON.stringify(saveAt(at)) }, async (s) => {
  const p = s.page;
  await look(s, 'the first page with a game to go on with');
  await p.tap('text=Continue');
  await until(s, () => p.isVisible('.navs'), 'the camp opens');
  await s.run(900);
  await look(s, 'the camp');
  await p.tap('.nav:has-text("Company")');
  await look(s, 'the company');
  const talents = () => p.evaluate(() => (window as any).__nb.story.g.party.reduce((a: number, q: any) => a + q.talents.length, 0));
  await p.tap('.ctalent .gopt');
  must((await talents()) === 0 && (await p.isVisible('.ctalent .gopt.on .again')), 'one tap only marks a talent');
  await look(s, 'a talent marked');
  await p.tap('.ctalent .gopt');
  must((await talents()) === 1, 'the second takes it');
  await p.tap('.cgear .gslot >> nth=0');
  await look(s, 'choosing a weapon');
  const worn = () => p.textContent('.cgear .gslot >> nth=0');
  const old = await worn();
  await p.tap('.cpick .gopt >> nth=0');
  must((await worn()) === old && (await p.isVisible('.gopt.on')), 'the first tap only compares');
  await look(s, 'comparing');
  await p.tap('.cpick .gopt >> nth=0');
  must((await worn()) !== old, 'the second puts it on');
  await p.tap('.btn.wide');
  await look(s, 'a promotion');
  await p.tap('.promo .btn.main >> nth=0');
  await look(s, 'being sure');
  await p.tap('.ask .btn.main');
  await p.waitForTimeout(100);
  must(!(await p.isVisible('.promo')), 'someone is promoted');
  await p.tap('.company .x');
  await p.tap('.nav:has-text("Merchant")');
  for (const t of ['Supplies', 'Weapons', 'Armor', 'Sell']) {
    await p.tap(`.tab:has-text("${t}")`);
    await look(s, `the merchant: ${t}`);
  }
  const gold = await p.textContent('.purse');
  must(!(await p.isVisible('.sinfo .btn')), 'nothing is chosen for sale');
  await p.tap('.sit:has-text("Boiled Leathers")');
  await look(s, 'about to sell');
  await p.tap('.sinfo .btn.main');
  must((await p.textContent('.purse')) !== gold && !(await p.isVisible('.sinfo .btn')), 'something is sold, and nothing else is chosen');
  await look(s, 'sold');
  await p.tap('.soldrow .btn');
  must((await p.textContent('.purse')) === gold, 'and had back for the same money');
  await p.tap('.shop .x');
  await p.tap('.nav:has-text("Save")');
  await p.tap('text=Save here >> nth=0');
  await look(s, 'the saves');
  await p.tap('.slotrow .btn:has-text("Copy") >> nth=0');
  await p.waitForSelector('.carry textarea');
  await look(s, 'copying a game');
  const text = await p.inputValue('.carry textarea');
  await p.tap('.carry .x');
  await p.tap('text=Bring in a game');
  await p.tap('text=Use this text');
  await p.waitForFunction(() => document.querySelector('.carry .note')!.textContent);
  await look(s, 'no game in the text');
  await p.fill('.carry textarea', `Here:\n${text}\n`);
  await p.tap('text=Use this text');
  await p.waitForSelector('.ask');
  await look(s, 'a game brought in');
  await p.tap('.ask .btn >> nth=1');
  await p.tap('.saves .x');
  await p.tap('.campmenu');
  await look(s, 'the menu');
  await p.tap('text=Settings');
  await look(s, 'the settings');
  await p.evaluate(() => history.back());
  await p.waitForTimeout(200);
  must(!(await p.isVisible('.settings')) && (await p.isVisible('.win.menu')), 'the phone’s Back button closes one page');
  await p.tap('text=Back to camp');
  await p.tap('.nav:has-text("Talk")');
  await p.waitForTimeout(100);
  must(await talking(s), 'somebody talks');
  await until(s, async () => !(await talking(s)), 'and is done');
  if (await p.isVisible('.ask')) await p.tap('.ask .btn');
  await p.tap('.setout');
  await look(s, 'the map');
  await p.tap('.node.side >> nth=0');
  await look(s, 'a place off the road');
  await p.tap('.node.main');
  await look(s, 'the next battle');
  await p.tap('text=Go there');
  await until(s, async () => (await mode(s)) === 'deploy', 'setting out leads to the battle');
  await s.run(500);
  await look(s, 'placing the company');
  await p.tap('.go');
  await until(s, async () => (await mode(s)) === 'idle', 'and to a turn');
  await s.run(700);
  await look(s, 'a turn');
});
