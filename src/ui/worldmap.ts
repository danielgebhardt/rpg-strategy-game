/** The map: the river down the middle, the nine bridges, and the places the company can go. Drawn with a pen, by code. */
import type { BattleDef } from '../rules/setup';
import { GEARS, nameOf } from '../data/items';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { touch } from './touch';
import { Win } from './window';

export const MAP_W = 1200;
export const MAP_H = 700;
/** the middle of the river at a height of the map */
export const riverX = (y: number) => 600 + Math.sin(y * 0.0085) * 62 + Math.sin(y * 0.021 + 1.4) * 22;
export const BRIDGES = [45, 105, 165, 228, 292, 356, 424, 492, 560];

function rnd(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
let drawn: string | null = null;
/** `fallen`: bridges that are down by now, 1 to 9 */
function paint(fallen: number[]): string {
  const key = fallen.join();
  if (drawn && drawn.startsWith(`${key}|`)) return drawn.slice(key.length + 1);
  const cv = document.createElement('canvas');
  const K = 1.5;
  cv.width = MAP_W * K;
  cv.height = MAP_H * K;
  const g = cv.getContext('2d')!;
  g.scale(K, K);
  const r = rnd(77);
  const bg = g.createLinearGradient(0, 0, 0, MAP_H);
  bg.addColorStop(0, '#ecdcb8');
  bg.addColorStop(1, '#dcc597');
  g.fillStyle = bg;
  g.fillRect(0, 0, MAP_W, MAP_H);
  // stains and fibres
  for (let i = 0; i < 26; i++) {
    const [x, y, q] = [r() * MAP_W, r() * MAP_H, 60 + r() * 190];
    const a = g.createRadialGradient(x, y, 0, x, y, q);
    a.addColorStop(0, `rgba(${r() < 0.5 ? '150,110,60' : '255,246,220'},0.13)`);
    a.addColorStop(1, 'rgba(150,110,60,0)');
    g.fillStyle = a;
    g.fillRect(x - q, y - q, q * 2, q * 2);
  }
  g.globalAlpha = 0.07;
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? '#6a4a24' : '#fff8e0';
    g.fillRect(r() * MAP_W, r() * MAP_H, 1 + r() * 7, 0.7);
  }
  g.globalAlpha = 1;
  g.lineCap = g.lineJoin = 'round';
  const ink = '#4a3222';
  // the river: a wash of blue between two pen lines
  const wide = (y: number) => 17 + Math.sin(y * 0.031) * 4 + y * 0.012;
  const bank = (side: number, from = -10, to = MAP_H + 10) => {
    for (let y = from; y <= to; y += 6) g.lineTo(riverX(y) + side * wide(y) + Math.sin(y * 0.17) * 1.2, y);
  };
  g.beginPath();
  bank(-1);
  for (let y = MAP_H + 10; y >= -10; y -= 6) g.lineTo(riverX(y) + wide(y) + Math.sin(y * 0.17) * 1.2, y);
  g.fillStyle = '#9db7b4';
  g.fill();
  for (const s of [-1, 1]) {
    g.beginPath();
    bank(s);
    g.strokeStyle = ink;
    g.lineWidth = 1.7;
    g.stroke();
  }
  g.strokeStyle = 'rgba(60,84,96,0.55)';
  g.lineWidth = 0.9;
  for (let i = 0; i < 90; i++) {
    const y = r() * MAP_H;
    const x = riverX(y) + (r() - 0.5) * wide(y) * 1.4;
    g.beginPath();
    g.moveTo(x - 5, y);
    g.quadraticCurveTo(x, y - 2.4, x + 5, y);
    g.stroke();
  }
  // hills, woods and fields, kept off the river
  const hill = (x: number, y: number, q: number) => {
    g.beginPath();
    g.moveTo(x - q, y);
    g.quadraticCurveTo(x - q * 0.3, y - q * 1.15, x + q * 0.12, y - q * 0.95);
    g.quadraticCurveTo(x + q * 0.6, y - q * 0.6, x + q, y);
    g.fillStyle = '#e4d1a5';
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 1.4;
    g.stroke();
    g.lineWidth = 0.8;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.moveTo(x + q * (0.2 + k * 0.13), y - q * (0.78 - k * 0.14));
      g.lineTo(x + q * (0.32 + k * 0.12), y - q * (0.36 - k * 0.07));
      g.stroke();
    }
  };
  const tree = (x: number, y: number, q: number, pine: boolean) => {
    g.strokeStyle = ink;
    g.fillStyle = pine ? '#a8ad7c' : '#b9b27e';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y - q * 0.5);
    g.stroke();
    g.beginPath();
    if (pine) {
      g.moveTo(x - q * 0.42, y - q * 0.35);
      g.lineTo(x, y - q * 1.5);
      g.lineTo(x + q * 0.42, y - q * 0.35);
      g.closePath();
    } else g.arc(x, y - q * 0.85, q * 0.48, 0, 7);
    g.fill();
    g.stroke();
  };
  const patch = (cx: number, cy: number, w: number, hh: number, n: number, f: (x: number, y: number) => void) => {
    const ps = Array.from({ length: n }, () => [cx + (r() + r() - 1) * w, cy + (r() + r() - 1) * hh] as const).filter(([x, y]) => Math.abs(x - riverX(y)) > 48 && y > 20).sort((a, b) => a[1] - b[1]);
    for (const [x, y] of ps) f(x, y);
  };
  patch(150, 90, 130, 60, 13, (x, y) => hill(x, y, 24 + r() * 16));
  patch(1050, 130, 130, 80, 15, (x, y) => hill(x, y, 24 + r() * 18));
  patch(980, 610, 130, 50, 7, (x, y) => hill(x, y, 18 + r() * 12));
  patch(330, 330, 95, 90, 7, (x, y) => hill(x, y, 16 + r() * 10));
  patch(190, 470, 130, 75, 60, (x, y) => tree(x, y, 11 + r() * 5, r() < 0.4));
  patch(880, 330, 90, 70, 40, (x, y) => tree(x, y, 11 + r() * 5, r() < 0.7));
  patch(1090, 430, 80, 60, 26, (x, y) => tree(x, y, 11 + r() * 5, false));
  patch(420, 130, 90, 50, 20, (x, y) => tree(x, y, 10 + r() * 5, false));
  g.lineWidth = 0.9;
  g.strokeStyle = '#8a6a34';
  patch(430, 600, 80, 38, 70, (x, y) => {
    for (const k of [-2, 0, 2]) {
      g.beginPath();
      g.moveTo(x + k, y);
      g.lineTo(x + k * 1.5, y - 7);
      g.stroke();
    }
  });
  // the bridges
  BRIDGES.forEach((y, i) => {
    const [x, w] = [riverX(y), wide(y) + 9];
    const down = fallen.includes(i + 1);
    g.strokeStyle = ink;
    g.fillStyle = '#e9d8b0';
    g.lineWidth = 1.4;
    if (!down) {
      g.fillRect(x - w, y - 4, w * 2, 8);
      g.strokeRect(x - w, y - 4, w * 2, 8);
      for (let k = -w + 5; k < w; k += 6) {
        g.beginPath();
        g.moveTo(x + k, y - 4);
        g.lineTo(x + k, y + 4);
        g.lineWidth = 0.6;
        g.stroke();
      }
    } else
      for (const s of [-1, 1]) {
        g.fillRect(x + s * w - (s > 0 ? 13 : 0), y - 4, 13, 8);
        g.strokeRect(x + s * w - (s > 0 ? 13 : 0), y - 4, 13, 8);
      }
    g.fillStyle = down ? '#a8322b' : ink;
    g.font = '15px "IM Fell English SC"';
    g.textAlign = 'center';
    g.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][i], x + w + 14, y + 5);
  });
  // names
  g.fillStyle = 'rgba(74,50,34,0.6)';
  g.textAlign = 'center';
  g.font = '40px "IM Fell English SC"';
  g.fillText('The West', 215, 245);
  g.fillText('The East', 985, 245);
  g.save();
  g.translate(riverX(395) + 3, 395);
  g.rotate(Math.PI / 2 + 0.1);
  g.font = 'italic 17px Alegreya';
  g.fillStyle = '#3d5a66';
  g.fillText('the  Sallow', 0, 4);
  g.restore();
  // a compass, and the frame
  g.save();
  g.translate(1120, 625);
  g.strokeStyle = ink;
  g.lineWidth = 1.2;
  for (let k = 0; k < 8; k++) {
    g.rotate(Math.PI / 4);
    g.beginPath();
    g.moveTo(0, -(k % 2 ? 38 : 22));
    g.lineTo(5, -7);
    g.lineTo(0, 0);
    g.lineTo(-5, -7);
    g.closePath();
    g.fillStyle = k % 2 ? '#c9b184' : '#efe0bb';
    g.fill();
    g.stroke();
  }
  g.restore();
  g.strokeStyle = ink;
  g.lineWidth = 2;
  g.strokeRect(12, 12, MAP_W - 24, MAP_H - 24);
  g.lineWidth = 0.8;
  g.strokeRect(17, 17, MAP_W - 34, MAP_H - 34);
  const url = cv.toDataURL('image/jpeg', 0.88);
  drawn = `${key}|${url}`;
  return url;
}

