/**
 * Any looks standing on a field at the size they have in a battle, facing all four ways, some of them striking:
 * `npx tsx tools/stand.ts <out.png> <look>...` (needs `npx vite build`). SCALE=2 for a sharper picture, ZOOM=1.5 to come closer, BATTLE=<id> for another field.
 */
import { open } from './lib';
import { fieldOf } from '../src/data/fields';
import { BATTLES } from '../src/story/battles';
const [out, ...looks] = process.argv.slice(2);
const s = await open({ scale: Number(process.env.SCALE ?? 1) });
await s.run(300);
const b = BATTLES.find((x) => x.id === process.env.BATTLE) ?? BATTLES[0];
const f = fieldOf(b.map);
f.w = 16;
f.h = Math.max(8, looks.length * 2);
f.t = Array.from({ length: f.w * f.h }, () => 'grass' as const);
f.z = f.t.map(() => 2);
f.o = f.t.map(() => null);
await s.page.evaluate(([f, mood, looks, zoom]) => {
  const { app } = (window as any).__nb;
  const units = (looks as string[]).flatMap((look, y) => [0, 1, 2, 3, 1, 2, 2].map((dir, x) => ({ id: `${look}${x}`, look, dir, x: 1 + x * 2, y: y * 2 + 1, hp: 9, mhp: 9, side: 'foe' })));
  document.querySelectorAll('body > *:not(canvas)').forEach((e) => !e.querySelector('canvas') && ((e as HTMLElement).style.visibility = 'hidden'));
  app.scene.sway = false;
  app.scene.zoom = zoom;
  app.scene.load(f, mood, units, 0);
  app.scene.look((f as any).w / 2, (f as any).h / 2, true);
  units.forEach((u, i) => {
    const a = app.scene.actors.get(u.id);
    if (i % 7 === 6) a.fall();
    else if (i % 7 > 3) a.strike(i % 7 === 4 ? 'strike' : 'hurt');
  });
}, [f, b.mood, looks, Number(process.env.ZOOM ?? 1)] as const);
await s.run(400);
await s.shot(out);
console.log(s.errors[0] ?? 'no errors');
await s.stop();
