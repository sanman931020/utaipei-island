import {
  ArrowUpRight, BookOpen, BusFront, Check, Compass, Flag, GraduationCap, Landmark,
  Mailbox, Map, RadioTower, Shield, Theater, Trophy, Users,
} from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import type { LandmarkConfig, SpatialLayout } from '@/types/campus';
import { CampusMapArt, EMBLEM_ISLET, MAP_HEIGHT, MAP_WIDTH, mapPoint } from './CampusMapArt';
import { foregroundEmblem } from '../foregroundEmblem';

const LANDMARK_ART = {
  'hex-academic-gate': { icon: Landmark, name: '博愛核心' },
  'hex-safety-harbor': { icon: Shield, name: '校安守護' },
  'hex-library': { icon: BookOpen, name: '圖書殿堂' },
  'hex-gen-ed': { icon: Flag, name: '通識都市' },
  'hex-teacher-ed': { icon: GraduationCap, name: '百年師培' },
  'hex-counseling': { icon: Theater, name: '微光藝文' },
  'hex-transit-hub': { icon: BusFront, name: '快線樞紐' },
  'hex-clubs-fair': { icon: Users, name: '社團博覽' },
  'hex-sports-park': { icon: Trophy, name: '天母運動' },
  'hex-it-security': { icon: RadioTower, name: '計網雲端' },
};

const filters = [
  { id: 'overview', title: '全島' },
  { id: 'boai', title: '博愛群島' },
  { id: 'tianmu', title: '天母群島' },
] as const;

function getArt(landmark: LandmarkConfig) {
  return LANDMARK_ART[landmark.style as keyof typeof LANDMARK_ART] ?? { icon: Map, name: landmark.nameZh };
}

