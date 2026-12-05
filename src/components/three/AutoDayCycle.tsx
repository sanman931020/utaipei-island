import { useEffect } from 'react';
import { useIslandStore } from '@/store/useIslandStore';
import { DAY_CYCLE_INTERVAL_MS, nextTimeOfDay } from '@/services/dayCycle';

export function AutoDayCycle() {
  const auto = useIslandStore(s => s.autoTimeOfDay);
  const paused = useIslandStore(s => s.isPaused);
  const revision = useIslandStore(s => s.timeRevision);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      if (!auto || paused || document.hidden) return;
      timer = setTimeout(() => {
        const state = useIslandStore.getState();
        state.setTimeOfDay(nextTimeOfDay(state.timeOfDay));
      }, DAY_CYCLE_INTERVAL_MS);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', schedule); };
  }, [auto, paused, revision]);
  return null;
}
