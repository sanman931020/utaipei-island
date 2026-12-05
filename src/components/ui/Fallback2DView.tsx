import { CheckCircle2, MapPin } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { SpatialLayout } from '@/types/campus';

export function Fallback2DView({ spatial }: { spatial: SpatialLayout }) {
  const activeCampus = useIslandStore((s) => s.activeCampus);
  const setActiveCampus = useIslandStore((s) => s.setActiveCampus);
  const selectedLandmarkId = useIslandStore((s) => s.selectedLandmarkId);
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const collectedStamps = useIslandStore((s) => s.collectedStamps);

  const currentCampus = activeCampus === 'tianmu' ? 'tianmu' : 'boai';
  const island = spatial.islands.find((i) => i.id === currentCampus)!;
  const landmarks = spatial.landmarks.filter((l) => l.campus === currentCampus);

  // Normalize world coordinates to % within the 2D campus canvas
  const [cx, , cz] = island.center;
  const [w, d] = island.size;

  return (
    <div className="flex h-full w-full flex-col bg-gradient-to-b from-[#173F59] to-[#0f2738] pt-20 pb-6 px-4 sm:px-8 overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">
              2D 輕量校園導覽圖 — {island.nameZh}（{island.nameEn}）
            </h2>
            <p className="text-xs text-[#B4C2CA]">{island.subtitle} · 點擊地標圖釘即可查看官方資訊與集章</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveCampus('boai')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                currentCampus === 'boai'
                  ? 'bg-[#D6B478] text-[#173F59]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              博愛群島 ({spatial.landmarks.filter((l) => l.campus === 'boai').length})
            </button>
            <button
              type="button"
              onClick={() => setActiveCampus('tianmu')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                currentCampus === 'tianmu'
                  ? 'bg-[#D6B478] text-[#173F59]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              天母群島 ({spatial.landmarks.filter((l) => l.campus === 'tianmu').length})
            </button>
          </div>
        </div>

        {/* Interactive 2D Spatial Map */}
        <div
          className="relative w-full aspect-[16/10] rounded-3xl border border-white/20 shadow-2xl overflow-hidden"
          style={{ backgroundColor: island.palette.ground }}
        >
          {/* Decorative center track */}
          {currentCampus === 'boai' && (
            <div className="absolute left-[38%] top-[36%] h-[22%] w-[26%] rounded-full border-4 border-[#b85042] bg-[#5e9b64]/90 shadow-inner" />
          )}

          {landmarks.map((lm) => {
            const leftPct = ((lm.position[0] - (cx - w / 2)) / w) * 100;
            const topPct = ((lm.position[2] - (cz - d / 2)) / d) * 100;
            const isSelected = selectedLandmarkId === lm.id;
            const isCollected = collectedStamps.includes(lm.id);

            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => selectLandmark(lm.id)}
                style={{
                  left: `${Math.min(92, Math.max(8, leftPct))}%`,
                  top: `${Math.min(90, Math.max(10, topPct))}%`,
                }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-lg transition-all border ${
                  isSelected
                    ? 'z-20 bg-[#D6B478] text-[#173F59] border-white scale-110'
                    : isCollected
                      ? 'z-10 bg-[#173F59] text-white border-emerald-400 hover:scale-105'
                      : 'z-10 bg-[#173F59]/90 text-white border-white/30 hover:bg-[#4F8BAA] hover:scale-105'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 text-[#D6B478]" />
                <span>
                  {lm.mapIndex}. {lm.nameZh}
                </span>
                {isCollected && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
