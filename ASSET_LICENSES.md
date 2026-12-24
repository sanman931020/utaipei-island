# ASSET_LICENSES.md｜素材來源與授權紀錄

## 1. 臺北市立大學官方品牌與文件素材
| 素材名稱 | 來源網址 | 檔案位置 | 授權與使用條件 | 狀態 |
|---|---|---|---|---|
| 臺北市立大學校徽（112年度） | https://sec.utaipei.edu.tw/p/404-1009-33313.php?Lang=zh-tw | `public/branding/utaipei_emblem_112.png` | 校方官方公開下載素材；不得由 AI 重繪或變造校徽本體 | 僅供本校展示與導覽使用，正式對外營運前須經校方確認 |
| 臺北市立大學校旗（112年度） | https://sec.utaipei.edu.tw/p/404-1009-33313.php?Lang=zh-tw | `public/branding/utaipei_flag_112.png` | 校方官方公開下載素材 | 同上 |
| 中英文校名橫式（112年度） | https://sec.utaipei.edu.tw/p/404-1009-33313.php?Lang=zh-tw | `public/branding/utaipei_logo_horizontal_112.png` | 校方官方公開下載素材 | 同上 |
| 新生始業輔導 13 份官方簡報/PDF/影片 | https://service.utaipei.edu.tw/p/412-1034-8300.php?Lang=zh-tw | `assets-source/official-documents/` | 臺北市立大學學務處公開資源，僅供資料解析與官方連結導引，不任意重製散佈原始檔案 | 已保留來源連結與適用年度標示 |
| 雙校區平面圖與立體配置圖 | https://www.utaipei.edu.tw/p/412-1000-42.php?Lang=zh-tw | `assets-source/campus-references/` | 臺北市立大學官網公開資訊，用於空間配置參考 | 已記錄來源 |
| 雙校區交通位置圖 | https://www.utaipei.edu.tw/p/412-1000-36.php?Lang=zh-tw | `assets-source/campus-references/` | 臺北市立大學官網公開資訊 | 已記錄來源 |

## 2. 3D 模型、材質與程式化資產
| 資產類型 | 來源/製作方式 | 授權 | 備註 |
|---|---|---|---|
| 雙島地形、校門、建築群、13 室內場景、角色與吉祥物 3D 模型 | 本專案自主程序化 Three.js / GLB 建構 | MIT / 本專案原創 | 依官方平面圖與建築特徵設計 |
| 程序化 PBR 紋理（紅磚、跑道、水波、草地、石材） | 本專案 Canvas/Shader 程序化生成 | MIT / 本專案原創 | 無第三方版權疑慮 |

## 3. 音訊與字體
| 資源名稱 | 來源 | 授權 | 備註 |
|---|---|---|---|
| Noto Sans TC & Inter | Google Fonts | SIL Open Font License 1.1 | 透過官方 Google Fonts CDN 載入 |
| 臺北市立大學校歌＿柔和校正版.mp3 | 使用者於 2026-12-06 提供的本機音檔 | 使用者指定加入網站；未另附授權條款，不宣告為本專案 MIT 原創 | 原樣複製至 `public/audio/utaipei-school-song-soft.mp3`，20% 音量循環播放 |


## 4. 校園裝置參考
- 北市大標誌銘板使用使用者提供的標誌圖片，原檔保留於 `public/branding/utaipei-campus-mark.png`。銘板是島上的導覽裝置，頁首盾形校徽維持原素材。
- 金色郵筒依使用者照片建模，以 Three.js 幾何與郵徽呈現。照片只用作建模參考。
- 前景小島的地面投影使用使用者提供的圓形校徽與校名圖片，原檔保留於 `public/branding/utaipei-foreground-emblem.png`。
