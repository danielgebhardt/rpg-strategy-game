/**
 * Music and sound, all worked out as it plays (no audio files). A song is a few parts written as notes (`d4:2` = D for two
 * eighths, `.` = rest, `d4+a4:4` = both), each played on one of a handful of made-up instruments: lute, strings, flute, horn, bass, drums.
 */
import { SONGS, type Inst, type Song } from './songs';

let ctx: AudioContext | null = null;
let music: GainNode;
let sound: GainNode;
let hall: ConvolverNode;
let noise: AudioBuffer;
const vol = { music: 0.6, sound: 0.7 };

function up(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext();
  } catch {
    return null;
  }
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -14;
  out.ratio.value = 4;
  out.connect(ctx.destination);
  music = ctx.createGain();
  sound = ctx.createGain();
  music.gain.value = vol.music * 0.55;
  sound.gain.value = vol.sound * 0.8;
  music.connect(out);
  sound.connect(out);
  // a small stone hall
  hall = ctx.createConvolver();
  const n = Math.floor(ctx.sampleRate * 1.9);
  const ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2 * (i < 400 ? i / 400 : 1);
  }
  hall.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  hall.connect(wet).connect(music);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
/** Browsers only allow sound after a click or a key. */
export function unlock() {
  const c = up();
  if (c && c.state === 'suspended' && !document.hidden) void c.resume();
  if (want && !playing) start(want);
}
for (const n of ['pointerdown', 'keydown']) if (typeof window !== 'undefined') window.addEventListener(n, unlock, { capture: true });
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  });
export function volumes(m: number, s: number) {
  vol.music = m;
  vol.sound = s;
  if (!ctx) return;
  music.gain.setTargetAtTime(m * 0.55, ctx.currentTime, 0.05);
  sound.gain.setTargetAtTime(s * 0.8, ctx.currentTime, 0.05);
}

// ------------------------------------------------------------------ instruments

