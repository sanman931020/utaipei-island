import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';

export function FreshmanIndexSidebar({
  kb,
  spatial,
}: {
  kb: KnowledgeBase;
  spatial: SpatialLayout;
}) {
  const showIndexSidebar = useIslandStore((s) => s.showIndexSidebar);
  const toggleIndexSidebar = useIslandStore((s) => s.toggleIndexSidebar);
  const stageMode = useIslandStore((s) => s.stageMode);
  const selectedLandmarkId = useIslandStore((s) => s.selectedLandmarkId);
  const selectedSubItemId = useIslandStore((s) => s.selectedSubItemId);
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const selectSubItem = useIslandStore((s) => s.selectSubItem);
  const activeCollabId = useIslandStore((s) => s.activeCollabId);
  const setActiveCollab = useIslandStore((s) => s.setActiveCollab);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const setActiveCampus = useIslandStore((s) => s.setActiveCampus);
  const flyTo = useIslandStore((s) => s.flyTo);
  const collectedStamps = useIslandStore((s) => s.collectedStamps);
  const collectStamp = useIslandStore((s) => s.collectStamp);
  const archetypeId = useIslandStore((s) => s.archetypeId);

  const [tab, setTab] = useState<'topics' | 'collabs'>('topics');
  const [query, setQuery] = useState('');

  const totalSubItems = useMemo(
    () => kb.topics.reduce((acc, t) => acc + t.subItems.length, 0),
    [kb.topics]
  );

  const filteredLandmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return spatial.landmarks.filter((lm) => {
      if (!q) return true;
      const topic = kb.topics.find((t) => t.landmarkId === lm.id);
      const hay = [
        lm.nameZh,
        lm.nameEn,
        lm.shortDesc,
        topic?.title ?? '',
        ...(topic?.tags ?? []),
        ...(topic?.subItems.map((s) => `${s.title} ${s.detail}`) ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [spatial.landmarks, kb.topics, query]);

  const filteredCollabs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return kb.collaborations;
    return kb.collaborations.filter((c) =>
      `${c.title} ${c.description}`.toLowerCase().includes(q)
    );
  }, [kb.collaborations, query]);

  if (!showIndexSidebar || stageMode) return null;

  const selectedLandmark = selectedLandmarkId
    ? spatial.landmarks.find((l) => l.id === selectedLandmarkId) ?? null
    : null;
  const primaryTopic = selectedLandmark
    ? kb.topics.find((t) => selectedLandmark.topicIds.includes(t.id)) ?? null
    : null;
  const activeSub =
    primaryTopic?.subItems.find((s) => s.id === selectedSubItemId) ??
    primaryTopic?.subItems[0] ??
    null;

  const matchedArchetype = kb.quiz.archetypes.find((a) => a.id === archetypeId);

  const handleSelectZone = (landmarkId: string) => {
    const lm = spatial.landmarks.find((l) => l.id === landmarkId);
    if (!lm) return;
    selectLandmark(lm.id);
    const [x, y, z] = lm.position;
    flyTo([x + 2.5, y + 9.5, z + 12.5], [x, y + 1.0, z]);
  };

  const handleSelectCollab = (collabId: string) => {
    const col = kb.collaborations.find((c) => c.id === collabId);
    if (!col) return;
    setActiveCollab(activeCollabId === collabId ? null : collabId);
    const a = spatial.landmarks.find((l) => l.id === col.fromLandmarkId);
    const b = spatial.landmarks.find((l) => l.id === col.toLandmarkId);
    if (a && b) {
      const mx = (a.position[0] + b.position[0]) / 2;
      const mz = (a.position[2] + b.position[2]) / 2;
      flyTo([mx + 3, 22, mz + 24], [mx + 1, 1.5, mz]);
    }
  };

  /* ============== MODE A: SELECTED ZONE DETAIL VIEW INSIDE THE RIGHT SIDEBAR ============== */
  if (selectedLandmark && primaryTopic) {
    const isCollected = collectedStamps.includes(selectedLandmark.id);
    return (
      <aside
        aria-label="主題區詳細資訊"
        className="fixed right-0 top-0 bottom-0 z-30 flex w-full max-w-[360px] flex-col border-l border-[#173F59]/10 bg-[#fbf8f3]/97 text-[#1e2d3b] shadow-2xl backdrop-blur-xl"
      >
        {/* Back to Index Bar */}
        <div className="flex items-center justify-between border-b border-[#173F59]/10 bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              selectLandmark(null);
              setActiveCampus('overview');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#526576] hover:text-[#003B8E]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回導覽清單</span>
          </button>
          <button
            type="button"
            onClick={toggleIndexSidebar}
            className="rounded-full p-1 text-[#64748b] hover:bg-[#173F59]/10"
            aria-label="收合側邊欄"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Detail Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="font-serif text-xl italic text-[#003B8E]">
                {selectedLandmark.mapIndex}
              </span>
              <span className="rounded-full bg-[#173F59]/8 px-2.5 py-0.5 text-[#173F59]">
                {selectedLandmark.campus === 'boai' ? '博愛校區群島' : '天母校區群島'}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-black text-[#172836]">
              {selectedLandmark.nameZh}
            </h2>
            <p className="text-[11px] text-[#64748b]">{selectedLandmark.nameEn}</p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
              {selectedLandmark.shortDesc}
            </p>
          </div>

          {/* Clickable Sub-Item Pills synced with 3D sub-item buttons */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#003B8E]">
              本區整合細項（點選小按鈕展開）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {primaryTopic.subItems.map((sub) => {
                const isActive = activeSub?.id === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => selectSubItem(sub.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all border ${
                      isActive
                        ? 'bg-[#003B8E] text-white border-[#003B8E] shadow-sm'
                        : 'bg-white text-[#172836] border-[#173F59]/15 hover:border-[#003B8E]'
                    }`}
                  >
                    {sub.title}
                  </button>
                );
              })}
            </div>

            {activeSub && (
              <div className="rounded-2xl border border-[#003B8E]/30 bg-[#f2f7fd] p-4 space-y-1.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#003B8E]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#003B8E]">
                    {activeSub.badge}
                  </span>
                  {activeSub.source && (
                    <span className="text-[10px] text-[#64748b]">來源：{activeSub.source}</span>
                  )}
                </div>
                <h4 className="text-sm font-black text-[#172836]">{activeSub.title}</h4>
                <p className="text-xs leading-relaxed text-[#334155]">{activeSub.detail}</p>
              </div>
            )}
          </div>

          {/* Stamp Action */}
          <button
            type="button"
            onClick={() => collectStamp(selectedLandmark.id, selectedLandmark.stampTitle)}
            disabled={isCollected}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold transition-all ${
              isCollected
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 cursor-default'
                : 'bg-[#172836] hover:bg-[#003B8E] text-white shadow-md'
            }`}
          >
            {isCollected ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>已收集印章：{selectedLandmark.stampTitle}</span>
              </>
            ) : (
              <>
                <Stamp className="h-4 w-4" />
                <span>領取地標印章：{selectedLandmark.stampTitle}</span>
              </>
            )}
          </button>

          {/* NPC Quote */}
          <div className="rounded-2xl border border-[#173F59]/10 bg-white p-3.5 shadow-sm">
            <div className="text-xs font-extrabold text-[#003B8E]">
              {selectedLandmark.npc.name}（{selectedLandmark.npc.role}）
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#334155]">
              「{selectedLandmark.npc.greeting}」
            </p>
          </div>

          {/* Official Office & Phone */}
          <div className="rounded-2xl border border-[#173F59]/10 bg-white p-4 space-y-1.5 text-[11px] text-[#475569]">
            <div className="font-bold text-[#172836]">官方窗口與聯絡資訊</div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#003B8E]" />
              <span>{primaryTopic.officeLocation}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#003B8E]" />
              <span>{primaryTopic.contacts.join(' ｜ ')}</span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[#64748b]">{primaryTopic.source.file}</span>
              <a
                href={primaryTopic.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#2e7ba8] hover:underline"
              >
                <span>官方網頁</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  /* ============== MODE B: HEART-STYLE THE FRESHMAN INDEX LIST ============== */
  return (
    <aside
      aria-label="新生導覽索引清單"
      className="fixed right-0 top-0 bottom-0 z-30 flex w-full max-w-[360px] flex-col border-l border-[#173F59]/10 bg-[#fbf8f3]/97 text-[#1e2d3b] shadow-2xl backdrop-blur-xl"
    >
      {/* Top Header */}
      <div className="flex items-start justify-between px-6 pt-5 pb-3">
        <div>
          <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#003B8E] uppercase">
            THE FRESHMAN INDEX
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[#172836]">
            把大學生活，連起來。
          </h2>
          <p className="mt-1 text-xs text-[#64748b]">
            {spatial.landmarks.length} 大整合主題區 ／ {totalSubItems} 個官方細項
            <br />
            選一項主題，走進你的北市大校園風景。
          </p>
        </div>
        <button
          type="button"
          onClick={toggleIndexSidebar}
          className="rounded-full p-1.5 text-[#64748b] hover:bg-[#173F59]/10"
          aria-label="收合索引清單"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Role Quiz Teaser Card */}
      <div className="px-6 pb-3">
        <button
          type="button"
          onClick={() => setActivePanel('quiz')}
          className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-[#003B8E]/30 bg-gradient-to-r from-[#f0f5fc] to-[#e8f0fa] px-4 py-3 text-left shadow-sm transition-all hover:border-[#003B8E] hover:shadow"
        >
          <div>
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#172836]">
              <Sparkles className="h-3.5 w-3.5 text-[#003B8E]" />
              <span>
                {matchedArchetype
                  ? `你的角色：${matchedArchetype.name}`
                  : '你是北市大的哪一種新生？'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#64748b]">
              {matchedArchetype
                ? '點此重新測驗或查看專屬推薦區域'
                : '4 個問題，看看北市大新生島怎麼接住你的大學生活。'}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#003B8E] transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-6 pb-3">
        <div className="flex items-center gap-2 rounded-xl border border-[#173F59]/12 bg-white px-3 py-2 shadow-inner">
          <Search className="h-4 w-4 text-[#94a3b8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋選課、圖書館、社團、關鍵字…"
            className="w-full bg-transparent text-xs text-[#172836] placeholder-[#94a3b8] focus:outline-none"
          />
        </div>
      </div>

      {/* Segmented Tabs: 導覽主題 vs 協作關係 */}
      <div className="grid grid-cols-2 gap-2 px-6 pb-3">
        <button
          type="button"
          onClick={() => setTab('topics')}
          className={`rounded-xl py-2 text-xs font-bold transition-all ${
            tab === 'topics'
              ? 'bg-[#172836] text-white shadow'
              : 'border border-[#173F59]/12 bg-white text-[#526576] hover:bg-[#173F59]/5'
          }`}
        >
          導覽主題 {spatial.landmarks.length}
        </button>
        <button
          type="button"
          onClick={() => setTab('collabs')}
          className={`rounded-xl py-2 text-xs font-bold transition-all ${
            tab === 'collabs'
              ? 'bg-[#172836] text-white shadow'
              : 'border border-[#173F59]/12 bg-white text-[#526576] hover:bg-[#173F59]/5'
          }`}
        >
          協作關係 {kb.collaborations.length}
        </button>
      </div>

      {/* Scrollable Index List */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {tab === 'topics' ? (
          <div className="divide-y divide-[#173F59]/8">
            {filteredLandmarks.map((lm) => {
              const topic = kb.topics.find((t) => t.landmarkId === lm.id);
              const isStamped = collectedStamps.includes(lm.id);
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => handleSelectZone(lm.id)}
                  className="group flex w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:bg-[#173F59]/4 -mx-2 px-2 rounded-xl"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-serif text-lg font-bold italic text-[#003B8E] shrink-0">
                      {lm.mapIndex}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#172836] group-hover:text-[#003B8E]">
                        {lm.nameZh}
                      </div>
                      <div className="truncate text-[11px] text-[#64748b]">
                        {lm.campus === 'boai' ? '博愛區' : '天母區'} · {topic?.category}
                        {isStamped ? ' · ✓ 已集章' : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-xs font-semibold text-[#94a3b8] shrink-0">
                    <span>{topic?.subItems.length ?? 0}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            {filteredCollabs.map((col) => {
              const isActive = activeCollabId === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleSelectCollab(col.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                    isActive
                      ? 'border-[#003B8E] bg-[#f2f7fd] shadow'
                      : 'border-[#173F59]/10 bg-white hover:border-[#003B8E]/40'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: col.color }}
                    />
                    <span className="text-xs font-extrabold text-[#172836]">{col.title}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#64748b]">
                    {col.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
