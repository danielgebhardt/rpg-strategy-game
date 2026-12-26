/** Pictures of what is shown while somebody aims, in the middle of a kept battle: npx tsx tools/aim.ts <save.json> <out.png> [skill] [--phone]. The nearest foe is stood beside the one whose turn it is. */
import { readFileSync } from 'node:fs';
import { open } from './lib';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const small = process.argv.includes('--phone');
const s = await open({ ...(small ? { w: 844, h: 390, touch: true } : {}), storage: { 'ninthbridge.save.auto.v1': readFileSync(args[0], 'utf8'), 'ninthbridge.settings.v1': JSON.stringify({ speed: 4, text: 0 }) } });
await s.run(300);
await s.page.click('text=Continue');
for (let i = 0; i < 80; i++) {
  if ((await s.page.evaluate(() => (window as any).__nb.app.fight?.state?.mode)) === 'idle') break;
  if (await s.page.evaluate(() => document.body.classList.contains('talking'))) await s.page.keyboard.press('Escape');
  await s.run(600, 60, false);
}
const did = await s.page.evaluate((skill) => {
  const f = (window as any).__nb.app.fight;
  const b = f.b;
  const u = b.units.find((q: any) => q.id === b.active);
  const near = b.units.filter((q: any) => q.side === 'foe' && q.hp > 0 && !q.thing).sort((p: any, q: any) => Math.abs(p.x - u.x) + Math.abs(p.y - u.y) - Math.abs(q.x - u.x) - Math.abs(q.y - u.y));
  const free = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => [u.x + x, u.y + y]).filter(([x, y]) => !b.units.some((q: any) => q.hp > 0 && q.x === x && q.y === y));
  [near[0].x, near[0].y] = free[0];
  // from the front, so that they strike back
  near[0].dir = [[0, -1], [1, 0], [0, 1], [-1, 0]].findIndex(([x, y]) => near[0].x + x === u.x && near[0].y + y === u.y);
  if (!u.skills.includes(skill) && skill !== 'attack') u.skills.push(skill), (u.mp = u.mmp = 40);
  f.choose(skill);
  f.lock = f.lock ?? { skill, x: near[0].x, y: near[0].y, stand: [u.x, u.y] };
  f.preview(f.lock);
  return `${u.name} ${skill} on ${near[0].name}`;
}, args[2] ?? 'attack');
await s.run(400);
await s.shot(args[1]);
console.log(did, s.errors.slice(0, 2).join('\n'));
await s.stop();
