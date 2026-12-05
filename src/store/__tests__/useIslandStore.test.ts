import { beforeEach, describe, expect, it } from 'vitest';
import { useIslandStore } from '@/store/useIslandStore';

describe('useIslandStore', () => {
  beforeEach(() => {
    useIslandStore.getState().resetProgress();
    useIslandStore.getState().setResearchConsent(false);
    useIslandStore.getState().clearResearchEvents();
  });

  it('collects unique stamps and updates progress', () => {
    const store = useIslandStore.getState();
    store.collectStamp('boai-gate');
    store.collectStamp('boai-gate');
    store.collectStamp('tianmu-shinhsin');
    expect(useIslandStore.getState().collectedStamps).toEqual([
      'boai-gate',
      'tianmu-shinhsin',
    ]);
  });

  it('keeps research mode off by default and only logs when consented', () => {
    const store = useIslandStore.getState();
    expect(store.researchConsent).toBe(false);
    store.selectLandmark('boai-admin');
    expect(useIslandStore.getState().researchEvents.length).toBe(0);

    store.setResearchConsent(true);
    store.selectLandmark('boai-library');
    expect(useIslandStore.getState().researchEvents.length).toBe(1);
    expect(useIslandStore.getState().researchEvents[0].detail).toBe('boai-library');
  });
});
