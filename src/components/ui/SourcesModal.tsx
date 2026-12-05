import { BookOpen, ExternalLink, Info, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase } from '@/types/campus';

export function SourcesModal({ kb }: { kb: KnowledgeBase }) {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);

  if (activePanel !== 'sources') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0f2738]/95 text-[#F8F9F7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#173F59] px-6 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-[#D6B478]" />
            <div>
              <h2 className="text-lg font-bold">官方資料來源與跨校區交通說明</h2>
              <p className="text-xs text-[#B4C2CA]">
                所有內容皆引自臺北市立大學 115 學年度公開官方文件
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

        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs leading-relaxed">
          {/* Virtual Bridge Disclaimer */}
          <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-amber-100">
            <div className="flex items-center gap-1.5 font-bold text-amber-300 mb-1">
              <Info className="h-4 w-4" />
              <span>虛擬世界與真實交通區分聲明</span>
            </div>
            {kb.institution.interCampusDisclaimer}
          </div>

          {/* Campuses */}
          <div className="grid gap-3 sm:grid-cols-2">
            {kb.institution.campuses.map((c) => (
              <div key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-1">
                <div className="text-sm font-bold text-[#D6B478]">
                  {c.nameZh} ({c.nameEn})
                </div>
                <div className="text-[#E7ECEC]">{c.address}</div>
                <div className="text-[#B4C2CA]">總機：{c.mainPhone}</div>
                <div className="text-[#B4C2CA]">24H 校安：{c.safetyPhone24h}</div>
                <div className="text-[#B4C2CA] pt-1">{c.transitNote}</div>
              </div>
            ))}
          </div>

          {/* Official Links */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
            <h3 className="text-sm font-bold text-white">官方參考頁面</h3>
            <ul className="space-y-1.5 text-[#7dd3fc]">
              <li>
                <a
                  href="https://service.utaipei.edu.tw/p/412-1034-8300.php?Lang=zh-tw"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>115 學年度新生始業輔導課程簡報專區（學務處）</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.utaipei.edu.tw/p/412-1000-42.php?Lang=zh-tw"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>臺北市立大學雙校區平面圖與立體配置圖</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.utaipei.edu.tw/p/412-1000-36.php?Lang=zh-tw"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>臺北市立大學交通位置資訊</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://sec.utaipei.edu.tw/p/404-1009-33313.php?Lang=zh-tw"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>臺北市立大學校徽與校旗品牌素材（秘書室）</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
