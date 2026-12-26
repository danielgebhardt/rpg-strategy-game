/** Light and air: what time it is and what the weather does. */
import { DAY, type Mood } from '../gfx/stage.ts';
const m = (o: Partial<Mood>): Mood => ({ ...DAY, ...o });
export const MOODS: Record<string, Mood> = {
  day: DAY,
  morning: m({ sun: [-0.7, 0.62, 0.36], sunTint: '#fff4dc', shadeTint: '#cfdcff', gain: '#fffaf0', lift: '#05040a', clouds: 0.8 }),
  gold: m({ sun: [-0.78, 0.55, 0.3], sunTint: '#ffeec2', shadeTint: '#d3d0f4', gain: '#fff6e4', clouds: 0.7 }),
  smoke: m({ sun: [-0.62, 0.7, 0.35], sunTint: '#fbe3c6', shadeTint: '#c5c4dc', gain: '#fbf0e6', lift: '#0c0808', clouds: 1.2, sat: 0.94 }),
  dusk: m({ sun: [0.8, 0.5, 0.33], sunTint: '#ffcf9e', shadeTint: '#a9a6dc', gain: '#fff0e8', lift: '#0c0614', clouds: 0.8, sat: 1.05, water: { deep: '#2b3f86', mid: '#4a5fa6', shallow: '#9a86b4', foam: '#ffe9d6', glint: '#ffc79a' } }),
  night: m({ sun: [0.45, 0.8, 0.4], sunTint: '#8fa6e8', shadeTint: '#5a68b0', gain: '#dfe8ff', lift: '#04050f', clouds: 0.5, sat: 0.92, bloom: 0.9, vignette: 0.3, water: { deep: '#14285e', mid: '#1f3f80', shallow: '#3e6ba0', foam: '#bcd0f2', glint: '#9fc0f5' } }),
  snow: m({ sun: [-0.6, 0.72, 0.35], sunTint: '#fdfbff', shadeTint: '#c9d3f6', clouds: 0.8, sat: 0.96, gain: '#f4f6fc' }),
  hall: m({ sun: [-0.5, 0.86, 0.32], sunTint: '#e8dcd6', shadeTint: '#a99fc4', clouds: 0, bloom: 0.8, vignette: 0.28, wind: 0.5, gain: '#fff6ec' }),
  cave: m({ sun: [-0.4, 0.9, 0.25], sunTint: '#b9bfe2', shadeTint: '#7c80b8', clouds: 0, bloom: 0.9, vignette: 0.34, wind: 0.6, water: { deep: '#123a56', mid: '#1b5a72', shallow: '#3f8f96', foam: '#cfeee6', glint: '#a0f0e0' } }),
};
