import type { TimeOfDay } from '@/store/useIslandStore';

export const DAY_CYCLE_INTERVAL_MS = 25_000;
export const LIGHTING_TRANSITION_SECONDS = 10;
export const TIME_SEQUENCE: readonly TimeOfDay[] = ['morning', 'day', 'sunset', 'night'];

export function nextTimeOfDay(current: TimeOfDay): TimeOfDay {
  return TIME_SEQUENCE[(TIME_SEQUENCE.indexOf(current) + 1) % TIME_SEQUENCE.length];
}

export function transitionProgress(elapsed: number): number {
  const t = Math.max(0, Math.min(1, elapsed / LIGHTING_TRANSITION_SECONDS));
  return t * t * (3 - 2 * t);
}
