# AGENTS.md — UTAIPEI ISLAND｜北市大新生島開發規範

## 專案定位
- 名稱：北市大新生島（UTAIPEI ISLAND）
- 副標題：你的大學旅程，由此開始。（Explore. Discover. Belong.）
- 定位：以沉浸式 3D 校園探索、遊戲化收藏及 AI 智慧導覽為核心的臺北市立大學新生始業輔導平台。
- 技術棧：React 18 + TypeScript + Vite + Tailwind CSS v4 + Three.js + React Three Fiber + Drei + Zustand + GSAP + Vitest + Playwright。

## 開發原則
1. **真實資料優先**：所有行政規定、電話、地址、學分與時程必須來自 `public/data/knowledge-base.json` 與 `SOURCE_REGISTRY.json`，嚴禁編造。
2. **雙校區空間真實性**：博愛島（愛國西路 1 號）與天母島（忠誠路二段 101 號）之建築相對位置依官方平面圖與立體配置圖 (`public/data/spatial-layout.json`) 配置。
3. **美術品質**：建築須具備多層量體、屋頂輪廓、窗框、門廊、遮雨棚與材質，不得使用無細節方塊充數；兩座島嶼風格區分明確（博愛：紅磚/暖米/人文綠；天母：運動藍/跑道橘紅/自然綠）。
4. **安全與隱私**：
   - 緊急與校安資訊不得受登入、印章或進度限制。
   - 不得要求真實姓名、學號、密碼。
   - 心理支持資源不得以 AI 取代正式諮商，也不得作為遊戲評分依據。
   - Research Mode 預設關閉，未取得同意前不得蒐集任何事件。
5. **跨裝置與 2D 備援**：WebGL 不可用或使用者切換時，須提供完整可用的 2D 輕量導覽模式。
