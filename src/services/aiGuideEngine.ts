import type { KnowledgeBase, SpatialLayout, TopicItem } from '@/types/campus';

export interface GuideReply {
  text: string;
  matchedTopics: TopicItem[];
  suggestedLandmarkId?: string;
  isCounselingNotice?: boolean;
}

const COUNSELING_KEYWORDS = ['憂鬱', '心情不好', '壓力', '想哭', '焦慮', '失眠', '諮商', '心理', '難過', '孤單', '輔導'];
const EMERGENCY_KEYWORDS = ['緊急', '校安', '霸凌', '受傷', '失竊', '遺失', '報警', '1953', '電話', '專線'];

export function queryAiGuide(
  query: string,
  kb: KnowledgeBase,
  spatial: SpatialLayout
): GuideReply {
  const q = query.trim();
  const qLower = q.toLowerCase();

  const isCounseling = COUNSELING_KEYWORDS.some((kw) => qLower.includes(kw));
  const isEmergency = EMERGENCY_KEYWORDS.some((kw) => qLower.includes(kw));

  if (isEmergency) {
    const boaiEmg = kb.emergencyResources.find((e) => e.id === 'emg-boai-safety');
    const tianmuEmg = kb.emergencyResources.find((e) => e.id === 'emg-tianmu-safety');
    const antiBully = kb.emergencyResources.find((e) => e.id === 'emg-anti-bullying');
    return {
      text: [
        '這裡是 **24 小時校安與緊急協助資訊**（無須任何進度或登入即可查詢）：',
        `• **${boaiEmg?.title}**：\`${boaiEmg?.phone}\`（${boaiEmg?.location}）`,
        `• **${tianmuEmg?.title}**：\`${tianmuEmg?.phone}\`（${tianmuEmg?.location}）`,
        `• **${antiBully?.title}**：\`${antiBully?.phone}\``,
        '若為身體不適或事故就醫，也請保留診斷證明與收據，向健康促進中心詢問學生平安保險申請。',
      ].join('\n'),
      matchedTopics: kb.topics.filter((t) => t.id === 'topic-life-safety' || t.id === 'topic-health-sports'),
      suggestedLandmarkId: 'zone-02-safety-aid',
    };
  }

  // Score every topic based on title, summary, tags, keyFacts, and officeLocation
  const tokens = qLower
    .replace(/[？?！!。，,、]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const scored = kb.topics.map((topic) => {
    let score = 0;
    const haystack = [
      topic.title,
      topic.category,
      topic.summary,
      topic.officeLocation,
      ...topic.tags,
      ...topic.keyFacts,
    ]
      .join(' ')
      .toLowerCase();

    if (haystack.includes(qLower)) score += 12;

    for (const tag of topic.tags) {
      if (qLower.includes(tag.toLowerCase())) score += 8;
    }

    for (const tk of tokens) {
      if (tk.length >= 2 && haystack.includes(tk)) score += 4;
    }

    // Character bigram overlap for Chinese natural queries without spaces
    for (let i = 0; i < qLower.length - 1; i++) {
      const bi = qLower.slice(i, i + 2);
      if (bi.trim().length === 2 && haystack.includes(bi)) {
        score += 2;
      }
    }

    return { topic, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topMatches = scored.filter((s) => s.score >= 4).slice(0, 2).map((s) => s.topic);

  if (topMatches.length === 0) {
    // Also check landmark names directly
    const matchedLandmark = spatial.landmarks.find(
      (l) => l.nameZh.includes(q) || l.nameEn.toLowerCase().includes(qLower)
    );
    if (matchedLandmark) {
      const linked = kb.topics.filter((t) => matchedLandmark.topicIds.includes(t.id));
      return {
        text: `關於 **${matchedLandmark.nameZh}（${matchedLandmark.nameEn}）**：\n${matchedLandmark.shortDesc}\n\n你可以點擊下方「飛往該地標」直接在 3D 島嶼上查看並收集印章！`,
        matchedTopics: linked,
        suggestedLandmarkId: matchedLandmark.id,
        isCounselingNotice: isCounseling,
      };
    }

    return {
      text: '我在 115 學年度官方始業輔導資料中沒有找到完全符合的條目。建議你試著問我：**「選課時間」**、**「圖書館借書」**、**「就學貸款」**、**「學生平安保險」**、**「社團與蘋果節」**、**「通識護照」**或**「師培公費生」**！',
      matchedTopics: [],
      isCounselingNotice: isCounseling,
    };
  }

  const primary = topMatches[0];
  const landmark = spatial.landmarks.find((l) => l.id === primary.landmarkId);
  const lines = [
    `根據 **${primary.source.file}（${primary.source.year}）**，為你整理「${primary.title}」重點：`,
    ...primary.keyFacts.slice(0, 3).map((f) => `• ${f}`),
    `📍 辦理地點：${primary.officeLocation}`,
    `📞 聯絡方式：${primary.contacts.join(' ｜ ')}`,
  ];

  if (isCounseling) {
    lines.push(
      '\n💙 **暖心提醒**：AI 導覽員僅能提供校園資訊指引，無法取代專業心理諮商。如果你正在經歷情緒低落或壓力，歡迎前往 **博愛校區勤樸樓 3 樓** 或 **天母校區行政大樓 2 樓** 學生輔導中心預約個別諮商（全程保密）。'
    );
  }

  return {
    text: lines.join('\n'),
    matchedTopics: topMatches,
    suggestedLandmarkId: landmark?.id ?? primary.landmarkId,
    isCounselingNotice: isCounseling,
  };
}
