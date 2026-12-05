import { useState } from 'react';
import { Navigation, Send, X } from 'lucide-react';
import { useIslandStore } from '@/store/useIslandStore';
import { queryAiGuide } from '@/services/aiGuideEngine';
import type { ChatMessage, KnowledgeBase, SpatialLayout } from '@/types/campus';

const QUICK_PROMPTS = [
  '大一選課時間與學分上下限',
  '就學貸款與學雜費減免怎麼申請',
  '圖書館可以借幾本書？怎麼跨校區通閱',
  '學生平安保險與無菸校園規定',
  '社團博覽會與蘋果節是什麼時候',
  '想找學輔中心心理諮商',
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-[#D6B478]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="rounded bg-white/15 px-1 py-0.5 font-mono text-[11px] text-amber-200">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AiGuidePanel({
  kb,
  spatial,
}: {
  kb: KnowledgeBase;
  spatial: SpatialLayout;
}) {
  const activePanel = useIslandStore((s) => s.activePanel);
  const setActivePanel = useIslandStore((s) => s.setActivePanel);
  const selectLandmark = useIslandStore((s) => s.selectLandmark);
  const flyTo = useIslandStore((s) => s.flyTo);
  const setActiveCampus = useIslandStore((s) => s.setActiveCampus);
  const logResearchEvent = useIslandStore((s) => s.logResearchEvent);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: '嗨！我是北市大新生島 AI 導覽員 **UT-Buddy** 🦉\n我已讀取 115 學年度官方始業輔導簡報與雙校區地圖，你可以問我選課、就學貸款、圖書館、社團、學保或任何校園位置，我還能直接帶你飛往該建築喔！',
      timestamp: Date.now(),
    },
  ]);

  if (activePanel !== 'ai-guide') return null;

  const handleSend = (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      timestamp: Date.now(),
    };

    const reply = queryAiGuide(q, kb, spatial);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      matchedTopics: reply.matchedTopics,
      suggestedLandmarkId: reply.suggestedLandmarkId,
      isCounselingNotice: reply.isCounselingNotice,
      timestamp: Date.now() + 1,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInput('');
    logResearchEvent('ai_query', q);
  };

  const handleFlyToLandmark = (landmarkId: string) => {
    const lm = spatial.landmarks.find((l) => l.id === landmarkId);
    if (!lm) return;
    setActiveCampus(lm.campus);
    selectLandmark(lm.id);
    const [x, y, z] = lm.position;
    flyTo([x + 6, y + 11, z + 15], [x, y + 1.5, z]);
  };

  return (
    <aside
      aria-label="UT-Buddy AI 導覽員"
      className="fixed left-3 top-20 bottom-4 z-40 flex w-[calc(100vw-1.5rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0f2738]/92 text-[#F8F9F7] shadow-2xl backdrop-blur-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#173F59]/85 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}assets/ut-buddy-avatar.jpg`}
            alt="UT-Buddy"
            className="h-10 w-10 rounded-full border-2 border-[#D6B478] object-cover"
          />
          <div>
            <div className="text-sm font-bold">UT-Buddy AI 導覽員</div>
            <div className="text-[11px] text-[#77A78B]">
              ● 本機知識庫即時檢索（115 學年度官方資料）
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActivePanel('none')}
          className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
          aria-label="關閉 AI 導覽"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-white/5 px-4 py-2.5">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => handleSend(qp)}
            className="rounded-full border border-white/15 bg-[#173F59]/70 hover:bg-[#4F8BAA] px-2.5 py-1 text-[11px] text-[#E7ECEC] transition-colors"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-[#4F8BAA] text-white'
                  : 'bg-white/10 text-[#F8F9F7] border border-white/10'
              }`}
            >
              {renderFormattedText(m.text)}
            </div>
            {m.suggestedLandmarkId && (
              <button
                type="button"
                onClick={() => handleFlyToLandmark(m.suggestedLandmarkId!)}
                className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#D6B478] hover:bg-[#e5c58b] px-3 py-1 text-[11px] font-bold text-[#173F59] shadow"
              >
                <Navigation className="h-3 w-3" />
                <span>飛往該地標查看詳情與集章</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 border-t border-white/10 bg-[#173F59]/80 p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="輸入問題，例如：選課、圖書館、學保..."
          className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder-[#B4C2CA] focus:border-[#D6B478] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#D6B478] hover:bg-[#e4c690] p-2 text-[#173F59]"
          aria-label="送出問題"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}
