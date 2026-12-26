/** The browser check of a phone held sideways: a test battle opened, set up and played with fingers only. `npx tsx e2e/phone.ts [n] [--size=844x390] [--shots=<dir>]` */
import { mkdirSync } from 'node:fs';
import { open } from '../tools/lib';
import { misfits } from './fits';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const n = Number(process.argv[2]) || 1;
const [w, h] = (arg('size') ?? '844x390').split('x').map(Number);
const dir = arg('shots');
if (dir) mkdirSync(dir, { recursive: true });
const s = await open({ w, h, touch: true, scale: Number(arg('scale') ?? 1) });
const p = s.page;
const cdp = await p.context().newCDPSession(p);
const touch = (type: string, ...pts: [number, number][]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Error(what);
  console.log(`ok  ${what}`);
};
let k = 0;
const shot = async (name: string) => dir && s.shot(`${dir}/${n}-${String(++k).padStart(2, '0')}-${name}.png`);
type Look = { mode: string; busy: boolean; active: string | null; over: string | null; x: number; y: number; moved: boolean; acted: boolean; hp: number; turn: number; zoom: number; dir: number };
const look = (): Promise<Look> => p.evaluate(() => {
  const a = (window as any).__nb.app;
  const f = a.fight;
  const u = f?.b?.units?.find((q: any) => q.id === f.b.active);
  return { mode: f?.state?.mode, busy: f?.state?.busy, active: f?.b?.active, over: f?.b?.over, x: u?.x, y: u?.y, moved: !!f?.b?.moved, acted: !!f?.b?.acted, hp: f?.b?.units?.filter((q: any) => q.side === 'foe').reduce((t: number, q: any) => t + q.hp, 0), turn: a.scene.turn, zoom: a.scene.zoom, dir: u && a.scene.actors.get(u.id)?.dir };
});
/** where on the screen a finger has to go for a tile: only a spot that is that tile's, and not so close to a panel that the browser takes it for a tap on that */
const at = (x: number, y: number) => p.evaluate(([x, y]) => {
  const a = (window as any).__nb.app;
  const f = a.scene.field;
  const who = a.fight.b.units.find((u: any) => u.x === x && u.y === y && u.hp > 0);
  for (const up of who ? [0.6, 0.3, 0.9, 0.1] : [0.02, 0.1])
    for (const [i, j] of [[0.5, 0.5], [0.7, 0.7], [0.3, 0.7], [0.7, 0.3], [0.3, 0.3]]) {
      const q = a.scene.stage.project(x + i, f.z[y * f.w + x] * 0.4 + up, y + j);
      const t = a.scene.pick(q.x, q.y);
      if (t?.[0] === x && t?.[1] === y && [-10, 0, 10].every((d) => document.elementFromPoint(q.x, q.y + d)?.tagName === 'CANVAS')) return [q.x, q.y] as [number, number];
    }
  return null;
}, [x, y]);
const tap = async (x: number, y: number) => {
  let q = await at(x, y);
  if (!q) {
    await p.evaluate(([x, y]) => (window as any).__nb.app.scene.look(x + 0.5, y + 0.5), [x, y]);
    await s.run(700);
    q = await at(x, y);
  }
  if (!q) return false;
  await p.touchscreen.tap(...q);
  await s.run(80);
  return true;
};
const mine = async () => {
  for (let i = 0; i < 300; i++) {
    const q = await look();
    if (q.over || q.mode === 'idle' || (await p.isVisible('.win'))) break;
    if (await p.evaluate(() => document.body.classList.contains('talking'))) await p.tap('.talk');
    await s.run(400, 40, false);
  }
  await s.run(700);
  return look();
};
const plan = () => p.evaluate(() => {
  const f = (window as any).__nb.app.fight;
  const u = f.b.units.find((q: any) => q.id === f.b.active);
  const near = f.b.units.filter((q: any) => q.side === 'foe' && q.hp > 0).sort((a: any, b: any) => Math.abs(a.x - u.x) + Math.abs(a.y - u.y) - Math.abs(b.x - u.x) - Math.abs(b.y - u.y))[0];
  return { foe: f.strikable(u, 'attack').map((t: any) => [t.x, t.y])[0] ?? null, near: [near.x, near.y] };
});
/** tiles this person can walk to, the nearest to a foe first */
const walks = async (near: number[]) => p.evaluate((near) => {
  const f = (window as any).__nb.app.fight;
  return f.walks().sort((a: number[], b: number[]) => Math.hypot(a[0] - near[0], a[1] - near[1]) - Math.hypot(b[0] - near[0], b[1] - near[1])) as [number, number][];
}, near);
const fits = async (what: string) => {
  const bad = await misfits(p);
  must(!bad.length, `${what} fits${bad.length ? `: ${bad.join('; ')}` : ''}`);
};

