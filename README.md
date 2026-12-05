# UTAIPEI ISLAND｜北市大新生島

> **你的大學旅程，由此開始。 — Explore. Discover. Belong.**

臺北市立大學（University of Taipei）115 學年度新生始業輔導互動式 3D 校園探索平台。結合 **博愛島（Bo-Ai Island）** 與 **天母島（Tian-Mu Island）** 雙校區空間轉譯、遊戲化集章護照、**UT-Buddy AI 導覽員** 與 **2D 輕量備援模式**。

## 功能特色

- **雙校區真實空間轉譯（3D 與 2D）**：依據臺北市立大學官方平面圖與立體配置圖建立 15 座特色地標（博愛校區 9 座、天母校區 6 座），涵蓋愛國西路校門、行政大樓、中正堂、博愛圖書館、紅磚勤樸樓、公誠樓、藝術與音樂館、天母體育館、鴻坦樓、行政科資大樓、詩欣館、田徑場與棒球場意象區。
- **官方 115 學年度結構化知識庫**：收錄選課時程、學雜費減免與就學貸款、通識教育護照與英檢抵免、師資培育與公費生、教發中心數位平台與證照獎勵、兩校區圖書通閱、社團與學生會活動、學生平安保險與無菸校園、校歌與計網安全資訊，每筆資料皆附來源簡報檔名與頁碼。
- **UT-Buddy AI 導覽員**：內建零成本本機知識庫即時檢索，回答新生提問、附來源標註並提供「一鍵飛往該地標」功能；遇到心理困擾關鍵字會主動提示不取代專業心理諮商並指引學輔中心位置。
- **無限制校安求助專區**：24 小時博愛（`02-2371-4063`）與天母（`02-2871-9222`）校安專線、教育部反霸凌專線（`1953`）及學生輔導中心資訊全程無任何登入或進度限制。
- **新生集章護照與大螢幕簡報模式**：支援 15 枚地標集章、4 項探索任務、本機進度保存、大螢幕展示模式（Stage Mode）與預設關閉的選擇性匿名成效評估模式（Research Mode）。

## 開發與執行指令

```bash
# 安裝依賴
npm install

# 驗證知識庫與空間配置資料完整性
npm run validate:content

# 啟動本機開發伺服器
npm run dev

# TypeScript 型別檢查與正式打包
npm run build

# 執行 Vitest 單元測試
npm test

# 執行 Playwright 端對端測試
npx playwright test
```

## 資料來源與授權說明

- 官方資料查核清單：`SOURCE_REGISTRY.json`
- 素材授權紀錄：`ASSET_LICENSES.md`
- 虛擬跨海橋梁聲明：3D 場景中的「雙島跨海友誼大橋」與渡輪為虛擬導覽連結設計，實際往返博愛與天母校區請搭乘臺北市大眾運輸工具。


## GitHub Pages

- 網站：https://sanman931020.github.io/utaipei-island/
- 原始碼：https://github.com/sanman931020/utaipei-island
- main 分支推送後由 GitHub Actions 驗證內容、執行單元測試、建置並部署 Pages。
- 本機預設使用根路徑；Pages 建置設定 VITE_BASE_PATH=/utaipei-island/，資料、校徽與導覽員圖片均跟隨 Vite BASE_URL。
- 部署後可設定 PLAYWRIGHT_BASE_URL 為網站網址、PLAYWRIGHT_EXTERNAL=1，執行 npx playwright test --workers=1 驗證正式網站。
