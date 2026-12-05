import { HeartHandshake, MapPin, Phone, ShieldAlert, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase } from '@/types/campus';

export function EmergencyModal({ kb }: { kb: KnowledgeBase }) {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);

  if (activePanel !== 'emergency') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-rose-400/35 bg-[#122636] text-[#F8F9F7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-rose-900/50 px-6 py-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-rose-300" />
            <div>
              <h2 className="text-lg font-bold">24 小時校安與心理支持專線</h2>
              <p className="text-xs text-rose-200">
                本區資訊完全開放，不受任何登入、任務或集章進度限制
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
            aria-label="關閉校安視窗"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {kb.emergencyResources.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">{res.title}</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-0.5 text-xs font-bold text-rose-200">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{res.phone}</span>
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#E7ECEC]/90">{res.description}</p>
              <div className="flex items-center justify-between pt-1 text-[11px] text-[#B4C2CA]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#D6B478]" />
                  <span>{res.location}</span>
                </span>
                <span>來源：{res.source}</span>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-100">
            <div className="flex items-center gap-1.5 font-bold text-sky-200 mb-1">
              <HeartHandshake className="h-4 w-4" />
              <span>心理支持與無菸健康提醒</span>
            </div>
            AI 導覽系統僅提供資訊指引，絕不取代專業心理諮商。若有情緒困擾或需要陪伴，請放心聯繫學生輔導中心（全程保密）。
          </div>
        </div>
      </div>
    </div>
  );
}
