/** The computer's play, for foes, guests and the company on Auto: tries out every place it can reach and everything it could do from there. */
import { COST, LEDGE, atkOf, calc, fallOf, forecast, legal, magOf, skillOf, speedOf, usable, walled, warm, whatIf } from './battle';
import { alive, at, byId, dirTo, dist, distances, footing, friends, has, hasSt, inside, reach, unitAt } from './grid';
import { STEP, type Battle, type Dir, type Hit, type Skill, type Unit } from './types';

export interface Plan {
  move?: [number, number];
  act?: { skill: string; x: number; y: number };
  dir?: Dir;
  score: number;
}

/** What somebody is still worth to a foe who has lost this share of their full health to foes since their last turn. */
const spared = (lost: number) => (lost < 0.3 ? 1 : Math.max(0.25, 1.3 - 1.5 * lost));
const WORTH: Partial<Record<string, number>> = { stun: 14, pinned: 6, slow: 7, poison: 8, blind: 7, hush: 5, open: 5, weak: 6, taunt: 4, doom: 14 };

function worthOf(b: Battle, u: Unit, s: Skill, h: Hit): number {
  const t = byId(b, h.id)!;
  const p = h.chance / 100;
  if (friends(u, t)) {
    // without some people the battle is lost before long
    if (s.on === 'fallen') return b.losses.some((l) => l.kind === 'dead' && l.id === t.id) ? 90 : 34;
    let v = 0;
    if (h.amount < 0 && t.hp < t.mhp * 0.72) v += Math.min(-h.amount, t.mhp - t.hp) * (t.hp < t.mhp * 0.4 ? 1.7 : 1);
    if (s.cure) v += t.st.filter((q) => WORTH[q.id]).length * 6;
    const near = b.units.some((o) => alive(o) && !friends(o, u) && !o.thing && dist(o.x, o.y, t.x, t.y) <= 5);
    if (near) for (const g of s.give ?? []) if (!hasSt(t, g.id)) v += g.id === 'guard' || g.id === 'ward' ? 3.2 : g.id === 'regen' ? 2.5 : 4;
    if (near && s.ct && t !== u && !t.thing) v += s.ct * 0.16 * (t.acts ?? 1);
    if (s.rule === 'mpheal') v += t.mp < t.mmp * 0.25 ? 6 : 0;
    return v;
  }
  if (hasSt(t, 'hidden') && s.shape.kind === 'one') return -99;
  let n = h.amount;
  for (const f of h.flank ?? []) n += f.amount;
  let v = Math.min(n, t.hp) * p;
  if (h.fell) v += (t.thing ? 4 : 16 + t.mhp * 0.12) * p;
  // hurt ones first, and those who hurt most
  v += (1 - t.hp / t.mhp) * 3 + Math.max(atkOf(t), magOf(t)) * 0.08;
  if (!h.fell && !t.thing) {
    for (const g of h.give) if (!hasSt(t, g)) v += (WORTH[g] ?? 3) * p * ((s.give?.find((q) => q.id === g)?.chance ?? 100) / 100);
    if (s.ct && s.ct < 0 && !(t.boss && t.used?.includes('late'))) v += Math.min(-s.ct, t.ct + 30) * (t.boss ? 0.06 : 0.12) * p;
  }
  if (h.pushTo) {
    const [x, y] = h.pushTo;
    const drop = b.field.z[at(b.field, t.x, t.y)] - b.field.z[at(b.field, x, y)];
    if (!footing(b.field, x, y, t)) v += t.mhp * 0.2 + 8;
    else if (drop >= LEDGE) v += t.mhp * fallOf(t, drop) + 3;
  }
  // foes look for somebody else once a person has lost a good part of their health since that person's last turn, sooner in the first round:
  // a frail one who stepped too far forward gets a turn to do something about it, and a shield still draws the blows it was made for
  if (u.side === 'foe' && t.piled && !(b.prey === t.id && u.ai === 'goal')) v *= spared(t.piled + (b.round < 2 ? 0.2 : 0));
  if (t.thing) v *= u.side !== 'foe' && wanted(b, t) ? 1.6 : 0.35;
  // people running away are less of a worry than people with swords
  if (t.ai === 'runner') v *= t.heavy ? 0.75 : 0.5;
  if (b.prey === t.id && u.ai === 'goal') v = v * 2.5 + 20;
  if (t.asleep !== undefined) v *= 0.6;
  return v;
}