export interface Node {
  id: string;
  x: number;
  y: number;
  /** what the battle is called, and where it is */
  name: string;
  place?: string;
  text: string;
  /** something that will be gone soon */
  soon?: string;
  kind: 'main' | 'side' | 'done' | 'again' | 'here';
  def?: BattleDef;
  /** deeds managed already */
  deeds?: string[];
  level?: number;
}
/** Shows the map. Resolves to the place picked, or null. */
export function openMap(nodes: Node[], fallen: number[], start?: string): Promise<string | null> {
  return new Promise((r) => {
    const w = new Win('Where to?', 'worldmap');
    let got: string | null = null;
    const info = h('div', 'minfo');
    const go = (n: Node) => button('btn main wide', () => {
      got = n.id;
      sfx('ok');
      w.close();
    }, n.kind === 'done' || n.kind === 'again' ? 'Fight it again' : 'Go there', !touch() && h('kbd', '', 'Enter'));
    const show = (n: Node) => {
      for (const e of w.body.querySelectorAll('.node')) e.classList.toggle('on', (e as HTMLElement).dataset.id === n.id);
      set(
        info,
        h('small', 'mk', n.kind === 'main' ? 'The road ahead' : n.kind === 'side' ? 'Off the road' : n.kind === 'here' ? 'The company is here' : 'Done'),
        h('h3', '', n.name),
        n.place && n.place !== n.name && h('small', 'mplace', n.place),
        h('p', '', n.text),
        n.soon && h('p', 'msoon', n.soon),
        n.def && [
          h('p', 'mlv', n.level ? `Foes around level ${n.level}. Up to ${n.def.max} can go.` : ''),
          n.def.hint && n.kind !== 'done' && n.kind !== 'again' ? h('p', 'mhint', n.def.hint) : null,
          h('div', 'mdeeds', n.def.deeds.map((d) => h('div', n.deeds?.includes(d.id) ? 'ok' : '', `${n.deeds?.includes(d.id) ? '●' : '○'} ${d.text}`, d.item || d.gold ? h('small', '', ` ${d.item ? nameOf(d.item) : `${d.gold} gold`}`) : null, d.item && GEARS[d.item]?.slot === 'charm' && h('small', 'what', GEARS[d.item].desc)))),
          n.kind !== 'here' && go(n),
        ],
      );
      // Enter goes there. Not the press that opened the map, if it is still held down.
      const b = info.querySelector<HTMLElement>('.btn.main');
      b?.addEventListener('keydown', (e) => e.repeat && e.preventDefault());
      requestAnimationFrame(() => b?.focus());
    };
    const box = h('div', 'mbox');
    box.style.backgroundImage = `url(${paint(fallen)})`;
    for (const n of nodes) {
      const b = button(`node ${n.kind}`, () => {
        sfx('tick');
        show(n);
      }, h('i', '', n.kind === 'main' ? '⚔' : n.kind === 'side' ? '!' : n.kind === 'here' ? '⛺' : '✓'), h('span', '', n.name));
      b.dataset.id = n.id;
      b.style.left = `${(n.x / MAP_W) * 100}%`;
      b.style.top = `${(n.y / MAP_H) * 100}%`;
      b.addEventListener('dblclick', () => {
        if (!n.def) return;
        got = n.id;
        w.close();
      });
      box.append(b);
    }
    w.body.append(box, info);
    show(nodes.find((n) => n.id === start) ?? nodes.find((n) => n.kind === 'main') ?? nodes.find((n) => n.kind === 'side') ?? nodes[0]);
    void w.closed.then(() => r(got));
  });
}
