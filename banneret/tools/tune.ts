/** One battle many times, with a company as it arrives there: `npx tsx tools/tune.ts c3 [runs] [side 0|1]`: how often it is won, who falls, and to whom */
import { BATTLES } from '../src/story/battles.ts';
import { play } from '../tests/sim.ts';
import { company } from './arrive.ts';
const [id, n, side] = [process.argv[2]!, Number(process.argv[3] ?? 20), process.argv[4] === '1']; let won = 0, low = 0, turns = 0, fell = 0; const who: Record<string, number> = {};
for (let s = 1; s <= n; s++) { const co = company(id, side, 1 + (s % 4)), r = play(id, co, s * 104729); won += r.won ? 1 : 0; low += r.low; turns += r.turns; fell += r.fallen.length; for (const f of r.fallen) who[f] = (who[f] ?? 0) + 1; }
console.log(id.padEnd(3), side ? 'side' : '    ', `won ${((100 * won) / n).toFixed(0)}%`, `low ${(low / n).toFixed(2)}`, `turns ${(turns / n).toFixed(1)}`, `fallen ${(fell / n).toFixed(1)}`, JSON.stringify(who), BATTLES[id]!.name);