/** What the company has to break to win. */
const wanted = (b: Battle, t: Unit) => b.goals.some((g) => g.kind === 'break' && g.ids.includes(t.id));
/** Where the company has to get to, as seen by this one: ways from there to every tile. */
function road(b: Battle, u: Unit): Map<number, number> | null {
  // a leader with somewhere to be keeps going, and strikes on the way
  const off = u.side === 'foe' && u.boss && u.ai === 'goal' && b.prey?.startsWith('@') ? b.prey.slice(1) : null;
  if (u.side !== 'hero' && !off) return null;
  const g = b.goals.find((q) => q.kind === 'reach');
  if (!off && (g?.kind !== 'reach' || (g.who && g.who !== u.id))) return null;
  const free = (b.field.marks[off ?? (g as { mark: string }).mark] ?? []).filter(([x, y]) => !unitAt(b, x, y) || unitAt(b, x, y) === u);
  const ms = free.map(([x, y]) => distances(b, u, x, y));
  const out = new Map<number, number>();
  for (const m of ms) for (const [k, v] of m) out.set(k, Math.min(out.get(k) ?? 99, v));
  return out;
}

/** Tiles worth aiming at from where the unit stands. */
function aims(b: Battle, u: Unit, s: Skill): [number, number][] {
  if (s.on === 'self' || s.shape.kind === 'round') return [[u.x, u.y]];
  const out = new Map<number, [number, number]>();
  const add = (x: number, y: number) => {
    if (inside(b.field, x, y)) out.set(at(b.field, x, y), [x, y]);
  };
  if (s.shape.kind === 'line' || s.shape.kind === 'wide') {
    for (const [dx, dy] of STEP) add(u.x + dx, u.y + dy);
    return [...out.values()];
  }
  const want = (o: Unit) => (s.on === 'fallen' ? !alive(o) && friends(o, u) && !o.thing : alive(o) && (s.on === 'ally' ? friends(o, u) && !o.thing : !friends(o, u)));
  const r = s.leap ? 1 : s.shape.kind === 'area' ? s.shape.r : 0;
  for (const o of b.units) {
    if (!want(o)) continue;
    if (!s.leap) add(o.x, o.y);
    if (r) for (const [dx, dy] of STEP) add(o.x + dx, o.y + dy);
  }
  return [...out.values()];
}

/** How bad it is to end the turn here: foes who could get at this place, and what is burning. */
function peril(b: Battle, u: Unit, x: number, y: number, threat: Map<string, number>) {
  let v = 0;
  const i = at(b.field, x, y);
  if (b.field.fx[i]?.id === 'fire' && !has(u, 'fireproof')) v += u.mhp * 0.12 + 6;
  if (b.field.fx[i]?.id === 'ice') v += 1;
  if (b.field.fx[i]?.id === 'crack') v += 60;
  if (has(u, 'kindled')) v += warm(b, u) ? -14 : 0;
  for (const p of b.pending) {
    const by = byId(b, p.by);
    if (!by || friends(by, u) || p.on) continue;
    const s = skillOf(p.skill);
    const r = s.shape.kind === 'area' ? s.shape.r : 0;
    if (dist(x, y, p.x, p.y) <= r) v += 18;
  }
  for (const o of b.units) {
    if (!alive(o) || o.thing || friends(o, u) || o.ai === 'still' || o.asleep !== undefined) continue;
    const far = o.move + o.reach[1];
    const d = dist(o.x, o.y, x, y);
    if (d <= far) v += threat.get(o.id) ?? 0;
  }
  return v;
}

