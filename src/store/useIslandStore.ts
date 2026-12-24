import { create } from 'zustand';
import type { ActiveCampusView, ActivePanel, ViewMode } from '@/types/campus';

const STORAGE_KEY = 'utaipei_island_state_v4';

export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';

interface PersistedState {
  collectedStamps: string[];
  researchConsent: boolean;
  archetypeId: string | null;
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { collectedStamps: [], researchConsent: false, archetypeId: null };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      collectedStamps: Array.isArray(parsed.collectedStamps) ? parsed.collectedStamps : [],
      researchConsent: Boolean(parsed.researchConsent),
      archetypeId: typeof parsed.archetypeId === 'string' ? parsed.archetypeId : null,
    };
  } catch {
    return { collectedStamps: [], researchConsent: false, archetypeId: null };
  }
}

function savePersisted(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function formatNow(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export interface ResearchEvent {
  type: string;
  detail: string;
  timestamp: number;
}

export interface ActivityLogEntry {
  id: string;
  text: string;
  time: string;
}

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface IslandState {
  activeCampus: ActiveCampusView;
  selectedLandmarkId: string | null;
  selectedSubItemId: string | null;
  hoveredLandmarkId: string | null;
  activeCollabId: string | null;
  collectedStamps: string[];
  viewMode: ViewMode;
  activePanel: ActivePanel;
  showIndexSidebar: boolean;
  stageMode: boolean;
  showLabels: boolean;
  showCarry: boolean;
  showCollabLines: boolean;
  isPaused: boolean;
  isBirdEye: boolean;
  timeOfDay: TimeOfDay;
  autoTimeOfDay: boolean;
  timeRevision: number;
  archetypeId: string | null;
  activityLog: ActivityLogEntry[];
  researchConsent: boolean;
  researchEvents: ResearchEvent[];
  cameraTarget: CameraTarget | null;

  setActiveCampus: (campus: ActiveCampusView) => void;
  selectLandmark: (id: string | null, subItemId?: string | null) => void;
  selectSubItem: (subItemId: string | null) => void;
  setHoveredLandmark: (id: string | null) => void;
  setActiveCollab: (id: string | null) => void;
  collectStamp: (landmarkId: string, label?: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setActivePanel: (panel: ActivePanel) => void;
  toggleIndexSidebar: () => void;
  toggleStageMode: () => void;
  toggleLabels: () => void;
  toggleCarry: () => void;
  toggleCollabLines: () => void;
  togglePaused: () => void;
  toggleBirdEye: () => void;
  setTimeOfDay: (tod: TimeOfDay) => void;
  toggleAutoTimeOfDay: () => void;
  setArchetype: (id: string | null) => void;
  addLog: (text: string) => void;
  flyTo: (position: [number, number, number], target: [number, number, number]) => void;
  setResearchConsent: (consent: boolean) => void;
  logResearchEvent: (type: string, detail: string) => void;
  clearResearchEvents: () => void;
  resetProgress: () => void;
}

const initial = loadPersisted();

export const OVERVIEW_CAMERA: { position: [number, number, number]; target: [number, number, number] } = {
  position: [5, 25, 40],
  target: [0, 1.7, 2],
};

export const BIRDEYE_CAMERA: { position: [number, number, number]; target: [number, number, number] } = {
  position: [1, 56, 12],
  target: [1, 0, 1.5],
};

export const BOAI_CAMERA: { position: [number, number, number]; target: [number, number, number] } = {
  position: [-10, 18, 22],
  target: [-10, 0.8, 1.5],
};

export const TIANMU_CAMERA: { position: [number, number, number]; target: [number, number, number] } = {
  position: [15, 18, 22],
  target: [13, 0.8, 0.5],
};

export const useIslandStore = create<IslandState>((set, get) => ({
  activeCampus: 'overview',
  selectedLandmarkId: null,
  selectedSubItemId: null,
  hoveredLandmarkId: null,
  activeCollabId: null,
  collectedStamps: initial.collectedStamps,
  viewMode: '3d',
  activePanel: 'none',
  showIndexSidebar: typeof window !== 'undefined' ? window.innerWidth >= 640 : true,
  stageMode: false,
  showLabels: true,
  showCarry: true,
  showCollabLines: true,
  isPaused: false,
  isBirdEye: false,
  timeOfDay: 'day',
  autoTimeOfDay: true,
  timeRevision: 0,
  archetypeId: initial.archetypeId,
  activityLog: [
    { id: 'init-1', text: '歡迎登陸 UTAIPEI ISLAND｜北市大新生島（10 大整合主題區、42 項細項）', time: formatNow() },
    { id: 'init-2', text: '34 位校園小人正在島上散步、慢跑與搬運新生資源中', time: formatNow() },
  ],
  researchConsent: initial.researchConsent,
  researchEvents: [],
  cameraTarget: { ...OVERVIEW_CAMERA, nonce: 0 },

  setActiveCampus: (campus) => {
    const cam =
      campus === 'boai' ? BOAI_CAMERA : campus === 'tianmu' ? TIANMU_CAMERA : OVERVIEW_CAMERA;
    set({
      activeCampus: campus,
      isBirdEye: false,
      activeCollabId: null,
      cameraTarget: { ...cam, nonce: Date.now() },
    });
    get().addLog(`切換視角至「${campus === 'boai' ? '博愛區' : campus === 'tianmu' ? '天母區' : '全島全景'}」`);
    get().logResearchEvent('switch_campus', campus);
  },

  selectLandmark: (id, subItemId = null) => {
    set((s) => ({
      selectedLandmarkId: id,
      selectedSubItemId: subItemId,
      activeCollabId: null,
      showIndexSidebar: id ? true : s.showIndexSidebar,
    }));
    if (id) {
      get().addLog(`造訪主題區塊：${id}`);
      get().logResearchEvent('select_landmark', id);
    }
  },

  selectSubItem: (subItemId) => set({ selectedSubItemId: subItemId }),

  setHoveredLandmark: (id) => set({ hoveredLandmarkId: id }),

  setActiveCollab: (id) => {
    set({ activeCollabId: id, showCollabLines: true });
    if (id) get().addLog(`檢視跨處室協作關係：${id}`);
  },

  collectStamp: (landmarkId, label) => {
    const current = get().collectedStamps;
    if (current.includes(landmarkId)) return;
    const next = [...current, landmarkId];
    set({ collectedStamps: next });
    savePersisted({
      collectedStamps: next,
      researchConsent: get().researchConsent,
      archetypeId: get().archetypeId,
    });
    get().addLog(`🎉 收集新生護照印章：${label ?? landmarkId}（${next.length}/10）`);
    get().logResearchEvent('collect_stamp', landmarkId);
  },

  setViewMode: (mode) => {
    set({ viewMode: mode });
    get().addLog(`切換為 ${mode === '3d' ? '3D 微縮群島' : '2D 輕量導覽'} 模式`);
    get().logResearchEvent('view_mode', mode);
  },

  setActivePanel: (panel) => {
    set((s) => ({ activePanel: s.activePanel === panel ? 'none' : panel }));
  },

  toggleIndexSidebar: () => set((s) => ({ showIndexSidebar: !s.showIndexSidebar })),
  toggleStageMode: () => set((s) => ({ stageMode: !s.stageMode })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleCarry: () => {
    const next = !get().showCarry;
    set({ showCarry: next });
    get().addLog(next ? '開啟小人搬運狀態顯示' : '隱藏小人搬運狀態');
  },
  toggleCollabLines: () => set((s) => ({ showCollabLines: !s.showCollabLines })),
  togglePaused: () => set((s) => ({ isPaused: !s.isPaused })),
  toggleBirdEye: () => {
    const next = !get().isBirdEye;
    const cam = next ? BIRDEYE_CAMERA : OVERVIEW_CAMERA;
    set({
      isBirdEye: next,
      activeCampus: 'overview',
      cameraTarget: { ...cam, nonce: Date.now() },
    });
  },
  setTimeOfDay: (tod) => {
    set(s => ({ timeOfDay: tod, timeRevision: s.timeRevision + 1 }));
    const names: Record<TimeOfDay, string> = { morning: '清晨', day: '日間', sunset: '黃昏', night: '夜景' };
    get().addLog(`調整島嶼光影時段為「${names[tod]}」`);
  },
  toggleAutoTimeOfDay: () => set(s => ({ autoTimeOfDay: !s.autoTimeOfDay })),

  setArchetype: (id) => {
    set({ archetypeId: id });
    savePersisted({
      collectedStamps: get().collectedStamps,
      researchConsent: get().researchConsent,
      archetypeId: id,
    });
    if (id) get().addLog(`完成新生角色配對測驗：${id}`);
  },

  addLog: (text) =>
    set((s) => ({
      activityLog: [
        { id: `log-${Date.now()}-${Math.random()}`, text, time: formatNow() },
        ...s.activityLog.slice(0, 39),
      ],
    })),

  flyTo: (position, target) => {
    set({ cameraTarget: { position, target, nonce: Date.now() } });
  },

  setResearchConsent: (consent) => {
    set({ researchConsent: consent });
    savePersisted({
      collectedStamps: get().collectedStamps,
      researchConsent: consent,
      archetypeId: get().archetypeId,
    });
  },

  logResearchEvent: (type, detail) => {
    if (!get().researchConsent) return;
    set((s) => ({
      researchEvents: [...s.researchEvents.slice(-199), { type, detail, timestamp: Date.now() }],
    }));
  },

  clearResearchEvents: () => set({ researchEvents: [] }),

  resetProgress: () => {
    set({ collectedStamps: [], selectedLandmarkId: null, selectedSubItemId: null });
    savePersisted({
      collectedStamps: [],
      researchConsent: get().researchConsent,
      archetypeId: get().archetypeId,
    });
  },
}));