const SEMI: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function hz(n: string): number {
  const m = /^([a-g])([#b]?)(\d)$/.exec(n);
  if (!m) throw new Error(`bad note ${n}`);
  const k = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * 2 ** ((k - 69) / 12);
}
function env(c: AudioContext, t: number, a: number, peak: number, d: number, s: number, end: number, r: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setTargetAtTime(peak * s, t + a, d);
  g.gain.setTargetAtTime(0.0001, end, r);
  return g;
}
function osc(c: AudioContext, type: OscillatorType, f: number, t: number, end: number, det = 0) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = f;
  o.detune.value = det;
  o.start(t);
  o.stop(end);
  return o;
}
function voice(c: AudioContext, inst: Inst, f: number, t: number, len: number, v: number, to: GainNode) {
  const low = c.createBiquadFilter();
  low.type = 'lowpass';
  const send = (g: GainNode, wet: number) => {
    g.connect(to);
    const w = c.createGain();
    w.gain.value = wet;
    g.connect(w).connect(hall);
  };
  switch (inst) {
    case 'lute': {
      const end = t + Math.min(2.4, len + 0.9);
      low.frequency.setValueAtTime(Math.min(7000, f * 9), t);
      low.frequency.setTargetAtTime(f * 1.6, t, 0.16);
      const g = env(c, t, 0.004, 0.34 * v, 0.28, 0.12, t + len, 0.18);
      osc(c, 'sawtooth', f, t, end).connect(low);
      osc(c, 'triangle', f * 2.003, t, end, 3).connect(low);
      low.connect(g);
      return send(g, 0.35);
    }
    case 'strings': {
      const end = t + len + 0.9;
      low.frequency.value = Math.min(3600, 700 + f * 2.2);
      const g = env(c, t, Math.min(0.22, len * 0.4), 0.11 * v, 0.6, 0.85, t + len, 0.2);
      for (const d of [-9, 0, 8]) osc(c, 'sawtooth', f, t, end, d).connect(low);
      low.connect(g);
      return send(g, 0.7);
    }
    case 'flute': {
      const end = t + len + 0.35;
      const g = env(c, t, 0.05, 0.24 * v, 0.3, 0.8, t + len * 0.94, 0.07);
      const o = osc(c, 'triangle', f, t, end);
      const lfo = osc(c, 'sine', 5.2, t, end);
      const lg = c.createGain();
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * 0.006, t + 0.35);
      lfo.connect(lg).connect(o.frequency);
      o.connect(g);
      const b = c.createBufferSource();
      b.buffer = noise;
      b.loop = true;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f * 2;
      bp.Q.value = 3;
      const bg = c.createGain();
      bg.gain.value = 0.07;
      b.connect(bp).connect(bg).connect(g);
      b.start(t);
      b.stop(end);
      return send(g, 0.6);
    }
    case 'horn': {
      const end = t + len + 0.6;
      low.frequency.setValueAtTime(f * 1.4, t);
      low.frequency.linearRampToValueAtTime(f * 4.2, t + 0.1);
      low.frequency.setTargetAtTime(f * 2.6, t + 0.1, 0.3);
      const g = env(c, t, 0.05, 0.2 * v, 0.35, 0.75, t + len * 0.95, 0.12);
      for (const d of [-5, 5]) osc(c, 'sawtooth', f, t, end, d).connect(low);
      low.connect(g);
      return send(g, 0.6);
    }
    case 'bass': {
      const end = t + len + 0.3;
      low.frequency.value = 520;
      const g = env(c, t, 0.012, 0.42 * v, 0.35, 0.45, t + len * 0.9, 0.08);
      osc(c, 'triangle', f, t, end).connect(low);
      osc(c, 'sawtooth', f, t, end, 4).connect(low);
      low.connect(g);
      return send(g, 0.12);
    }
    case 'bell': {
      const end = t + 2.8;
      const g = env(c, t, 0.003, 0.2 * v, 0.5, 0.18, t + 1, 0.6);
      for (const [k, q] of [[1, 1], [2.76, 0.5], [5.4, 0.25], [0.5, 0.4]]) {
        const w = c.createGain();
        w.gain.value = q;
        osc(c, 'sine', f * k, t, end).connect(w).connect(g);
      }
      return send(g, 0.9);
    }
    case 'drum':
      return;
  }
}
function drum(c: AudioContext, k: string, t: number, v: number, to: AudioNode, wet = true) {
  const g = c.createGain();
  g.connect(to);
  if (wet) {
    const w = c.createGain();
    w.gain.value = 0.3;
    g.connect(w).connect(hall);
  }
  if (k === 'k' || k === 't') {
    // a big skin drum, or a smaller one
    const f = k === 'k' ? 92 : 150;
    const o = osc(c, 'sine', f, t, t + 0.6);
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.22);
    g.gain.setValueAtTime(0.75 * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (k === 'k' ? 0.48 : 0.3));
    o.connect(g);
    return;
  }
  const b = c.createBufferSource();
  b.buffer = noise;
  const p = c.createBiquadFilter();
  p.type = k === 's' ? 'bandpass' : 'highpass';
  p.frequency.value = k === 's' ? 1500 : 6500;
  p.Q.value = 0.8;
  const len = k === 's' ? 0.17 : k === 'c' ? 1.1 : 0.05;
  g.gain.setValueAtTime((k === 's' ? 0.34 : k === 'c' ? 0.16 : 0.1) * v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  b.connect(p).connect(g);
  b.start(t);
  b.stop(t + len);
}

// ------------------------------------------------------------------ playing songs

interface Note {
  at: number;
  len: number;
  what: string[];
}
export function parse(s: string): { notes: Note[]; len: number } {
  let at = 0;
  const notes: Note[] = [];
  for (const w of s.split(/[\s|]+/).filter(Boolean)) {
    const [n, l] = w.split(':');
    const len = Number(l ?? 1);
    if (!(len > 0)) throw new Error(`bad length ${w}`);
    if (n !== '.') notes.push({ at, len, what: n.split('+') });
    at += len;
  }
  return { notes, len: at };
}
let want: string | null = null;
let playing: { name: string; gain: GainNode; timer: number } | null = null;

