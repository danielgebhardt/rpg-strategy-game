/**
 * Pictures of any place in the game: npx tsx tools/shots.ts <dir> <what>...
 *   title | new | step:<n> (the save stands at that step of the route) | camp:<n>,<page> (company, shop, saves, map, promo) | fight:<battle> | scene:<id>@<ms>,<ms>
 *   W=1440 H=790 LV=<level> PARTY=joss,dunstan
 */
import { mkdirSync } from 'node:fs';
import { open } from './lib';
import { newHero } from '../src/rules/party';
import { newGame } from '../src/game/save';
import { ROUTE } from '../src/story/route';
const [dir = '/tmp/shots', ...whats] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const [w, h] = [Number(process.env.W ?? 1440), Number(process.env.H ?? 790)];
export function saveAt(step: number, level = Number(process.env.LV ?? 0)) {
  const g = newGame(false);
  let won = 0;
  for (const s of ROUTE.slice(0, step)) {
    if (s.k === 'join') g.party.push(newHero(s.who));
    if (s.k === 'battle') (g.done[s.id] = { deeds: [], rounds: 6 }), won++;
  }
  for (const p of g.party) Object.assign(p, newHero(p.id, level || won + 1), { xp: 40 });
  if (process.env.PARTY) g.party = process.env.PARTY.split(',').map((id) => newHero(id, level || won + 1));
  g.step = step;
  g.gold = 900;
  g.bag = { salve: 4, tonic: 2, salts: 1, millstone: 1, oldboots: 1, marchblade: 1, leathers: 1 };
  return g;
}
for (const what of whats) {
  const [k, arg = ''] = what.split(':');
  const stepOf = (a: string) => (/^\d+$/.test(a) ? Number(a) : ROUTE.findIndex((s) => 'id' in s && s.id === a));
  const at = k === 'step' ? stepOf(arg) : k === 'camp' ? ROUTE.findIndex((s) => s.k === 'camp' && s.to === arg.split(',')[0]) : k === 'fight' || k === 'scene' ? stepOf(arg.split('@')[0]) : -1;
  const s = await open({ w, h, storage: at >= 0 ? { 'ninthbridge.save.auto.v1': JSON.stringify(saveAt(at)) } : {} });
  const p = s.page;
  const name = what.replace(/[^a-z0-9_]+/gi, '-');
  await s.run(900);
  const talking = () => p.evaluate(() => document.body.classList.contains('talking'));
  if (k === 'new') await p.click('text=New Game');
  if (at >= 0) await p.click('.tb');
  if (k === 'title' || k === 'new') await s.run(300), await s.shot(`${dir}/${name}.png`);
  if (k === 'camp') {
    await s.run(1500);
    await p.waitForTimeout(700);
    await s.run(300);
    await s.shot(`${dir}/${name}.png`);
    for (const q of arg.split(',').slice(1)) {
      await p.keyboard.press({ company: 'c', shop: 'm', saves: 'v', map: 'Enter', talk: 't' }[q] ?? 'c');
      await s.run(400);
      await p.waitForTimeout(250);
      await s.shot(`${dir}/${name}-${q}.png`);
      await p.keyboard.press('Escape');
      await s.run(300);
    }
  }
  if (k === 'step' || k === 'scene') {
    let n = 0;
    const lines = k === 'scene' ? (arg.split('@')[1] ?? '1,4,8').split(',').map(Number) : [1];
    for (let i = 0; n < Math.max(...lines) && i < 400; i++) {
      await s.run(300);
      await p.waitForTimeout(20);
      if (!(await talking())) continue;
      n++;
      await s.run(1600);
      if (lines.includes(n)) await s.shot(`${dir}/${name}-${n}.png`);
      const was = await p.textContent('.talk');
      for (let q = 0; q < 6 && (await talking()) && (await p.textContent('.talk')) === was; q++) await p.keyboard.press('Enter'), await s.run(40);
    }
  }
  if (k === 'fight') {
    await s.run(1500);
    await p.waitForTimeout(500);
    await s.run(900);
    await s.shot(`${dir}/${name}.png`);
  }
  console.log(what, s.errors.slice(0, 4).join('\n') || 'no errors');
  await s.stop();
}
