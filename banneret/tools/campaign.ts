/** Plays the opening stretch on paper many times: `npx tsx tools/campaign.ts [runs] [with side battles 0|1]` */
import { hero, type Company } from '../src/rules/setup.ts';
import { play, carryOver } from '../tests/sim.ts';
const runs = Number(process.argv[2] ?? 12), side = process.argv[3] === '1', only = process.argv[4];
const JOIN: Record<string, string[]> = { p0: ['tamsin', 'garrick', 'edda'], c1: ['hob', 'corbin', 'wystan'], c2: ['linnet', 'finch', 'magnus'], c3: ['nadira'], c4: ['lucan', 'signe'], c5: ['emeric'], c6: [] };
const route = side ? ['p0', 'c1', 's1', 'c2', 'c3', 's2', 'c4', 's3', 'c5', 'c6'] : ['p0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
type Row = { won: number; turns: number; low: number; fallen: Record<string, number>; lv: Record<string, number[]> };
const T: Record<string, Row> = {};
for (let s = 1; s <= runs; s++) {
  let co: Company = { units: [], bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false };
  for (const id of route) {
    for (const h of JOIN[id] ?? []) co.units.push(hero(h));
    if (id === 'c5') co.units = co.units.filter((u) => u.id !== 'garrick');
    const r = play(id, co, s * 7919), t = (T[id] ??= { won: 0, turns: 0, low: 0, fallen: {}, lv: {} });
    t.won += r.won ? 1 : 0; t.turns += r.turns; t.low += r.low; for (const f of r.fallen) t.fallen[f] = (t.fallen[f] ?? 0) + 1;
    for (const u of co.units) (t.lv[u.id] ??= []).push(u.level);
    if (only === id && !r.won) console.log(id, 'lost seed', s, r.b.units.filter((u) => u.hp > 0).map((u) => `${u.id}@${u.x},${u.y}:${u.hp}`).join(' '));
    co = carryOver(co, r);
  }
}
for (const [id, t] of Object.entries(T)) console.log(id.padEnd(3), `won ${((t.won / runs) * 100).toFixed(0)}%`.padEnd(9), `turns ${(t.turns / runs).toFixed(1)}`, `low ${(t.low / runs).toFixed(2)}`, `fallen/run ${(Object.values(t.fallen).reduce((a, b) => a + b, 0) / runs).toFixed(2)}`, JSON.stringify(t.fallen), 'lv', Object.entries(t.lv).map(([k, v]) => `${k.slice(0, 3)}${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)}`).join(' '));
