import { useMemo, useState } from 'react';
import { MapPin, Navigation, Search, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';

export function SearchModal({
  kb,
  spatial,
}: {
  kb: KnowledgeBase;
  spatial: SpatialLayout;
}) {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const setActiveCampus = useIslandStore((s) => s.setActiveCampus);
  const flyTo = useIslandStore((s) => s.flyTo);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return kb.topics;
    return kb.topics.filter((t) =>
      [t.title, t.category, t.summary, ...t.tags, ...t.keyFacts]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [kb.topics, query]);

  if (activePanel !== 'search') return null;

  const handleFly = (landmarkId: string) => {
    const lm = spatial.landmarks.find((l) => l.id === landmarkId);
    if (!lm) return;
    setActivePanel('none');
    setActiveCampus(lm.campus);
    selectLandmark(lm.id);
    const [x, y, z] = lm.position;
    flyTo([x + 6, y + 11, z + 15], [x, y + 1.5, z]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0f2738]/95 text-[#F8F9F7] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 bg-[#173F59] px-5 py-3.5">
          <Search className="h-5 w-5 text-[#D6B478]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋 115 學年度新生資訊（如：選課、學貸、圖書館、社團、學保...）"
            className="flex-1 bg-transparent text-sm text-white placeholder-[#B4C2CA] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#B4C2CA]">
              沒有符合「{query}」的官方主題，請嘗試其他關鍵字。
            </p>
          ) : (
            results.map((t) => (
              <div
                key={t.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-[#4F8BAA]/30 px-2 py-0.5 text-[#93c5fd] font-semibold">
                      {t.category}
                    </span>
                    <span className="text-[#B4C2CA]">{t.source.file}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{t.title}</h3>
                  <p className="text-xs text-[#E7ECEC]/80 line-clamp-2">{t.summary}</p>
                  <div className="flex items-center gap-1 text-[11px] text-[#B4C2CA]">
                    <MapPin className="h-3 w-3 text-[#D6B478]" />
                    <span>{t.officeLocation}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleFly(t.landmarkId)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D6B478] hover:bg-[#e4c690] px-3.5 py-2 text-xs font-bold text-[#173F59]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>前往地標</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
