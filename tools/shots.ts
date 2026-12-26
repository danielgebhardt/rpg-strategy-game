/**
 * Pictures of any place in the game: npx tsx tools/shots.ts <dir> <what>...
 *   title | new | step:<n> (the save stands at that step of the route) | camp:<n>,<page> (company, shop, saves, map, promo) | fight:<battle> | turn:<battle>,<key>,... (the first turn of ours, after those keys) | trial:<n>,<key>,... (a test battle, 1 to 6; none: the list) | scene:<id>@<ms>,<ms>
 *   W=1440 H=790 SCALE=2 TOUCH=1 (a phone) LV=<level> PARTY=joss,dunstan
 */
import { mkdirSync } from 'node:fs';
import { open } from './lib';
import { saveAt } from './saves';
import { ROUTE } from '../src/story/route';
const [dir = '/tmp/shots', ...whats] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const [w, h] = [Number(process.env.W ?? 1440), Number(process.env.H ?? 790)];
for (const what of whats) {
  const [k, arg = ''] = what.split(':');
  const stepOf = (a: string) => (/^\d+$/.test(a) ? Number(a) : ROUTE.findIndex((s) => 'id' in s && s.id === a));
  const at = k === 'step' ? stepOf(arg) : k === 'camp' ? ROUTE.findIndex((s) => s.k === 'camp' && s.to === arg.split(',')[0]) : k === 'fight' || k === 'turn' || k === 'scene' ? stepOf(arg.split(/[@,]/)[0]) : -1;
  const s = await open({ w, h, scale: Number(process.env.SCALE ?? 1), touch: !!process.env.TOUCH, storage: at >= 0 ? { 'ninthbridge.save.auto.v1': JSON.stringify(saveAt(at)) } : {} });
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
  if (k === 'scene' && at < 0) {
    // a scene of a side battle: played over the first page, whose panels are hidden
    await p.addStyleTag({ content: '#ui > :not(.talk) { visibility: hidden }' });
    await p.evaluate(([g, id]) => void (window as any).__nb.story.scene(g, id), [saveAt(ROUTE.length - 1), arg.split('@')[0]] as const);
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
  if (k === 'trial') {
    await p.click('text=Test battles');
    if (!arg) await p.waitForTimeout(200), await s.shot(`${dir}/trials.png`);
    else await p.click(`.trials .lcard:nth-child(${Number(arg.split(',')[0])})`);
  }
  if (k === 'turn' || (k === 'trial' && arg)) {
    const mode = () => p.evaluate(() => (window as any).__nb.app.fight?.state?.mode);
    for (let i = 0; i < 60 && (await mode()) !== 'deploy'; i++) await s.run(200);
    if (k === 'trial') await s.run(1200), await s.shot(`${dir}/${name}-start.png`);
    await p.keyboard.press('Enter');
    for (let i = 0; i < 200 && (await mode()) !== 'idle'; i++) {
      if (await talking()) await p.keyboard.press('Escape');
      await s.run(300);
    }
    await s.run(800);
    for (const key of arg.split(',').slice(1)) await p.keyboard.press(key), await s.run(300);
    await s.run(400);
    await s.shot(`${dir}/${name}.png`);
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
