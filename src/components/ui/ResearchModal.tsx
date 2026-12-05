import { Download, FlaskConical, Trash2, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';

export function ResearchModal() {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const researchConsent = useIslandStore((s) => s.researchConsent);
  const setResearchConsent = useIslandStore((s) => s.setResearchConsent);
  const researchEvents = useIslandStore((s) => s.researchEvents);
  const clearResearchEvents = useIslandStore((s) => s.clearResearchEvents);

  if (activePanel !== 'research') return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(researchEvents, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `utaipei-island-events-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[84vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0f2738]/95 text-[#F8F9F7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#173F59] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-[#D6B478]" />
            <div>
              <h2 className="text-base font-bold">系統成效評估模式（選擇性）</h2>
              <p className="text-[11px] text-[#B4C2CA]">
                預設關閉；僅紀錄匿名互動事件，不蒐集姓名、學號或個資
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-xs">
          <label className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 p-4 cursor-pointer">
            <div>
              <div className="font-bold text-white">啟用匿名互動事件紀錄</div>
              <div className="text-[#B4C2CA]">
                目前狀態：{researchConsent ? '已同意啟用（僅存於本機）' : '已關閉（預設）'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={researchConsent}
              onChange={(e) => setResearchConsent(e.target.checked)}
              className="h-5 w-5 accent-[#D6B478]"
            />
          </label>

          <div className="flex items-center justify-between">
            <span className="text-[#B4C2CA]">已紀錄事件數：{researchEvents.length}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExport}
                disabled={researchEvents.length === 0}
                className="inline-flex items-center gap-1 rounded-xl bg-[#4F8BAA] disabled:opacity-40 px-3 py-1.5 font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>匯出 JSON</span>
              </button>
              <button
                type="button"
                onClick={clearResearchEvents}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-1.5 text-[#E7ECEC] hover:bg-white/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>清除</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
