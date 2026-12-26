/** The light and weather a battle or a scene is played in. */
import type { Weather } from '../gfx/air';
import { DAY, type Mood } from '../gfx/stage';

export interface Light {
  mood: Mood;
  low: number;
  high: number;
  night?: boolean;
  weather?: Weather;
  amount?: number;
}
const m = (o: Partial<Mood>): Mood => ({ ...DAY, vignette: 0.34, fogNear: 16, fogFar: 70, ...o });
export const LIGHTS: Record<string, Light> = {
  dawn: { mood: m({ sunFrom: [0.7, 0.55, 0.45], sun: 0xffd09a, sunPower: 3.2, sky: 0xa8b8f0, ground: 0x8a7060, ambient: 1.0, shadows: 0xdcdcff, lights: 0xfff0d8, cloud: 0.35, back: 0xd8b8a8, fog: 0xd8c0b4 }), low: 0xf0c4a0, high: 0x7890c0, weather: 'motes' },
  day: { mood: m({ sunFrom: [-0.55, 0.85, 0.4] }), low: 0xc8dce0, high: 0x6a9ad0, weather: 'motes' },
  wheat: { mood: m({ sunFrom: [-0.6, 0.6, 0.5], sun: 0xffd890, sunPower: 3.4, sky: 0xb0c4e8, ground: 0x9a7a48 }), low: 0xf0d8a8, high: 0x7aa0cc, weather: 'motes' },
  marsh: { mood: m({ sunFrom: [-0.4, 0.8, 0.5], sun: 0xe0e4d0, sunPower: 1.9, sky: 0xa8c0b8, ground: 0x606850, ambient: 1.25, saturation: 0.86, fog: 0xa8b8ac, fogNear: 4, fogFar: 40, back: 0xa8b8ac, cloud: 0.7 }), low: 0xb4c0b0, high: 0x8a9c98, weather: 'spores', amount: 0.5 },
  dusk: { mood: m({ sunFrom: [-0.8, 0.42, 0.3], sun: 0xff9a60, sunPower: 2.8, sky: 0x8a88c8, ground: 0x6a5060, ambient: 0.95, shadows: 0xd4ccff, lights: 0xffe8d0, back: 0xb87a80, fog: 0xb08088, exposure: 1.05 }), low: 0xf09868, high: 0x4a4a88, weather: 'motes' },
  night: { mood: m({ sunFrom: [0.5, 0.8, 0.35], sun: 0x90a8e8, sunPower: 1.15, sky: 0x5068b0, ground: 0x303850, ambient: 0.85, fog: 0x18203c, back: 0x141a34, exposure: 1.12, saturation: 0.95, shadows: 0xc8d4ff, lights: 0xfff0e0, bloom: 0.75, cloud: 0.3, vignette: 0.45 }), low: 0x283458, high: 0x0c1028, night: true, weather: 'fireflies', amount: 0.4 },
  siege: { mood: m({ sunFrom: [0.5, 0.75, 0.4], sun: 0xa0a0e0, sunPower: 1.1, sky: 0x6060a0, ground: 0x503838, ambient: 0.9, fog: 0x281c30, back: 0x20182c, exposure: 1.15, shadows: 0xd0ccff, lights: 0xffe8d0, bloom: 0.85, vignette: 0.45 }), low: 0x6a3038, high: 0x14122c, night: true, weather: 'embers', amount: 0.8 },
  cellar: { mood: m({ sunFrom: [0.3, 0.9, 0.4], sun: 0xa0b8d8, sunPower: 0.8, sky: 0x506078, ground: 0x302c34, ambient: 0.8, fog: 0x0c1018, back: 0x0a0c14, exposure: 1.2, cloud: 0, bloom: 0.8, vignette: 0.5, wind: 0 }), low: 0x0c1018, high: 0x06080e, night: true, weather: 'spores', amount: 0.4 },
  hall: { mood: m({ sunFrom: [-0.5, 0.8, 0.45], sun: 0xffe0b0, sunPower: 1.8, sky: 0x8088a8, ground: 0x584840, ambient: 0.95, fog: 0x201c28, back: 0x18151f, cloud: 0, bloom: 0.7, vignette: 0.45, wind: 0 }), low: 0x201c28, high: 0x100e18, night: true, weather: 'motes' },
  forest: { mood: m({ sunFrom: [-0.45, 0.85, 0.4], sun: 0xf0e8b0, sunPower: 2.6, sky: 0x90c0a0, ground: 0x5a6a40, ambient: 0.95, fog: 0x88a890, back: 0x80a088, fogNear: 10, fogFar: 50, cloud: 0.8 }), low: 0xa8c4a0, high: 0x5a8a80, weather: 'leaves', amount: 0.35 },
  rain: { mood: m({ sunFrom: [-0.4, 0.85, 0.4], sun: 0xc0ccdc, sunPower: 1.5, sky: 0x90a4bc, ground: 0x586068, ambient: 1.2, saturation: 0.82, fog: 0x8a98a8, back: 0x8492a4, fogNear: 6, fogFar: 46, cloud: 0.5 }), low: 0x94a2b0, high: 0x5c6a7c, weather: 'rain', amount: 0.7 },
  snow: { mood: m({ sunFrom: [-0.6, 0.6, 0.45], sun: 0xe8f0ff, sunPower: 2.1, sky: 0xb8ccf0, ground: 0x8894a8, ambient: 1.15, saturation: 0.88, shadows: 0xd0dcff, fog: 0xc4d0e0, back: 0xb8c8dc, fogNear: 8, fogFar: 52, cloud: 0.4 }), low: 0xd0dcec, high: 0x8098bc, weather: 'snow', amount: 1 },
  wetnight: { mood: m({ sunFrom: [0.5, 0.8, 0.35], sun: 0x90a8e8, sunPower: 1.15, sky: 0x5068b0, ground: 0x303850, ambient: 1.0, fog: 0x18203c, back: 0x141a34, exposure: 1.12, saturation: 0.8, shadows: 0xc8d4ff, lights: 0xfff0e0, bloom: 0.75, cloud: 0.3, vignette: 0.45 }), low: 0x283458, high: 0x0c1028, night: true, weather: 'rain', amount: 0.8 },
  smoke: { mood: m({ sunFrom: [0.6, 0.55, 0.45], sun: 0xffa868, sunPower: 2.2, sky: 0x9890a0, ground: 0x705048, ambient: 0.95, saturation: 0.86, fog: 0xa08478, back: 0x987c70, fogNear: 8, fogFar: 46, cloud: 0.6 }), low: 0xd08a60, high: 0x5c586c, weather: 'embers', amount: 0.6 },
  autumn: { mood: m({ sunFrom: [0.6, 0.65, 0.45], sun: 0xffc880, sunPower: 3, sky: 0xa0b0d8, ground: 0x8a6848 }), low: 0xf0ccA0, high: 0x7a8cc0, weather: 'leaves', amount: 0.6 },
};
