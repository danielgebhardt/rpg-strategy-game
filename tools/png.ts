import { crc32, deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { PixelCanvas } from '../src/art/pixel';

export function png(p: PixelCanvas, s: number, bg: number): Buffer {
  const W = p.w * s;
  const H = p.h * s;
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (((y / s) | 0) * p.w + ((x / s) | 0)) * 4;
      const a = p.data[i + 3] / 255;
      for (let k = 0; k < 3; k++) raw[y * (W * 3 + 1) + 1 + x * 3 + k] = p.data[i + k] * a + ((bg >> (16 - 8 * k)) & 255) * (1 - a);
    }
  const chunk = (t: string, d: Buffer) => {
    const b = Buffer.concat([Buffer.from(t), d]);
    const o = Buffer.alloc(b.length + 8);
    o.writeUInt32BE(d.length, 0);
    b.copy(o, 4);
    o.writeUInt32BE(crc32(b) >>> 0, b.length + 4);
    return o;
  };
  const h = Buffer.alloc(13);
  h.writeUInt32BE(W, 0);
  h.writeUInt32BE(H, 4);
  h.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
export function sheet(rows: PixelCanvas[][], file: string, s = 3, bg = 0x7a9068) {
  const w = Math.max(...rows.map((r) => r.reduce((a, c) => a + c.w, 0)));
  const out = new PixelCanvas(w, rows.reduce((a, r) => a + Math.max(...r.map((c) => c.h)), 0));
  let y = 0;
  for (const r of rows) {
    let x = 0;
    for (const c of r) {
      for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) for (let k = 0; k < 4; k++) out.data[((y + j) * out.w + x + i) * 4 + k] = c.data[(j * c.w + i) * 4 + k];
      x += c.w;
    }
    y += Math.max(...r.map((c) => c.h));
  }
  writeFileSync(file, png(out, s, bg));
}