/** `all`, if given, collects everything that was weighed up. */
export function think(b: Battle, all?: Plan[]): Plan {
  const u = byId(b, b.active!)!;
  const ai = u.ai ?? (u.weapon === 'staff' ? 'healer' : u.weapon === 'bow' || u.weapon === 'rod' ? 'archer' : 'bold');
  if (ai === 'still') return { score: 0 };
  const enemies = b.units.filter((o) => alive(o) && !friends(o, u) && !hasSt(o, 'hidden'));
  if (u.asleep !== undefined) {
    if (!enemies.some((o) => dist(o.x, o.y, u.x, u.y) <= u.asleep!)) return { score: 0 };
    u.asleep = undefined;
  }
  const [ox, oy] = [u.x, u.y];
  const spots = b.moved || ai === 'post' ? [{ x: ox, y: oy, cost: 0, from: -1 }] : [...reach(b, u).values()];
  if (ai === 'runner') return run(b, u, spots);

  // whoever must not fall hangs back until the way is clearer
  const dear = u.side === 'hero' && b.losses.some((l) => l.kind === 'dead' && l.id === u.id);
  const careful = u.side === 'hero' ? (dear ? 0.6 : 0.28) : ai === 'archer' || ai === 'healer' ? 0.2 : 0.05;
  const threat = new Map<string, number>();
  for (const o of enemies) threat.set(o.id, calc(b, o, skillOf('attack'), u).amount * careful);
  const way = road(b, u);
  const pull = u.side === 'hero' ? 1.4 : 4;
  // someone who must not fall doesn't run ahead of the others
  const others = way && dear && enemies.length ? b.units.filter((o) => o !== u && alive(o) && o.side === 'hero').map((o) => way.get(at(b.field, o.x, o.y)) ?? 60).sort((p, q) => p - q) : [];
  const lead = others.length > 1 ? others[1] : 0;
  const on = (x: number, y: number) => (way ? Math.max(lead, Math.min(60, way.get(at(b.field, x, y)) ?? 60)) * pull : 0);
  const skills = b.acted ? [] : ['attack', ...u.skills, ...(u.side === 'hero' ? Object.keys(b.bag).filter((k) => b.bag[k] > 0).map((k) => `i_${k}`) : [])].map(skillOf).filter((s) => s && !usable(b, u, s) && s.rule !== 'swap' && s.rule !== 'trap');
  const forced = u.st.find((s) => s.id === 'taunt')?.by;
  let best: Plan = { score: way ? -60 * (pull / 1.4) : 0 };
  const mpc = u.boss ? 0.05 : 0.45;
  for (const p of spots) {
    [u.x, u.y] = [p.x, p.y];
    const bad = peril(b, u, p.x, p.y, threat);
    for (const s of skills) {
      if (s.leap && u.st.some((q) => q.id === 'pinned')) continue;
      for (const [x, y] of aims(b, u, s)) {
        if (!legal(b, u, s, x, y)) continue;
        let v = 0;
        const hits = s.leap ? whatIf(b, u, s, x, y) : forecast(b, u, s, x, y);
        for (const h of hits) {
          if (forced && s.on === 'foe' && h.id !== forced && byId(b, forced) && alive(byId(b, forced)!)) v -= 30;
          v += worthOf(b, u, s, h);
        }
        const wall = s.rule === 'wall' || s.rule === 'stone';
        if (wall) v += has(u, 'mason') ? (walled(b, u) ? 0 : 60) : enemies.some((o) => dist(o.x, o.y, x, y) <= 1) ? 5 : 0;
        if (!hits.length && !wall) continue;
        // slow spells may land on nobody
        if (s.wait) v *= s.shape.kind === 'one' ? 0.95 : 0.72;
        v -= s.mp * mpc + (s.item ? (u.side === 'hero' ? 9 : 4) : 0);
        const safe = s.leap ? peril(b, u, x, y, threat) : bad;
        const total = v - safe - p.cost * 0.12 + (ai === 'archer' ? b.field.z[at(b.field, p.x, p.y)] * 0.35 : 0) + near(b, u) - on(s.leap ? x : p.x, s.leap ? y : p.y);
        if (v > 1) all?.push({ move: p.x === ox && p.y === oy ? undefined : [p.x, p.y], act: { skill: s.id, x, y }, score: total });
        if (v > 1 && total > best.score + (best.act ? 0 : -999)) best = { move: p.x === ox && p.y === oy ? undefined : [p.x, p.y], act: { skill: s.id, x, y }, score: total };
      }
    }
  }
  [u.x, u.y] = [ox, oy];
  if (best.act) {
    // done with the blow but not yet with the legs? foes that shoot back off a little
    best.dir = facing(b, u, best.act.skill && skillOf(best.act.skill).leap ? [best.act.x, best.act.y] : (best.move ?? [ox, oy]));
    return best;
  }
  if (b.moved) return { score: 0, dir: facing(b, u, [ox, oy]) };
  // nobody in reach: walk
  if (way) {
    let [low, pick] = [Infinity, undefined as [number, number] | undefined];
    for (const p of spots) {
      const v = on(p.x, p.y) + peril(b, u, p.x, p.y, threat) * 0.2;
      if (v < low) [low, pick] = [v, p.x === ox && p.y === oy ? undefined : [p.x, p.y]];
    }
    return { move: pick, dir: facing(b, u, pick ?? [ox, oy]), score: 0 };
  }
  if (ai === 'post') return { score: 0, dir: facing(b, u, [ox, oy]) };
  if (ai === 'guard' && u.hp >= u.mhp && !enemies.some((o) => dist(o.x, o.y, ox, oy) <= u.move + u.reach[1] + 1)) return { score: 0, dir: facing(b, u, [ox, oy]) };
  if (!enemies.length && u.side === 'hero') return makeWay(b, u, spots);
  const goal = aimFor(b, u, ai, enemies);
  if (!goal) return { score: 0 };
  const d = distances(b, u, goal[0], goal[1]);
  let pick: [number, number] = [ox, oy];
  let low = Infinity;
  for (const p of spots) {
    const far = d.get(at(b.field, p.x, p.y));
    const v = (far ?? 60 + dist(p.x, p.y, goal[0], goal[1])) + (ai === 'archer' && far !== undefined && far < 3 ? 4 : 0) + peril(b, u, p.x, p.y, threat) * (u.side === 'hero' ? 0.35 : 0.12) + p.cost * 0.01;
    if (v < low) [low, pick] = [v, [p.x, p.y]];
  }
  return { move: pick[0] === ox && pick[1] === oy ? undefined : pick, dir: facing(b, u, pick), score: 0 };
}

