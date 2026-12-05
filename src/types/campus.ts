export type CampusId = 'boai' | 'tianmu';
export type ActiveCampusView = CampusId | 'overview';
export type ViewMode = '3d' | '2d';
export type ActivePanel =
  | 'none'
  | 'passport'
  | 'ai-guide'
  | 'emergency'
  | 'search'
  | 'sources'
  | 'research'
  | 'quiz'
  | 'log';

export interface CampusMeta {
  id: CampusId;
  nameZh: string;
  nameEn: string;
  address: string;
  mainPhone: string;
  safetyPhone24h: string;
  theme: string;
  transitNote: string;
}

export interface EmergencyResource {
  id: string;
  title: string;
  phone: string;
  location: string;
  description: string;
  source: string;
}

export interface TopicSource {
  file: string;
  slides: string;
  year: string;
}

export interface SubItem {
  id: string;
  title: string;
  badge: string;
  detail: string;
  offset: [number, number, number]; // local 3D pin offset inside the hex tile
  source?: string;
}

export interface TopicItem {
  id: string;
  landmarkId: string;
  campus: CampusId;
  category: string;
  title: string;
  summary: string;
  keyFacts: string[];
  subItems: SubItem[];
  officeLocation: string;
  contacts: string[];
  officialUrl: string;
  source: TopicSource;
  tags: string[];
}

export interface CollaborationLink {
  id: string;
  title: string;
  fromLandmarkId: string;
  toLandmarkId: string;
  color: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    archetype: string;
  }[];
}

export interface FreshmanArchetype {
  id: string;
  name: string;
  tagline: string;
  description: string;
  recommendedLandmarkIds: string[];
  badgeColor: string;
}

export interface QuestItem {
  id: string;
  title: string;
  description: string;
  targetLandmarkIds: string[];
  rewardStamp: string;
}

export interface KnowledgeBase {
  version: string;
  academicYear: string;
  institution: {
    nameZh: string;
    nameEn: string;
    shortName: string;
    campuses: CampusMeta[];
    interCampusDisclaimer: string;
  };
  emergencyResources: EmergencyResource[];
  topics: TopicItem[];
  collaborations: CollaborationLink[];
  quiz: {
    questions: QuizQuestion[];
    archetypes: FreshmanArchetype[];
  };
  quests: QuestItem[];
}

export interface IslandConfig {
  id: CampusId;
  nameZh: string;
  nameEn: string;
  subtitle: string;
  center: [number, number, number];
  size: [number, number];
  cameraPreset: {
    position: [number, number, number];
    target: [number, number, number];
  };
  palette: {
    ground: string;
    plaza: string;
    grass: string;
    road: string;
    accent: string;
  };
  roads: { name: string; from: [number, number, number]; to: [number, number, number]; width: number }[];
}

export interface LandmarkNpc {
  name: string;
  role: string;
  greeting: string;
  carryLabel: string;
}

export interface LandmarkConfig {
  id: string;
  campus: CampusId;
  category: 'real-campus' | 'virtual-context';
  nameZh: string;
  nameEn: string;
  mapIndex: string;
  position: [number, number, number];
  rotationY: number;
  size: [number, number, number];
  style: string;
  stampTitle: string;
  topicIds: string[];
  shortDesc: string;
  npc: LandmarkNpc;
}

export interface SpatialLayout {
  version: string;
  world: {
    name: string;
    waterLevel: number;
    bridge: {
      id: string;
      nameZh: string;
      isVirtual: boolean;
      start: [number, number, number];
      end: [number, number, number];
    };
  };
  islands: IslandConfig[];
  landmarks: LandmarkConfig[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  matchedTopics?: TopicItem[];
  suggestedLandmarkId?: string;
  isCounselingNotice?: boolean;
  timestamp: number;
}