function start(name: string) {
  const c = ctx;
  const song: Song | undefined = SONGS[name];
  if (!c || !song || c.state !== 'running') {
    if (c && song) setTimeout(() => want === name && !playing && c.state === 'running' && start(name), 120);
    return;
  }
  const gain = c.createGain();
  gain.gain.value = song.vol ?? 1;
  gain.connect(music);
  const parts = song.parts.map((p) => ({ ...p, ...parse(p.notes) }));
  const total = Math.max(...parts.map((p) => p.len));
  const step = 60 / song.bpm / 2;
  let bar0 = c.currentTime + 0.08;
  // each part repeats to fill the length of the longest one
  const queue = parts.map(() => 0);
  const turn = parts.map(() => 0);
  const pump = () => {
    if (!ctx || ctx.state !== 'running') return;
    const until = c.currentTime + 0.5;
    parts.forEach((p, k) => {
      for (;;) {
        if (!p.notes.length) return;
        const n = p.notes[queue[k]];
        const t = bar0 + (turn[k] * p.len + n.at) * step;
        if (t > until) return;
        if (song.once && turn[k] * p.len + n.at >= total) return;
        if (t > c.currentTime - 0.05)
          for (const w of n.what) {
            if (p.inst === 'drum') drum(c, w, t, p.vol ?? 1, gain);
            else voice(c, p.inst, hz(w), t, n.len * step, (p.vol ?? 1) / Math.sqrt(n.what.length), gain);
          }
        queue[k]++;
        if (queue[k] >= p.notes.length) (queue[k] = 0), turn[k]++;
      }
    });
  };
  pump();
  playing = { name, gain, timer: window.setInterval(pump, 120) };
  void bar0;
}
export function playMusic(name: string | null) {
  if (want === name) return;
  want = name;
  if (playing && ctx) {
    const p = playing;
    clearInterval(p.timer);
    p.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    setTimeout(() => p.gain.disconnect(), 1600);
    playing = null;
  }
  if (name && ctx) setTimeout(() => want === name && !playing && start(name), 380);
}
export const nowPlaying = () => want;

// ------------------------------------------------------------------ sounds

