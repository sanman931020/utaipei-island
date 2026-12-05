# CODEX HANDOFF PROMPT｜北市大新生島（UTAIPEI ISLAND）場景深化、豐富度與光影升級

## 最新接手狀態（2026-12-05）

已發布 GitHub Pages：https://sanman931020.github.io/utaipei-island/ 。新增預設開啟的「自動時光」（25 秒輪替、10 秒光影與水色漸變），手動切換重置停留，背景分頁停止輪替；UI 求助入口已改為「校園求助」。參見 DEVELOPMENT_LOG.md 的 Phase 07–10。已加入使用者提供的柔和校歌 MP3 背景音樂（首次互動啟動、20% 音量循環、單一開關）；依使用者截圖移除六個場景控制按鈕列，請勿重新加回。

本文件原列出的建築、微場景、Selective Bloom、水面 Shader、地形貼地森林與相機硬邊界已實作；官方資料 JSON 與純盾形校徽維持原檔。新增 MaquetteDetails、TerraceConnections、DioramaWater、MaquettePostprocessing、cameraBounds、BatchStatic、StaticMaquetteShadows、SceneInspection 模組；請先閱讀 DEVELOPMENT_LOG.md 的 Phase 06。

四項驗收指令均通過：內容驗證、正式建置、6 項 Vitest、2 項 Playwright。截圖位於專案 test-results/visual/；可用 ?scene-inspect 開啟無儲存／無傳輸的本機 QA 資料屬性。

**尚未達標的效能項目：** Intel UHD／1440×900 headless 最終抽樣約 26 FPS，不能宣稱穩定 60 FPS。後續請以 CPU／GPU frame time 分析角色繪製與 SelectiveBloom 額外場景通道，並在目標展示硬體重測。不要為提高幀率移除官方資訊、校安入口、2D 備援或互動契約。


> 直接複製以下全文貼給 Codex 即可無縫接手深化開發。

---

## 專案位置與執行環境
- **專案目錄**：`c:\Users\53M\Desktop\北市大AI島\utaipei-island`
- **技術棧**：React 18 + TypeScript + Vite + Tailwind CSS v4 + Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`) + Zustand + GSAP + Vitest + Playwright
- **既有指令**：
  - `npm run dev`：本機開發伺服器
  - `npm run build`：TypeScript 檢查與 Vite 正式打包
  - `npm run validate:content`：驗證 `public/data/knowledge-base.json` 與 `public/data/spatial-layout.json` 完整性
  - `npm test`：Vitest 單元測試（5/5 通過）
  - `npx playwright test`：Playwright 端對端與截圖測試（使用本機 Chrome）

## 已完成架構（請保留並在此基礎上深化，不可破壞現有資料與互動契約）
1. **官方資料與空間配置（嚴禁編造行政規定與電話）**
   - `public/data/knowledge-base.json`：115 學年度臺北市立大學新生始業輔導 10 大整合主題區、42 個細項（`subItems`）、8 組跨處室協作關係（`collaborations`）、4 題新生角色測驗（`quiz`）、3 項探索任務（`quests`）與 4 組無限制 24H 校安／心理支持資源（`emergencyResources`）。
   - `public/data/spatial-layout.json`：無縫密接的 10 座六角多高程主題島（西側博愛人文群島、中樞跨校交通高架轉運站、東側天母運動與社團群島），含三段高低起伏層次（低處下沉式圖書館與微光電影院、中層廣場、高處紅磚勤樸樓與附高爾夫果嶺的科資高地）。
   - `public/branding/utaipei_shield_only.png`：已裁切去背的純粹北市大 1895 盾形校徽（勿改回含文字版本；全站主色維持官方校徽藍 `#003B8E`）。

2. **已完成 3D 模組**
   - `src/components/three/IslandWorldCanvas.tsx`：4 時段光影（清晨／日間／黃昏／夜景）、ACESFilmicToneMapping、8 盞校園暖光 `pointLight`、以及防穿山限制式 `CameraRig`（鎖定 `controls.target` 與 `camera.position` 在盆地海灣內且高於地形）。
   - `src/components/three/TaipeiBasinBackdrop.tsx`：360° 多峰低多邊形臺北盆地山脈（18 座山峰＋山谷＋遠景鋸齒山稜剪影）、`InstancedMesh` 480+ 棵叢聚松樹與圓樹、42 座發光窗戶山腰小屋、海岸木棧碼頭與紅頂涼亭、7 座裝飾衛星小島（露天汽車電影院、5 層等高線綠丘、礁岩沙洲、雙座旋轉風車、海灘陽傘、紅白燈塔、落日涼亭）與 5 艘搖曳帆船。
   - `src/components/three/HexArchipelagoWorld.tsx`：無縫邊對邊六角陸塊基底、僅於外圍海岸繪製條紋海堤、白色海岸浪花、跨島高架快線與雙向列車、高架暖光路燈與可切換協作光弧（`協作線`）。
   - `src/components/three/HexDioramaTile.tsx`：10 座專屬微縮主題建築場景、每區多盞發光路燈與花圃、以及點擊拉近後於 3D 建築上方彈出的多項可點選細項小按鈕。
   - `src/components/three/CampusCitizens.tsx`：34 位高矮胖瘦、男女衣著與 7 種髮型配件不一的動態走路小人，搭配「搬運」模式頭頂道具與浮動狀態標籤。

