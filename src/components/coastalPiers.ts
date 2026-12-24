export const COASTAL_PIER_WIDTH = 2.3;

export const coastalPiers: { label: string; position: [number, number, number]; rotation: number; length: number; landingRise?: number }[] = [
  { label: '誠信', position: [-17.5, .22, 9.45], rotation: .45, length: 4.6 },
  { label: '求實', position: [-2, .22, 10.75], rotation: .2, length: 5.5, landingRise: .75 },
  { label: '博學', position: [13.9, .22, 11.5], rotation: .06, length: 5.1, landingRise: .65 },
  { label: '創新', position: [18.25, .22, 10.23], rotation: -.45 + Math.PI / 9, length: 4.8, landingRise: .65 },
];