function tone(type: OscillatorType, f0: number, f1: number, len: number, v: number, at = 0) {
  const c = ctx!;
  const t = c.currentTime + at;
  const o = osc(c, type, f0, t, t + len);
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.012, len * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(sound);
}
function hiss(kind: BiquadFilterType, f0: number, f1: number, len: number, v: number, at = 0, q = 0.9) {
  const c = ctx!;
  const t = c.currentTime + at;
  const b = c.createBufferSource();
  b.buffer = noise;
  b.loop = true;
  const p = c.createBiquadFilter();
  p.type = kind;
  p.Q.value = q;
  p.frequency.setValueAtTime(f0, t);
  p.frequency.exponentialRampToValueAtTime(f1, t + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.02, len * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  b.connect(p).connect(g).connect(sound);
  b.start(t, Math.random() * 0.5);
  b.stop(t + len);
}
const chord = (fs: number[], gap = 0.07, len = 0.5, v = 0.13) => fs.forEach((f, i) => tone('triangle', f, f, len, v, i * gap));

const SFX = {
  tick: () => tone('triangle', 880, 780, 0.04, 0.09),
  ok: () => (tone('triangle', 620, 640, 0.07, 0.16), tone('triangle', 930, 940, 0.1, 0.13, 0.05)),
  back: () => tone('triangle', 520, 330, 0.1, 0.15),
  no: () => tone('square', 170, 120, 0.12, 0.07),
  step: () => hiss('bandpass', 500 + Math.random() * 300, 260, 0.06, 0.13),
  swing: () => hiss('bandpass', 900, 2600, 0.14, 0.24, 0, 1.6),
  swingbig: () => hiss('bandpass', 420, 1300, 0.2, 0.34, 0, 1.4),
  hit: () => (hiss('lowpass', 3200, 260, 0.16, 0.55), tone('sine', 170, 55, 0.18, 0.5)),
  miss: () => hiss('bandpass', 1800, 700, 0.16, 0.13, 0, 2),
  draw: () => hiss('bandpass', 600, 1300, 0.22, 0.07, 0, 5),
  shoot: () => (hiss('highpass', 2600, 900, 0.16, 0.24), tone('sawtooth', 240, 90, 0.08, 0.12)),
  bump: () => (tone('sine', 130, 50, 0.16, 0.5), hiss('lowpass', 1200, 200, 0.12, 0.3)),
  thud: () => (tone('sine', 95, 34, 0.32, 0.65), hiss('lowpass', 700, 120, 0.25, 0.35)),
  fall: () => (tone('triangle', 330, 70, 0.55, 0.22), hiss('lowpass', 900, 150, 0.4, 0.22, 0.12)),
  jump: () => hiss('bandpass', 500, 2400, 0.3, 0.2, 0, 1.6),
  cast: () => (tone('sine', 420, 1250, 0.4, 0.09), tone('sine', 630, 1880, 0.4, 0.05, 0.05)),
  charge: () => (tone('sine', 180, 520, 0.7, 0.13), tone('triangle', 270, 780, 0.7, 0.06)),
  fire: () => (hiss('lowpass', 500, 2300, 0.2, 0.36), hiss('lowpass', 2300, 200, 0.55, 0.34, 0.12)),
  ice: () => [2100, 2650, 3150, 3900].forEach((f, i) => tone('triangle', f, f * 0.96, 0.22, 0.07, i * 0.045)),
  bolt: () => (hiss('highpass', 5000, 700, 0.12, 0.5), hiss('lowpass', 1500, 80, 0.7, 0.5, 0.05), tone('sawtooth', 900, 60, 0.14, 0.2)),
  light: () => chord([880, 1108, 1318, 1760], 0.04, 0.5, 0.08),
  dark: () => (tone('sawtooth', 160, 62, 0.6, 0.15), tone('sine', 226, 84, 0.7, 0.2)),
  heal: () => chord([659, 784, 988, 1318], 0.06, 0.4, 0.08),
  good: () => chord([523, 784], 0.06, 0.25, 0.1),
  bad: () => (tone('sawtooth', 300, 210, 0.22, 0.07), tone('sawtooth', 318, 200, 0.22, 0.06)),
  poison: () => (tone('sine', 240, 420, 0.12, 0.16), tone('sine', 200, 380, 0.12, 0.14, 0.1)),
  splash: () => (hiss('lowpass', 2600, 300, 0.55, 0.5), hiss('highpass', 1800, 4200, 0.35, 0.13, 0.08)),
  boom: () => (tone('sine', 120, 26, 0.9, 0.85), hiss('lowpass', 2400, 70, 1.1, 0.75)),
  break: () => (hiss('bandpass', 1500, 500, 0.12, 0.45), hiss('bandpass', 900, 300, 0.16, 0.3, 0.06)),
  coin: () => (tone('square', 1320, 1320, 0.06, 0.06), tone('square', 1760, 1760, 0.18, 0.06, 0.06)),
  come: () => (tone('triangle', 196, 196, 0.2, 0.2), tone('triangle', 294, 294, 0.4, 0.2, 0.14)),
  phase: () => (tone('sawtooth', 110, 104, 0.9, 0.2), tone('sawtooth', 165, 156, 0.9, 0.14), tone('sine', 60, 40, 0.9, 0.5)),
  bell: () => { for (const [k, v] of [[1, 0.3], [2.76, 0.12], [5.4, 0.05], [0.5, 0.2]]) tone('sine', 196 * k, 195 * k, 2.4 / Math.sqrt(k), v); },
  turn: () => (tone('triangle', 587, 587, 0.09, 0.1), tone('triangle', 880, 880, 0.16, 0.09, 0.08)),
  level: () => chord([523, 659, 784, 1046, 1318], 0.08, 0.5, 0.12),
  ink: () => (hiss('bandpass', 3200, 1400, 0.3, 0.2, 0, 3), hiss('bandpass', 1600, 3400, 0.24, 0.14, 0.24, 3)),
  page: () => hiss('bandpass', 1200, 3600, 0.24, 0.16, 0, 1.2),
} satisfies Record<string, () => unknown>;
export type Sfx = keyof typeof SFX;
export function sfx(name: Sfx | string) {
  if (!ctx || ctx.state !== 'running' || vol.sound <= 0) return;
  (SFX as Record<string, () => unknown>)[name]?.();
}