3. **已完成 UI/UX（對齊 HEART Island `https://puma.taipei/heart-island`）**
   - `src/components/ui/TopHud.tsx`：北市大純盾形校徽＋校徽藍 `UTAIPEI ISLAND.`、4 時段光影、自動時光及背景音樂開關（原六個場景控制按鈕已移除）、全景／角色／清單／?／AI 導覽／護照／2D／無限制校安求助。
   - `src/components/ui/FreshmanIndexSidebar.tsx`：常駐右側資訊側邊欄（`THE FRESHMAN INDEX`），支援導覽主題與協作關係分頁、即時搜尋、角色測驗入口，點選任一區可直接於右側欄無縫切換為詳情與細項按鈕。

---

## 交接給 Codex 的深化目標（請按優先順序實作與驗證）

### 目標 1：極致深化島上微縮建築與生活細節（參考 `https://puma.taipei/heart-island` 的高密度建築模型質感）
- **建築立面與屋頂細節**：為 `HexDioramaTile.tsx` 中 10 座主題島的主要建築增加多層立面退縮、窗台雨遮、入口階梯與扶手、屋頂女兒牆、冷氣室外機、水塔、太陽能板、建築招牌燈箱、走廊柱列與屋頂露台桌椅。
- **校園微場景與故事性**：
  - 在 `zone-01-academic`（博愛核心）加入立體校名石碑、迎新拱門氣球串、排隊選課看板與校園公車站牌。
  - 在 `zone-03-library-dev`（圖書 × 數位深耕）加入玻璃中庭閱讀台、戶外書攤、發光數位樹與「新生第一哩路」拱門跑道。
  - 在 `zone-06-counseling`（微光學輔 × 中正藝文）讓露天「微光電影院」前擺放幾排小長椅與坐著看電影的 Q 版小人、串燈（暖黃小燈泡弧線）與中正堂階梯演奏家。
  - 在 `zone-07-clubs-utsa`（社團 × 學生會）加入舞台音響柱、跨帳篷彩色三角旗串（bunting）、市集餐車與排隊領蘋果的學生。
  - 在 `zone-08-sports-health`（天母運動 × 詩欣健康灣）加入田徑場白色跑道分道線、起跑線、雙座籃球架、詩欣館戶外藍白泳池跳台意象與無菸禁菸立牌。
  - 在 `zone-09-it-security`（計網 × 高處高爾夫果嶺）深化高爾夫果嶺造型（雙層果嶺＋球車＋揮桿小人）與發光 Wi-Fi 脈衝波紋動畫。
- **高低層次銜接**：在高低相鄰的六角地塊邊界加上**微縮石階步道、斜坡道與矮欄杆**，讓不同高程（如低處圖書館 ↔ 高處勤樸樓／通識山丘）的視覺過渡更自然真實。

### 目標 2：電影級微縮模型光影、夜景氛圍與後製效果
- **後製與氛圍（可選裝 `@react-three/postprocessing` + `postprocessing`）**：
  - 導入輕量級 **Selective Bloom（柔和微光）**，讓黃昏與夜景時所有路燈球體、建築窗戶、高架橋燈柱、校安燈塔、微光電影院銀幕與協作光弧散發溫潤光暈（日間強度低、黃昏／夜景溫柔發光）。
  - 加入柔和的 **ContactShadows / Baked AO 感** 或微調材質 `roughness` 與 `envMapIntensity`，呈現高質感建築模型（Architectural Maquette / Clay Diorama）觸感。
- **豐富光源設計**：
  - 在串燈、校門投射燈、中正堂洗牆燈、田徑場照明燈塔、詩欣館水池反光與燈塔旋轉光束加入真實動態光效（注意控管即時 `pointLight` 總數或改以 emissive + halo + bloom 維持 60 FPS 流暢度）。
- **水面質感升級**：
  - 將目前平面海水升級為輕量自訂 GLSL Shader 或細微動態波紋水體，帶有些微岸邊漸層淺藍與柔和陽光反光，保持與範例一致的清透松石綠模型感。

### 目標 3：周圍山脈與自然景觀更貼近 HEART Island 範例
- 檢查 `TaipeiBasinBackdrop.tsx` 的山峰高度曲線、山谷光影對比與遠景多層山稜剪影，讓不同旋轉角度（360°）都能看到層次分明的低多邊形山巒、自然叢聚的深淺綠松樹與圓樹林、蜿蜒山路小徑、點點山腰發光小屋與山巔立體蓬鬆雲海。
- 確保前景邊角若有低矮山丘裝飾，**絕對不可阻擋預設全景鏡頭或縮放操作**。

### 目標 4：完善相機操作手感與邊界限制（嚴禁穿山／跑到山後）
- 精細調校 `IslandWorldCanvas.tsx` 中的 `CameraRig`：
  - 左鍵拖曳旋轉、右鍵拖曳平移、滾輪平滑縮放（可進階實作縮放朝向滑鼠游標方向）。
  - 任何角度 360° 旋轉、平移與縮放極限下，相機位置都嚴格限制在海灣盆地內側並高於下方地形（絕不可穿模進山體或繞到山脈背面）。
  - 切換「全島全景」、「鳥瞰」或點擊任一主題島／細項時，GSAP 鏡頭動畫與使用者手動操作不互相打架（使用者開始拖曳時自動 `gsap.killTweensOf`）。

### 驗收標準
每次修改後務必執行並通過：
1. `npm run validate:content`（0 錯誤）
2. `npm run build`（TypeScript 0 錯誤，Vite 成功打包）
3. `npm test`（Vitest 全數通過）
4. `npx playwright test`（Chrome 端對端測試與日間／黃昏／夜景／拉近細項截圖視覺驗收，確認無穿山、無圖層遮擋、無 console/page error）
5. 所有 UI 品牌維持純粹北市大 1895 盾形校徽與官方校徽藍 `#003B8E`，且緊急校安資訊保持無限制即時存取。
