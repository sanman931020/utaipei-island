import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { queryAiGuide } from '@/services/aiGuideEngine';
import type { KnowledgeBase, SpatialLayout } from '@/types/campus';

const root = process.cwd();
const kb = JSON.parse(
  fs.readFileSync(path.join(root, 'public', 'data', 'knowledge-base.json'), 'utf-8')
) as KnowledgeBase;
const spatial = JSON.parse(
  fs.readFileSync(path.join(root, 'public', 'data', 'spatial-layout.json'), 'utf-8')
) as SpatialLayout;

describe('aiGuideEngine', () => {
  it('returns course selection dates and Bo-Ai admin landmark for 選課 query', () => {
    const res = queryAiGuide('大一選課時間與學分規定', kb, spatial);
    expect(res.matchedTopics.length).toBeGreaterThan(0);
    expect(res.matchedTopics[0].id).toBe('topic-academic-affairs');
    expect(res.suggestedLandmarkId).toBe('zone-01-academic');
    expect(res.text).toContain('05_academic_affairs.pptx');
  });

  it('returns unrestricted 24h safety numbers for 校安 / 霸凌 query', () => {
    const res = queryAiGuide('校安電話與反霸凌專線', kb, spatial);
    expect(res.text).toContain('02-2371-4063');
    expect(res.text).toContain('02-2871-9222');
    expect(res.text).toContain('1953');
  });

  it('includes counseling disclaimer when mental health keywords appear', () => {
    const res = queryAiGuide('最近心理壓力很大想找諮商', kb, spatial);
    expect(res.isCounselingNotice).toBe(true);
    expect(res.text).toContain('學生輔導中心');
  });
});
