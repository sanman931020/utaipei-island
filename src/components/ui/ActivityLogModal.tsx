import { ScrollText, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';

export function ActivityLogModal() {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const activityLog = useIslandStore((s) => s.activityLog);

  if (activePanel !== 'log') return null;

  return (
    <aside
      aria-label="島嶼探索日誌"
      className="fixed left-3 top-24 bottom-12 z-40 flex w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[#173F59]/15 bg-[#fbf8f3]/95 text-[#172836] shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-[#173F59]/10 bg-white px-5 py-3.5">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-[#003B8E]" />
          <h2 className="text-sm font-black">新生島即時日誌</h2>
        </div>
        <button
          type="button"
          onClick={() => setActivePanel('none')}
          className="rounded-full p-1 text-[#64748b] hover:bg-[#173F59]/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {activityLog.map((entry) => (
          <div
            key={entry.id}
            className="rounded-xl border border-[#173F59]/8 bg-white px-3 py-2.5 text-xs shadow-sm"
          >
            <div className="font-mono text-[10px] font-bold text-[#003B8E]">{entry.time}</div>
            <div className="mt-0.5 leading-relaxed text-[#334155]">{entry.text}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}
