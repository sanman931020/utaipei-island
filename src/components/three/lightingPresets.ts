import type { TimeOfDay } from '@/store/useIslandStore';

// Soft architectural-maquette / HEART Island daylight, golden-hour & warm-lit twilight presets
export const LIGHTING_PRESETS: Record<
  TimeOfDay,
  {
    bg: string;
    fog: string;
    water: string;
    ambient: number;
    ambientColor: string;
    sunPos: [number, number, number];
    sunIntensity: number;
    sunColor: string;
    hemiSky: string;
    hemiGround: string;
    lampIntensity: number;
  }
> = {
  morning: {
    bg: '#e2f0f3',
    fog: '#e2f0f3',
    water: '#72c4ce',
    ambient: 0.85,
    ambientColor: '#fff6ea',
    sunPos: [-32, 38, 28],
    sunIntensity: 1.2,
    sunColor: '#ffecd1',
    hemiSky: '#f0f9ff',
    hemiGround: '#b2c4a2',
    lampIntensity: 0.45,
  },
  day: {
    bg: '#daeef2',
    fog: '#daeef2',
    water: '#68b7c4',
    ambient: 0.88,
    ambientColor: '#fffdf8',
    sunPos: [30, 50, 32],
    sunIntensity: 1.32,
    sunColor: '#fffbf2',
    hemiSky: '#f4fbff',
    hemiGround: '#b5c7a4',
    lampIntensity: 0.35,
  },
  sunset: {
    bg: '#f0ccb3',
    fog: '#ecc5ab',
    water: '#538fa1',
    ambient: 0.62,
    ambientColor: '#ffd6b5',
    sunPos: [-44, 18, 22],
    sunIntensity: 1.38,
    sunColor: '#ffa16b',
    hemiSky: '#ffd2b3',
    hemiGround: '#72757e',
    lampIntensity: 2.4,
  },
  night: {
    bg: '#18293d',
    fog: '#18293d',
    water: '#1a435c',
    ambient: 0.42,
    ambientColor: '#8fb0d4',
    sunPos: [20, 38, -24],
    sunIntensity: 0.58,
    sunColor: '#b5d3f2',
    hemiSky: '#365678',
    hemiGround: '#1a2836',
    lampIntensity: 4.2,
  },
};


export type LightingPreset = (typeof LIGHTING_PRESETS)[TimeOfDay];
