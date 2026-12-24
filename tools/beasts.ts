/** Contact sheet of everything that isn't a person: `npx tsx tools/beasts.ts out.png [<id>...]` */
import { allBeasts, beastFrames } from '../src/art/beasts';
import { sheet } from './png';
const [out, ...ids] = process.argv.slice(2);
sheet((ids.length ? ids : allBeasts()).map((id) => { const f = beastFrames(id).frames; return [0, 2, 3, 6, 7, 10, 11, 14, 15, 17, 22].map((i) => f[i]); }), out, 2);
