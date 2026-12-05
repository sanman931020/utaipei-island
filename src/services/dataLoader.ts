import type { KnowledgeBase, SpatialLayout } from '@/types/campus';

let kbCache: KnowledgeBase | null = null;
let spatialCache: SpatialLayout | null = null;

export async function loadKnowledgeBase(): Promise<KnowledgeBase> {
  if (kbCache) return kbCache;
  const res = await fetch(`${import.meta.env.BASE_URL}data/knowledge-base.json`);
  if (!res.ok) {
    throw new Error(`Failed to load knowledge-base.json (${res.status})`);
  }
  kbCache = (await res.json()) as KnowledgeBase;
  return kbCache;
}

export async function loadSpatialLayout(): Promise<SpatialLayout> {
  if (spatialCache) return spatialCache;
  const res = await fetch(`${import.meta.env.BASE_URL}data/spatial-layout.json`);
  if (!res.ok) {
    throw new Error(`Failed to load spatial-layout.json (${res.status})`);
  }
  spatialCache = (await res.json()) as SpatialLayout;
  return spatialCache;
}
