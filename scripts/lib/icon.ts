/** The app icon: a stone bridge over a river at dusk, drawn straight into pixels. */
import { png } from './png.ts';

export const BG = '#1a1412';
type C = number[];
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: C, b: C, t: number) => a.map((v, i) => v + (b[i] - v) * clamp(t));

/** `pad` shrinks the art (maskable icons need a safe zone). */
export function squareIcon(size: number, pad = 1): Buffer {
  const out = new Uint8ClampedArray(size * size * 4);
  const e = 1.6 / (size * pad);
  /** 1 inside, 0 outside, soft over a pixel; `d` is the distance to the edge, negative inside */
  const cover = (d: number) => clamp(0.5 - d / (2 * e));
  /** how far the bridge is from here: a deck with a parapet, on one wide arch and half of two more */
  const bridge = (x: number, y: number) => {
    const top = -0.12 - 0.1 * Math.cos(x * 1.5);
    const body = Math.max(top - y, y - 0.42);
    const arch = Math.min(...[-0.98, 0, 0.98].map((c) => Math.hypot((x - c) * 1.02, (y - 0.42) * 0.98) - 0.38));
    return Math.max(body, -arch);
  };
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = (((i + 0.5) / size) * 2 - 1) / pad;
      const y = (((j + 0.5) / size) * 2 - 1) / pad;
      const wet = y > 0.42;
      // what the river shows is the picture above it, upside down and drawn apart by the waves
      const v = wet ? 0.84 - y : y;
      const u = wet ? x + Math.sin(y * 46) * 0.018 : x;
      let c = mix([38, 26, 44], [236, 138, 62], (v + 1) / 1.45);
      const sun = Math.hypot(u, v + 0.42);
      c = mix(c, [255, 214, 140], 0.6 * Math.exp(-sun * 2.6));
      c = mix(c, [255, 240, 204], cover(sun - 0.23));
      const row = Math.floor((v + 2) / 0.105);
      const seam = Math.min(Math.abs(((v + 2) % 0.105) - 0.0525) / 0.0525, 1) > 0.86 || Math.abs((((u + 4 + (row % 2) * 0.1) % 0.2) / 0.2) * 2 - 1) > 0.93;
      const edge = clamp((v + 0.3) * 1.5);
      let s = mix([226, 184, 116], [122, 84, 58], edge);
      if (seam) s = s.map((q) => q * 0.78);
      if (bridge(u, v) > -0.045) s = mix(s, [250, 218, 156], 0.55);
      c = mix(c, s, cover(bridge(u, v)));
      if (wet) c = mix(c.map((q) => q * 0.6), [34, 48, 66], 0.35);
      out.set([...c, 255], (j * size + i) * 4);
    }
  return png(out, size, size, true);
}
