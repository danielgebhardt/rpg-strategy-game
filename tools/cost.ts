/** What a picture costs, battle by battle: draw calls and triangles, shadows included. A MacBook Air has room for ten times what these take. npx tsx tools/cost.ts */
import { open } from './lib';
import { fieldOf } from '../src/data/fields';
import { BATTLES } from '../src/story/battles';
const s = await open();
await s.run(300);
for (const b of [...BATTLES, BATTLES[0]]) {
  const r = await s.page.evaluate(([f, mood]) => {
    const { scene } = (window as any).__nb.app;
    scene.sway = false;
    scene.zoom = 1;
    scene.load(f, mood, [], 0);
    scene.look((f as any).w / 2, (f as any).h / 2, true);
    scene.stage.settle();
    scene.stage.render(0.016);
    const i = scene.stage.renderer.info;
    return { calls: i.render.calls, triangles: i.render.triangles, shapes: i.memory.geometries, pictures: i.memory.textures };
  }, [fieldOf(b.map), b.mood] as const);
  console.log(b.id.padEnd(9), Object.entries(r).map(([k, v]) => `${k} ${v}`).join('  '));
}
console.log(s.errors[0] ?? 'no errors');
await s.stop();
