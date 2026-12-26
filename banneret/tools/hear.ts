/** Works songs out in a browser and says how loud each part is: `npx tsx tools/hear.ts [dir for wav files] [song...]` (needs `npm run dev`) */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const [dir, ...names] = process.argv.slice(2), b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage(); await p.addInitScript('window.__name = (f) => f'); await p.goto('http://localhost:5210/figures.html');
const all = names.length ? names : ((await p.evaluate(async () => Object.keys(((await import('/src/audio/songs.ts' as string)) as { SONGS: object }).SONGS))) as string[]);
for (const n of all) {
  const r = await p.evaluate(async ([name, wav, few]) => {
    const { render } = (await import('/src/audio/engine.ts' as string)) as { render: (n: string, s: number, k?: number) => Promise<AudioBuffer> }, { SONGS } = (await import('/src/audio/songs.ts' as string)) as { SONGS: Record<string, { bpm: number; parts: { inst: string; notes: string }[] }> }, song = SONGS[name as string]!;
    const db = (a: AudioBuffer) => { const d = a.getChannelData(0), e = a.getChannelData(1), W = 2205, l: number[] = []; for (let i = 0; i + W < d.length; i += W) { let s = 0; for (let k = 0; k < W; k++) s += (d[i + k]! + e[i + k]!) ** 2 / 4; l.push(s / W); } const on = l.filter((x) => x > 1e-7).sort((x, y) => y - x); return on.length ? 10 * Math.log10(on.slice(0, Math.ceil(on.length / 2)).reduce((x, y) => x + y, 0) / Math.ceil(on.length / 2)) : -99; };
    const secs = (160 * 60) / song.bpm / 2, whole = await render(name as string, secs), parts = few ? [] : await Promise.all(song.parts.map((_, k) => render(name as string, secs, k))); let peak = 0; for (const x of whole.getChannelData(0)) peak = Math.max(peak, Math.abs(x));
    let pcm = ''; if (wav) { const d = whole.getChannelData(0), e = whole.getChannelData(1), o = new Int16Array(d.length * 2); for (let i = 0; i < d.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, d[i]! * 0.6)) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, e[i]! * 0.6)) * 32767; } const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 8192) pcm += String.fromCharCode(...u.subarray(i, i + 8192)); pcm = btoa(pcm); }
    return { all: db(whole), peak, parts: few ? [] : song.parts.map((q, k) => `${q.inst} ${db(parts[k]!).toFixed(0)}`), pcm };
  }, [n, dir ?? '', process.env.FEW ?? ''] as const);
  console.log(n.padEnd(8), r.all.toFixed(1).padStart(6), `peak ${r.peak.toFixed(2)}`, r.parts.join(', '));
  if (dir && r.pcm) { const d = Buffer.from(r.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(22050, 24); h.writeUInt32LE(22050 * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(`${dir}/${n}.wav`, Buffer.concat([h, d])); }
}
await b.close();
