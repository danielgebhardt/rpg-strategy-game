/** Contact sheet of everything that isn't a person: `npx tsx tools/beasts.ts out.png` */
import { beastFrames } from '../src/art/beasts';
import { sheet } from './png';
sheet(['mon:wolf', 'mon:alpha', 'mon:boar', 'mon:sallow', 'mon:sallowtall', 'mon:sallowsmall', 'mon:coat'].map((id) => { const f = beastFrames(id).frames; return [f[0], f[2], f[6], f[7], f[10], f[11], f[14], f[15], f[17], f[22]]; }), process.argv[2], 2);