/** Standing across from a friend with a foe between is worth something in itself: the friend may use it next. */
function near(b: Battle, u: Unit) {
  if (!has(u, 'packhunter') && !has(u, 'comrade') && !has(u, 'cover') && !has(u, 'bulwark')) return 0;
  return STEP.some(([dx, dy]) => {
    const o = unitAt(b, u.x + dx, u.y + dy);
    return o && o !== u && friends(o, u) && !o.thing;
  })
    ? 1.2
    : 0;
}

function aimFor(b: Battle, u: Unit, ai: string, enemies: Unit[]): [number, number] | null {
  if (ai === 'goal' && b.prey) {
    if (b.prey.startsWith('@')) {
      const m = (b.field.marks[b.prey.slice(1)] ?? []).filter(([x, y]) => !unitAt(b, x, y) || unitAt(b, x, y) === u);
      if (m.length) return m.sort((p, q) => dist(p[0], p[1], u.x, u.y) - dist(q[0], q[1], u.x, u.y))[0];
    }
    const t = byId(b, b.prey);
    if (t && alive(t)) return [t.x, t.y];
  }
  if (ai === 'healer') {
    const f = b.units.filter((o) => o !== u && alive(o) && friends(o, u) && !o.thing).sort((p, q) => p.hp / p.mhp - q.hp / q.mhp)[0];
    if (f) return [f.x, f.y];
  }
  const live = enemies.filter((o) => !o.thing || (u.side !== 'foe' && wanted(b, o)));
  if (!live.length) live.push(...enemies);
  const forced = u.st.find((s) => s.id === 'taunt')?.by;
  const t = live.find((o) => o.id === forced) ?? live.sort((p, q) => dist(p.x, p.y, u.x, u.y) - dist(q.x, q.y, u.x, u.y) || p.hp - q.hp)[0];
  return t ? [t.x, t.y] : null;
}

