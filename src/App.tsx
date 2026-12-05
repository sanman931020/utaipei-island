import { useEffect, useState } from 'react';
import { loadKnowledgeBase, loadSpatialLayout } from '@/services/dataLoader';
import { useIslandStore } from '@/store/useIslandStore';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';
import { IslandWorldCanvas } from '@/components/three/IslandWorldCanvas';
import { TopHud, BottomHintBar } from '@/components/ui/TopHud';
import { FreshmanIndexSidebar } from '@/components/ui/FreshmanIndexSidebar';
import { AiGuidePanel } from '@/components/ui/AiGuidePanel';
import { PassportModal } from '@/components/ui/PassportModal';
import { EmergencyModal } from '@/components/ui/EmergencyModal';
import { SearchModal } from '@/components/ui/SearchModal';
import { SourcesModal } from '@/components/ui/SourcesModal';
import { ResearchModal } from '@/components/ui/ResearchModal';
import { RoleQuizModal } from '@/components/ui/RoleQuizModal';
import { ActivityLogModal } from '@/components/ui/ActivityLogModal';
import { Fallback2DView } from '@/components/ui/Fallback2DView';

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function App() {
  const [kb, setKb] = useState<KnowledgeBase | null>(null);
  const [spatial, setSpatial] = useState<SpatialLayout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const viewMode = useIslandStore((s) => s.viewMode);
  const setViewMode = useIslandStore((s) => s.setViewMode);

  useEffect(() => {
    if (!checkWebGLSupport()) {
      setViewMode('2d');
    }

    Promise.all([loadKnowledgeBase(), loadSpatialLayout()])
      .then(([kbData, spatialData]) => {
        setKb(kbData);
        setSpatial(spatialData);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : '無法載入校園資料');
      });
  }, [setViewMode]);

  if (error) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0f2738] p-6 text-center text-white">
        <h1 className="text-xl font-bold text-rose-300">資料載入失敗</h1>
        <p className="mt-2 text-sm text-[#B4C2CA]">{error}</p>
      </div>
    );
  }

  if (!kb || !spatial) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#daeef2] text-[#172836]">
        <img
          src={`${import.meta.env.BASE_URL}branding/utaipei_shield_only.png`}
          alt="臺北市立大學"
          className="h-16 w-16 animate-pulse rounded-2xl bg-white p-1.5 shadow-md object-contain"
        />
        <p className="mt-4 text-sm font-bold tracking-wider text-[#172836]">
          正在航向 UTAIPEI ISLAND｜北市大新生島...
        </p>
      </div>
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#daeef2]">
      <TopHud totalLandmarks={spatial.landmarks.length} />

      {viewMode === '3d' ? (
        <IslandWorldCanvas kb={kb} spatial={spatial} />
      ) : (
        <Fallback2DView spatial={spatial} />
      )}

      <BottomHintBar />
      <FreshmanIndexSidebar kb={kb} spatial={spatial} />
      <AiGuidePanel kb={kb} spatial={spatial} />
      <RoleQuizModal kb={kb} spatial={spatial} />
      <ActivityLogModal />
      <PassportModal kb={kb} spatial={spatial} />
      <EmergencyModal kb={kb} />
      <SearchModal kb={kb} spatial={spatial} />
      <SourcesModal kb={kb} />
      <ResearchModal />
    </main>
  );
}

export default App;
