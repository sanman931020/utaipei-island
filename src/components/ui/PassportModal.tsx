import { Award, CheckCircle2, RotateCcw, Stamp, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';

export function PassportModal({
  kb,
  spatial,
}: {
  kb: KnowledgeBase;
  spatial: SpatialLayout;
}) {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const collectedStamps = useIslandStore((s) => s.collectedStamps);
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const setActiveCampus = useIslandStore((s) => s.setActiveCampus);
  const flyTo = useIslandStore((s) => s.flyTo);
  const resetProgress = useIslandStore((s) => s.resetProgress);

  if (activePanel !== 'passport') return null;

  const total = spatial.landmarks.length;
  const pct = Math.round((collectedStamps.length / total) * 100);

  const handleGoLandmark = (id: string) => {
    const lm = spatial.landmarks.find((l) => l.id === id);
    if (!lm) return;
    setActivePanel('none');
    setActiveCampus(lm.campus);
    selectLandmark(lm.id);
    const [x, y, z] = lm.position;
    flyTo([x + 6, y + 11, z + 15], [x, y + 1.5, z]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0f2738]/95 text-[#F8F9F7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#173F59] px-6 py-4">
          <div className="flex items-center gap-3">
            <Award className="h-6 w-6 text-[#D6B478]" />
            <div>
              <h2 className="text-lg font-bold">北市大新生島集章護照</h2>
              <p className="text-xs text-[#B4C2CA]">
                已收集 {collectedStamps.length} / {total} 枚地標印章（{pct}%）
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetProgress}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-2.5 py-1.5 text-xs text-[#B4C2CA] hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>重設進度</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-[#173F59]/50 px-6 py-3">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4F8BAA] via-[#77A78B] to-[#D6B478] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Quests */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#D6B478]">
              新生探索任務
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {kb.quests.map((q) => {
                const doneCount = q.targetLandmarkIds.filter((id) =>
                  collectedStamps.includes(id)
                ).length;
                const isDone = doneCount === q.targetLandmarkIds.length;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 ${
                      isDone
                        ? 'border-emerald-400/40 bg-emerald-500/10'
                        : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{q.title}</span>
                      <span className="text-xs font-semibold text-[#D6B478]">
                        {doneCount}/{q.targetLandmarkIds.length}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#B4C2CA]">{q.description}</p>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>獎勵：{q.rewardStamp}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* All Landmark Stamps */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#B4C2CA]">
              雙校區地標印章（點擊可飛往該地標）
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {spatial.landmarks.map((lm) => {
                const collected = collectedStamps.includes(lm.id);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => handleGoLandmark(lm.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                      collected
                        ? 'border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25'
                        : 'border-white/10 bg-white/5 hover:bg-white/15'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        collected
                          ? 'bg-emerald-400/20 text-emerald-300'
                          : 'bg-white/10 text-[#B4C2CA]'
                      }`}
                    >
                      {collected ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Stamp className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">{lm.nameZh}</div>
                      <div className="truncate text-[11px] text-[#B4C2CA]">{lm.stampTitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