/** Nobody left to fight, but somebody is still on their way: off the road, so that they can get past. */
function makeWay(b: Battle, u: Unit, spots: { x: number; y: number; cost: number }[]): Plan {
  const r = b.units.find((o) => o.ai === 'runner' && alive(o) && friends(o, u));
  const to = b.field.marks[b.flee ?? ''] ?? [];
  if (!r || !to.length) return { score: 0 };
  const keep = new Set(to.map(([x, y]) => at(b.field, x, y)));
  const [d] = to.map(([x, y]) => distances(b, r, x, y)).sort((p, q) => (p.get(at(b.field, r.x, r.y)) ?? 99) - (q.get(at(b.field, r.x, r.y)) ?? 99));
  let [x, y] = [r.x, r.y];
  for (let n = 0; n < 80 && d.get(at(b.field, x, y)); n++) {
    const next = STEP.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, c]) => inside(b.field, a, c) && d.has(at(b.field, a, c))).sort((p, q) => d.get(at(b.field, p[0], p[1]))! - d.get(at(b.field, q[0], q[1]))!)[0];
    if (!next) break;
    [x, y] = next;
    keep.add(at(b.field, x, y));
  }
  const free = spots.filter((p) => !keep.has(at(b.field, p.x, p.y))).sort((p, q) => p.cost - q.cost)[0];
  return { score: 0, move: free && (free.x !== u.x || free.y !== u.y) ? [free.x, free.y] : undefined };
}

function run(b: Battle, u: Unit, spots: { x: number; y: number }[]): Plan {
  const to = b.field.marks[b.flee ?? ''] ?? [];
  if (!to.length) return { score: 0 };
  let best = { score: -Infinity, move: undefined as [number, number] | undefined };
  const ds = to.map(([x, y]) => distances(b, u, x, y));
  for (const p of spots) {
    const d = Math.min(...ds.map((m) => m.get(at(b.field, p.x, p.y)) ?? 90));
    if (-d > best.score) best = { score: -d, move: p.x === u.x && p.y === u.y ? undefined : [p.x, p.y] };
  }
  return { move: best.move, score: 0, dir: facing(b, u, best.move ?? [u.x, u.y]) };
}

/** Turns toward the nearest danger, so that a back isn't left open. */
export function facing(b: Battle, u: Unit, [x, y]: [number, number]): Dir {
  let v: [number, number, number, number] = [0, 0, 0, 0];
  for (const o of b.units) {
    if (!alive(o) || o.thing || friends(o, u)) continue;
    const d = Math.max(1, dist(o.x, o.y, x, y));
    v[dirTo(x, y, o.x, o.y, u.dir)] += (speedOf(o) / 10) * (1 / (d * d));
  }
  const top = Math.max(...v);
  return top <= 0 ? u.dir : (v.indexOf(top) as Dir);
}
export { COST };