try {
  await s.run(400);
  await shot('title');
  must((await p.evaluate(() => document.body.className)).includes('phone'), 'it knows a phone');
  await p.tap('text=Test battles');
  await p.waitForTimeout(250);
  await shot('list');
  await p.tap(`.trials .lcard:nth-child(${n})`);
  // the curtain falls in real time and the clock is ours: wait for the page itself, however fast or slow the machine
  for (let i = 0; i < 300 && !(await p.isVisible('.rc')); i++) await s.run(200, 40, false), await p.waitForTimeout(50);
  must(await p.isVisible('.rc'), `the battle opens (${JSON.stringify({ ...(await look()), size: await p.evaluate(() => [innerWidth, innerHeight, !!document.fullscreenElement]) })})`);
  await s.run(400);
  await shot('deploy');
  await fits('placing the company');
  // a finger held down reads and doesn't press
  const rc = (await (await p.$('.rc'))!.boundingBox())!;
  await touch('touchStart', [rc.x + 20, rc.y + 20]);
  await p.waitForTimeout(550);
  must(await p.isVisible('.tip.on'), 'a finger held on a person explains them');
  await shot('held');
  await touch('touchEnd');
  await p.waitForTimeout(100);
  must(!(await p.isVisible('.tip.on')) && !(await p.isVisible('.rc.on')), 'and lifting it presses nothing');
  await p.tap('.go');
  let q = await mine();
  await shot('turn');
  await fits('a turn');

  // two fingers
  const z = q.zoom;
  await touch('touchStart', [w / 2 - 40, h / 2], [w / 2 + 40, h / 2]);
  for (let i = 1; i <= 6; i++) await touch('touchMove', [w / 2 - 40 - i * 6, h / 2], [w / 2 + 40 + i * 6, h / 2]);
  await touch('touchEnd');
  await s.run(300);
  q = await look();
  must(q.zoom > z * 1.3 && q.mode === 'idle' && !q.moved, 'pinching comes closer and orders nothing');
  await shot('closer');
  const turn = q.turn;
  await touch('touchStart', [w / 2 - 60, h / 2], [w / 2 + 60, h / 2]);
  for (let i = 1; i <= 8; i++) await touch('touchMove', [w / 2 - 60 * Math.cos(i * 0.1), h / 2 - 60 * Math.sin(i * 0.1)], [w / 2 + 60 * Math.cos(i * 0.1), h / 2 + 60 * Math.sin(i * 0.1)]);
  await touch('touchEnd');
  await s.run(900);
  must((await look()).turn === turn - 1, 'turning two fingers turns the view a quarter');
  await p.tap('.spin:last-child');
  await p.evaluate((z) => ((window as any).__nb.app.scene.zoom = z), z);
  await s.run(900);

  // walking: the first tap shows, Back leaves it, the second tap walks
  const near = (await plan()).near;
  const ways = await walks(near);
  must(await tap(...ways[0]), 'a blue tile can be tapped');
  q = await look();
  must(!q.moved && (await p.isVisible('.offer .main')), 'one tap only shows the way');
  await shot('way');
  await fits('a choice');
  await p.tap('.offer .btn:first-child');
  await s.run(80);
  must(!(await p.isVisible('.offer .main')), 'Back leaves it');
  await tap(...ways[0]);
  await tap(...ways[0]);
  await s.run(2500);
  q = await look();
  must(q.x === ways[0][0] && q.y === ways[0][1], 'two taps walk there');
  await shot('walked');
  await p.tap('.cmd:has-text("Walk back")');
  await s.run(300);
  must(!(await look()).moved, 'and it can be taken back');
  // the view goes back with them
  await s.run(900);
  // reading about a foe
  const f = (await at(near[0], near[1])) ?? null;
  if (f) {
    await touch('touchStart', f);
    await p.waitForTimeout(550);
    await touch('touchEnd');
    await s.run(100);
    must(await p.isVisible('.card.other.open'), 'a finger held on a foe opens all about them');
    await shot('foe');
  }

  // some turns, by hand
  let hits = 0;
  let skills = 0;
  for (let i = 0; i < 14 && !(hits >= 2 && skills); i++) {
    q = await mine();
    if (q.over || (await p.isVisible('.win'))) break;
    let pl = await plan();
    if (!pl.foe && !q.moved) {
      const to = (await walks(pl.near))[0];
      if (to && (await tap(...to)) && (await p.isVisible('.offer .main'))) {
        await p.tap('.offer .main');
        q = await mine();
        if (q.over) break;
        pl = await plan();
      }
    }
    if (pl.foe && !q.acted) {
      const was = (await look()).hp;
      if (!skills) {
        const c = await p.$$('.cmd:not(.off)');
        await c[1].tap();
        await s.run(80);
        if (await p.isVisible('.offer .btn')) skills++;
        await shot('skill');
        await fits('aiming');
        await p.tap('.offer .btn:first-child');
        await s.run(80);
        must((await look()).mode === 'idle', 'Back leaves a skill');
        // the phone's own Back does the same, also twice in a row
        await (await p.$$('.cmd:not(.off)'))[1].tap();
        await s.run(80);
        await p.evaluate(() => history.back());
        await p.waitForTimeout(150);
        must((await look()).mode === 'idle', 'the phone’s Back button leaves a skill');
        await p.evaluate(() => history.back());
        await p.waitForTimeout(150);
        must(await p.isVisible('.win.menu'), 'and pressed again it opens the menu, and doesn’t leave the game');
        await p.tap('.win .main');
        await s.run(80);
      }
      if (await tap(pl.foe[0], pl.foe[1])) {
        await s.run(100);
        await shot('attack');
        await fits('an attack about to be made');
        must((await look()).hp === was, 'one tap only shows the attack');
        await (hits % 2 ? p.tap('.offer .main') : tap(pl.foe[0], pl.foe[1]));
        await s.run(500);
        await shot('hit');
        hits++;
      }
    }
    for (let j = 0; j < 40; j++) {
      const r = await look();
      if (r.over || r.mode === 'idle' || r.mode === 'face') break;
      await s.run(300, 40, false);
    }
    if ((await look()).mode === 'idle') await p.tap('.cmd:last-child');
    await s.run(100);
    q = await look();
    if (q.mode === 'face') {
      if (i < 2) await shot('face');
      const side = await p.evaluate((q) => {
        const b = (window as any).__nb.app.fight.b.field;
        return [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]].filter(([dx, dy, d]) => d !== q.dir && q.x + dx >= 0 && q.y + dy >= 0 && q.x + dx < b.w && q.y + dy < b.h).map(([dx, dy]) => [q.x + dx, q.y + dy])[0];
      }, q);
      if (i === 0 && side && (await tap(side[0], side[1]))) {
        const r = await look();
        must(r.mode === 'face' && r.dir !== q.dir, 'a tap beside them turns them and doesn’t end the turn');
      }
      if (i === 0) {
        await p.touchscreen.tap(w / 2, 70);
        await s.run(80);
        must((await look()).mode === 'face', 'a tap on nothing doesn’t end the turn');
      }
      await p.tap('.cmd:first-child');
      await s.run(100);
    }
  }
  must(hits > 0, 'attacks by hand');
  q = await mine();
  if (!q.over) {
    await p.tap('.tool:has-text("Ledger")');
    await p.waitForTimeout(250);
    await shot('ledger');
    await fits('the Ledger');
    await p.tap('.win .x');
    await p.tap('.tool:last-child');
    await p.waitForTimeout(250);
    await shot('menu');
    await fits('the menu');
    // the phone's own Back button
    await p.evaluate(() => history.back());
    await p.waitForTimeout(300);
    must(!(await p.isVisible('.win')) && (await look()).mode === 'idle', 'the phone’s Back button closes the menu and keeps the battle');
    await p.tap('.tool:last-child');
    await p.tap('text=How to play');
    await p.waitForTimeout(200);
    await p.tap('.tab:last-child');
    await shot('help');
    await p.tap('.win.help .x');
    await p.tap('.win.menu .x');
    // a window that fills the screen can't be given another size
    await p.evaluate(() => document.fullscreenElement && document.exitFullscreen());
    await p.waitForTimeout(200);
    await p.setViewportSize({ width: h, height: w });
    await p.waitForTimeout(200);
    must(await p.isVisible('.turnme'), 'held upright it asks to be turned');
    await shot('upright');
    await p.setViewportSize({ width: w, height: h });
    await s.run(500);
    await p.tap('.tool:has-text("Speed")');
    await p.tap('.pop .opt:has-text("Auto")');
  }
  for (let i = 0; i < 700 && !(await p.isVisible('.win')); i++) await s.run(1600, 40, false);
  await s.run(400);
  await p.waitForTimeout(250);
  await shot('over');
  await fits('the end');
  must(!s.errors.length, `no errors${s.errors.length ? `: ${s.errors.join('\n')}` : ''}`);
} catch (e) {
  await shot('failed');
  throw e;
} finally {
  await s.stop();
}
