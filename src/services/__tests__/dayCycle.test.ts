import { describe, expect, it } from 'vitest';
import { DAY_CYCLE_INTERVAL_MS, LIGHTING_TRANSITION_SECONDS, nextTimeOfDay, transitionProgress } from '../dayCycle';
import { useIslandStore } from '@/store/useIslandStore';

describe('automatic campus day cycle', () => {
  it('loops through all four periods in order', () => {
    expect(nextTimeOfDay('morning')).toBe('day');
    expect(nextTimeOfDay('day')).toBe('sunset');
    expect(nextTimeOfDay('sunset')).toBe('night');
    expect(nextTimeOfDay('night')).toBe('morning');
    expect(DAY_CYCLE_INTERVAL_MS).toBeGreaterThan(LIGHTING_TRANSITION_SECONDS * 1000);
    expect(DAY_CYCLE_INTERVAL_MS).toBeGreaterThanOrEqual(20_000);
    expect(DAY_CYCLE_INTERVAL_MS).toBeLessThanOrEqual(25_000);
  });
  it('uses bounded easing with a gradual midpoint', () => {
    expect(transitionProgress(-1)).toBe(0);
    expect(transitionProgress(0)).toBe(0);
    expect(transitionProgress(LIGHTING_TRANSITION_SECONDS / 2)).toBe(.5);
    expect(transitionProgress(LIGHTING_TRANSITION_SECONDS + 1)).toBe(1);
  });
  it('restarts the dwell even when manually selecting the same period', () => {
    const original = useIslandStore.getState();
    const revision = original.timeRevision;
    original.setTimeOfDay(original.timeOfDay);
    expect(useIslandStore.getState().timeRevision).toBe(revision + 1);
    expect(useIslandStore.getState().autoTimeOfDay).toBe(true);
    useIslandStore.setState({ timeRevision: revision, activityLog: original.activityLog });
  });
});
