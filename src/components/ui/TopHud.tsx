import {
  Award,
  Bot,
  Compass,
  Eye,
  GitBranch,
  Globe,
  HelpCircle,
  List,
  Map,
  Maximize2,
  Minimize2,
  Moon,
  Package,
  Pause,
  Play,
  ScrollText,
  ShieldAlert,
  Smile,
  Sun,
  Sunrise,
  Sunset,
  Tag,
} from 'lucide-react';
import { useIslandStore, type TimeOfDay } from '@/store/useIslandStore';

export function TopHud({ totalLandmarks }: { totalLandmarks: number }) {
  const activeCampus = useIslandStore((s) => s.activeCampus);
  const setActiveCampus = useIslandStore((s) => s.setActiveCampus);
  const collectedStamps = useIslandStore((s) => s.collectedStamps);
  const viewMode = useIslandStore((s) => s.viewMode);
  const setViewMode = useIslandStore((s) => s.setViewMode);
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const showIndexSidebar = useIslandStore((s) => s.showIndexSidebar);
  const toggleIndexSidebar = useIslandStore((s) => s.toggleIndexSidebar);
  const stageMode = useIslandStore((s) => s.stageMode);
  const toggleStageMode = useIslandStore((s) => s.toggleStageMode);
  const showLabels = useIslandStore((s) => s.showLabels);
  const toggleLabels = useIslandStore((s) => s.toggleLabels);
  const showCarry = useIslandStore((s) => s.showCarry);
  const toggleCarry = useIslandStore((s) => s.toggleCarry);
  const showCollabLines = useIslandStore((s) => s.showCollabLines);
  const toggleCollabLines = useIslandStore((s) => s.toggleCollabLines);
  const isPaused = useIslandStore((s) => s.isPaused);
  const togglePaused = useIslandStore((s) => s.togglePaused);
  const isBirdEye = useIslandStore((s) => s.isBirdEye);
  const toggleBirdEye = useIslandStore((s) => s.toggleBirdEye);
  const timeOfDay = useIslandStore((s) => s.timeOfDay);
  const setTimeOfDay = useIslandStore((s) => s.setTimeOfDay);
  const autoTimeOfDay = useIslandStore(s => s.autoTimeOfDay);
  const toggleAutoTimeOfDay = useIslandStore(s => s.toggleAutoTimeOfDay);

  const todButtons: { id: TimeOfDay; label: string; Icon: typeof Sun }[] = [
    { id: 'morning', label: '清晨', Icon: Sunrise },
    { id: 'day', label: '日間', Icon: Sun },
    { id: 'sunset', label: '黃昏', Icon: Sunset },
    { id: 'night', label: '夜景', Icon: Moon },
  ];

  // Shift HUD right-edge cleanly when right-hand Freshman Index sidebar is open
  const rightPaddingClass = showIndexSidebar && !stageMode ? 'sm:pr-[376px]' : '';

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 p-3 sm:p-4 transition-all ${rightPaddingClass}`}
    >
      {/* Row 1: Brand Badge (Left) + Primary Action Pills (Right) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-[#003B8E]/15 bg-[#faf8f4]/95 px-3.5 py-2 shadow-lg backdrop-blur-md">
          <img
            src={`${import.meta.env.BASE_URL}branding/utaipei_shield_only.png`}
            alt="臺北市立大學校徽"
            className="h-9 w-7 object-contain"
          />
          <div className="leading-tight">
            <div className="text-base font-black tracking-tight text-[#003B8E]">
              UTAIPEI ISLAND.
            </div>
            <div className="text-[11px] font-extrabold text-[#172836]">
              北市大新生島 · 115 學年度
            </div>
          </div>
        </div>

        {/* Right Utility Pill Group (HEART: 全景 / 角色 / 清單 / ? + UTaipei: AI / 護照 / 2D / 校安) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-full border border-[#173F59]/10 bg-[#faf8f4]/94 p-1 shadow-md backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActiveCampus('overview')}
              className={`rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                activeCampus === 'overview' && !isBirdEye
                  ? 'bg-[#172836] text-white'
                  : 'text-[#172836] hover:bg-[#173F59]/10'
              }`}
            >
              ↗ 全景
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('quiz')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                activePanel === 'quiz'
                  ? 'bg-[#003B8E] text-white'
                  : 'text-[#172836] hover:bg-[#003B8E]/10'
              }`}
            >
              <Smile className="h-3.5 w-3.5" />
              <span>角色</span>
            </button>
            <button
              type="button"
              onClick={toggleIndexSidebar}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                showIndexSidebar
                  ? 'bg-[#172836] text-white'
                  : 'text-[#172836] hover:bg-[#173F59]/10'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>清單</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('sources')}
              className="rounded-full p-1.5 text-[#526576] hover:bg-[#173F59]/10"
              title="官方來源與雙校區說明"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-[#173F59]/10 bg-[#faf8f4]/94 p-1 shadow-md backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActivePanel('ai-guide')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                activePanel === 'ai-guide'
                  ? 'bg-[#172836] text-white'
                  : 'text-[#172836] hover:bg-[#173F59]/10'
              }`}
            >
              <Bot className="h-3.5 w-3.5 text-[#003B8E]" />
              <span>AI 導覽</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('passport')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                activePanel === 'passport'
                  ? 'bg-[#172836] text-white'
                  : 'text-[#172836] hover:bg-[#173F59]/10'
              }`}
            >
              <Award className="h-3.5 w-3.5 text-[#003B8E]" />
              <span>
                {collectedStamps.length}/{totalLandmarks}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
              className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-[#172836] hover:bg-[#173F59]/10"
              title={viewMode === '3d' ? '切換至 2D 模式' : '切換至 3D 模式'}
            >
              {viewMode === '3d' ? <Map className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{viewMode === '3d' ? '2D' : '3D'}</span>
            </button>
            <button
              type="button"
              onClick={toggleStageMode}
              className="rounded-full p-1.5 text-[#526576] hover:bg-[#173F59]/10"
              title={stageMode ? '退出大螢幕展示模式' : '大螢幕展示模式'}
            >
              {stageMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('emergency')}
              className="flex items-center gap-1 rounded-full bg-rose-600 hover:bg-rose-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm transition-all"
              title="24小時校安與心理支持（無限制即時存取）"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>校園求助</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: HEART Signature Time-of-Day Pill + 6 Scene Control Pill (名牌/搬運/協作線/暫停/鳥瞰/日誌) */}
      {viewMode === '3d' && !stageMode && (
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-0.5 rounded-full border border-[#173F59]/10 bg-[#faf8f4]/94 p-1 shadow-md backdrop-blur-md"
            aria-label="光影時段切換"
          >
            {todButtons.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTimeOfDay(id)}
                title={label}
                aria-label={label}
                aria-pressed={timeOfDay === id}
                className={`rounded-full p-1.5 transition-all ${
                  timeOfDay === id
                    ? 'bg-[#172836] text-[#faf8f4] shadow-sm'
                    : 'text-[#526576] hover:bg-[#173F59]/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
            <button type="button" onClick={toggleAutoTimeOfDay} aria-label="自動時光" aria-pressed={autoTimeOfDay}
              title="每 45 秒自動輪替清晨、日間、黃昏與夜景"
              className={`ml-1 flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold transition-colors ${autoTimeOfDay ? 'bg-[#003B8E] text-white' : 'text-[#526576] hover:bg-[#003B8E]/10'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${autoTimeOfDay ? 'bg-[#fde68a]' : 'bg-[#94a3b8]'}`} />
              自動時光
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-full border border-[#173F59]/10 bg-[#faf8f4]/94 p-1 shadow-md backdrop-blur-md"
            aria-label="島嶼互動控制"
          >
            <button
              type="button"
              onClick={toggleLabels}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                showLabels ? 'bg-[#172836] text-white' : 'text-[#526576] hover:bg-[#173F59]/10'
              }`}
            >
              <Tag className="h-3 w-3" />
              <span>名牌</span>
            </button>
            <button
              type="button"
              onClick={toggleCarry}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                showCarry ? 'bg-[#172836] text-white' : 'text-[#526576] hover:bg-[#173F59]/10'
              }`}
            >
              <Package className="h-3 w-3" />
              <span>搬運</span>
            </button>
            <button
              type="button"
              onClick={toggleCollabLines}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                showCollabLines ? 'bg-[#172836] text-white' : 'text-[#526576] hover:bg-[#173F59]/10'
              }`}
            >
              <GitBranch className="h-3 w-3" />
              <span>協作線</span>
            </button>
            <button
              type="button"
              onClick={togglePaused}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                isPaused ? 'bg-[#003B8E] text-white' : 'text-[#526576] hover:bg-[#003B8E]/10'
              }`}
            >
              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              <span>{isPaused ? '繼續' : '暫停'}</span>
            </button>
            <button
              type="button"
              onClick={toggleBirdEye}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                isBirdEye ? 'bg-[#172836] text-white' : 'text-[#526576] hover:bg-[#173F59]/10'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>鳥瞰</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('log')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
                activePanel === 'log' ? 'bg-[#172836] text-white' : 'text-[#526576] hover:bg-[#173F59]/10'
              }`}
            >
              <ScrollText className="h-3 w-3" />
              <span>日誌</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function BottomHintBar() {
  const stageMode = useIslandStore((s) => s.stageMode);
  const viewMode = useIslandStore((s) => s.viewMode);
  const showIndexSidebar = useIslandStore((s) => s.showIndexSidebar);
  if (stageMode || viewMode !== '3d') return null;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-4 transition-all ${
        showIndexSidebar ? 'lg:pr-[376px]' : ''
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#173F59]/15 bg-[#faf8f4]/92 px-4 py-1.5 text-xs font-semibold text-[#172836] shadow-md backdrop-blur-md">
        <Compass className="h-3.5 w-3.5 text-[#003B8E]" />
        <span>
          點擊任一整合主題島展開區內多個細項按鈕 · 拖曳旋轉高地起伏群島與 34 位多元校園小人
        </span>
      </div>
    </div>
  );
}
