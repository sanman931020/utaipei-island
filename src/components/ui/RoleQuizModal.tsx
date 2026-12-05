import { useState } from 'react';
import { Navigation, RotateCcw, Sparkles, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';

export function RoleQuizModal({
  kb,
  spatial,
}: {
  kb: KnowledgeBase;
  spatial: SpatialLayout;
}) {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const archetypeId = useIslandStore((s) => s.archetypeId);
  const setArchetype = useIslandStore((s) => s.setArchetype);
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const flyTo = useIslandStore((s) => s.flyTo);

  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});

  if (activePanel !== 'quiz') return null;

  const questions = kb.quiz.questions;
  const result = kb.quiz.archetypes.find((a) => a.id === archetypeId);

  const handleAnswer = (arch: string) => {
    const nextScores = { ...scores, [arch]: (scores[arch] ?? 0) + 1 };
    setScores(nextScores);
    if (step + 1 < questions.length) {
      setStep(step + 1);
    } else {
      const winner = Object.entries(nextScores).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'explorer';
      setArchetype(winner);
    }
  };

  const handleRestart = () => {
    setArchetype(null);
    setStep(0);
    setScores({});
  };

  const handleJump = (landmarkId: string) => {
    const lm = spatial.landmarks.find((l) => l.id === landmarkId);
    if (!lm) return;
    setActivePanel('none');
    selectLandmark(lm.id);
    const [x, y, z] = lm.position;
    flyTo([x + 2.5, y + 9.5, z + 12.5], [x, y + 1.0, z]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#173F59]/15 bg-[#fbf8f3] text-[#172836] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#173F59]/10 bg-white px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#003B8E]" />
            <h2 className="text-base font-black">你是北市大的哪一種新生？</h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            aria-label="關閉角色測驗"
            className="rounded-full p-1.5 text-[#64748b] hover:bg-[#173F59]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {result ? (
            <div className="space-y-4">
              <div
                className="inline-block rounded-full px-3 py-1 text-xs font-extrabold text-white"
                style={{ backgroundColor: result.badgeColor }}
              >
                你的專屬新生角色
              </div>
              <h3 className="text-2xl font-black text-[#172836]">{result.name}</h3>
              <p className="text-sm font-bold text-[#003B8E]">{result.tagline}</p>
              <p className="text-xs leading-relaxed text-[#475569]">{result.description}</p>

              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-[#64748b]">推薦優先探索的主題島：</div>
                <div className="flex flex-wrap gap-2">
                  {result.recommendedLandmarkIds.map((lid) => {
                    const lm = spatial.landmarks.find((l) => l.id === lid);
                    if (!lm) return null;
                    return (
                      <button
                        key={lid}
                        type="button"
                        onClick={() => handleJump(lid)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#172836] hover:bg-[#003B8E] px-3.5 py-2 text-xs font-bold text-white transition-colors"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>
                          {lm.mapIndex} {lm.nameZh}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-[#64748b] hover:text-[#172836]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>重新測驗一次</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-xs font-bold text-[#003B8E]">
                問題 {step + 1} / {questions.length}
              </div>
              <h3 className="text-lg font-extrabold leading-snug text-[#172836]">
                {questions[step].question}
              </h3>
              <div className="space-y-2.5">
                {questions[step].options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswer(opt.archetype)}
                    className="w-full rounded-2xl border border-[#173F59]/12 bg-white px-4 py-3 text-left text-xs font-semibold text-[#172836] shadow-sm transition-all hover:border-[#003B8E] hover:bg-[#f0f5fc]"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
