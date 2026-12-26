/** Portraits. */
export type Mood = 'plain' | 'glad' | 'sad' | 'angry' | 'shock' | 'shut';
export function face(_id: string, _mood: Mood = 'plain'): HTMLCanvasElement { const c = document.createElement('canvas'); c.width = c.height = 96; c.className = 'px face'; const g = c.getContext('2d')!; g.fillStyle = '#6a5a7a'; g.fillRect(28, 20, 40, 48); g.fillRect(14, 68, 68, 28); return c; }