export function Fallback2DView({ spatial }: { spatial: SpatialLayout }) {
  const activeCampus = useIslandStore(s => s.activeCampus);
  const setActiveCampus = useIslandStore(s => s.setActiveCampus);
  const selected = useIslandStore(s => s.selectedLandmarkId);
  const selectLandmark = useIslandStore(s => s.selectLandmark);
  const collected = useIslandStore(s => s.collectedStamps);
  const sidebar = useIslandStore(s => s.showIndexSidebar && !s.stageMode);
  const list = spatial.landmarks.filter(l => activeCampus === 'overview' || l.campus === activeCampus);
  const [emblemX, emblemY] = mapPoint(...EMBLEM_ISLET);
  const { crop, url, width } = foregroundEmblem;

  const openLandmark = (landmark: LandmarkConfig) => {
    selectLandmark(landmark.id);
  };

  return (
    <section aria-labelledby="campus-map-title" className={`h-full overflow-y-auto bg-[#edf2e8] px-3 pb-8 pt-44 text-[#173f59] sm:px-5 lg:pt-36 xl:pt-24 ${sidebar ? 'sm:mr-[360px]' : ''}`}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="campus-map-title" className="flex items-center gap-2 text-2xl font-black tracking-tight sm:text-3xl">
              <Compass size={24} aria-hidden="true" className="text-[#003B8E]" />
              2D AI島導覽圖
            </h2>
            <p className="mt-1 text-xs font-medium text-[#526576] sm:text-sm">點選地標，查看主題資訊與收集印章。</p>
          </div>
          <div className="flex gap-1 rounded-full bg-white p-1 shadow-sm" role="group" aria-label="校區篩選">
            {filters.map(({ id, title }) => <button key={id} type="button" aria-pressed={activeCampus === id}
              onClick={() => { selectLandmark(null); setActiveCampus(id); }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${activeCampus === id ? 'bg-[#003B8E] text-white' : 'hover:bg-[#e7eff6]'}`}>
              {title}
            </button>)}
          </div>
        </div>

        <div className="relative isolate overflow-hidden rounded-[1.45rem] border border-[#90b6ab] bg-[#a6d8d3] shadow-lg" style={{ aspectRatio: MAP_WIDTH / MAP_HEIGHT }} aria-label="雙校區主題地圖">
          <CampusMapArt landmarks={spatial.landmarks} campus={activeCampus} />
          <div
            className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full mix-blend-multiply"
            style={{ left: emblemX / MAP_WIDTH * 100 + '%', top: emblemY / MAP_HEIGHT * 100 + '%', width: 59 / MAP_WIDTH * 100 + '%' }}
          >
            <img
              src={url}
              alt="前景小島的北市大圓形校徽"
              className="absolute max-w-none"
              style={{ width: width / crop.size * 100 + '%', left: -crop.x / crop.size * 100 + '%', top: -crop.y / crop.size * 100 + '%' }}
            />
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 hidden gap-2 sm:flex" aria-label="地圖圖例">
            <span className="rounded-full bg-[#fff7e6] px-2.5 py-1 text-[11px] font-bold text-[#85462d]">博愛 · 紅磚與人文</span>
            <span className="rounded-full bg-[#f3f7d9] px-2.5 py-1 text-[11px] font-bold text-[#335c45]">天母 · 運動與社團</span>
          </div>
          {spatial.landmarks.map(landmark => {
            const { icon: Icon, name } = getArt(landmark);
            const [x, y] = mapPoint(landmark.position[0], landmark.position[2]);
            const current = selected === landmark.id;
            const stamped = collected.includes(landmark.id);
            const shown = activeCampus === 'overview' || activeCampus === landmark.campus;
            const accent = landmark.campus === 'boai' ? 'text-[#8c452d]' : 'text-[#275e46]';
            const ArtIcon = landmark.style === 'hex-transit-hub' ? Mailbox : Icon;

            return <button key={landmark.id} type="button" onClick={() => openLandmark(landmark)}
              aria-pressed={current} aria-label={landmark.mapIndex + ' ' + landmark.nameZh}
              title={landmark.nameZh}
              style={{ left: x / MAP_WIDTH * 100 + '%', top: y / MAP_HEIGHT * 100 + '%' }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-lg p-1 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-[#003B8E] ${shown ? '' : 'opacity-50 hover:opacity-100'}`}>
              <span className={`relative grid size-7 place-items-center rounded-lg border shadow-sm sm:size-9 ${current ? 'border-white bg-[#003B8E] text-white' : 'border-white/85 bg-[#fffaf0] ' + accent}`}>
                {landmark.style === 'hex-academic-gate' ? (
                  <img className="size-5 object-contain sm:size-7" src={import.meta.env.BASE_URL + 'branding/utaipei-campus-mark.png'} alt="" />
                ) : <ArtIcon size={20} strokeWidth={1.8} aria-hidden="true" />}
                {stamped && <Check className="absolute -right-1 -top-1 size-3 rounded-full bg-[#256847] text-white" />}
              </span>
              <span className={`mt-1 hidden whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-black md:block ${current ? 'bg-[#003B8E] text-white' : 'bg-[#fffaf0]/95 shadow-sm'}`}>
                {name}
              </span>
              <span className="mt-0.5 text-[9px] font-black md:hidden">{landmark.mapIndex}</span>
            </button>;
          })}
          <span className="pointer-events-none absolute bottom-2 right-3 rounded-full bg-white/80 px-2 py-1 text-[9px] font-semibold text-[#325864] sm:text-[11px]">
            新生導覽示意圖
          </span>
        </div>

        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-2" aria-label="校園地標清單">
          {list.map(landmark => {
            const { icon: Icon } = getArt(landmark);
            const current = selected === landmark.id;
            return <button type="button" key={landmark.id} onClick={() => openLandmark(landmark)}
              aria-pressed={current}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold shadow-sm ${current ? 'border-[#003B8E] bg-[#e5edf9]' : 'border-[#d9e2d4] bg-[#fffefa] hover:border-[#003B8E]'}`}>
              <Icon size={17} aria-hidden="true" className={landmark.campus === 'boai' ? 'text-[#a85d3e]' : 'text-[#418264]'} />
              <span className="flex-1">{landmark.nameZh}</span>
              {collected.includes(landmark.id) ? <Check size={14} className="text-[#256847]" /> : <ArrowUpRight size={14} className="text-[#003B8E]" />}
            </button>;
          })}
        </div>
      </div>
    </section>
  );
}
