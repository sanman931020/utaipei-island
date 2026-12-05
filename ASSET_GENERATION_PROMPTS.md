# ASSET_GENERATION_PROMPTS.md｜3D 與視覺資產生成提示詞紀錄

本文件記錄專案中可替換或補充之高品質視覺與 3D 資產的完整生成規範（區分 2D 概念圖與 3D GLB 模型）。

## 1. UT Buddy 原創吉祥物（2D 肖像與 3D 模型）
- **素材名稱**：UT Buddy（臺灣藍鵲校園導覽員）
- **使用位置**：AI 導覽員頭像、登島歡迎畫面、紀念證書（2D PNG）；3D 校園場景導覽員（3D GLB/程序化模型）
- **視覺風格**：大學經營模擬遊戲風（Two Point Campus / Animal Crossing 溫暖圓潤質感），深海藍（#173F59）與紀念金（#D6B478）配色
- **尺寸與比例**：1:1（1024×1024），透明或深海藍漸層背景
- **輸出格式**：PNG（2D 肖像）、GLB（3D 模型，含待機/揮手/指引骨骼動畫）
- **完整英文 Prompt**：
  `Cute stylized 3D game mascot character inspired by a Taiwan Blue Magpie, wearing a deep navy blue (#173F59) and warm gold (#D6B478) academic cap and small explorer backpack with campus lanyard, friendly welcoming wave pose, Two Point Campus and Animal Crossing inspired stylized PBR shading, soft studio lighting, clean deep ocean blue gradient background, no text, no university crest.`
- **正式素材置換路徑**：`public/assets/ut-buddy-avatar.png`（2D）、`public/models/ut-buddy.glb`（3D）

## 2. 雙校門高精細 3D 模型（GLB 替換接口）
- **素材名稱**：博愛校區校門（愛國西路 1 號） / 天母校區校門（忠誠路二段 101 號）
- **使用位置**：博愛島南側入口、天母島西側入口
- **備註**：目前系統已內建高精細多層量體程序化 3D 建築（含門柱、校名牌樓、警衛室、遮雨棚、校徽旗幟與入口廣場），若未來以 Blender 掃描/精雕 GLB 替換，只需放置於 `public/models/landmarks/` 並在 `spatial-layout.json` 指定 `glbUrl` 即可熱替換。
