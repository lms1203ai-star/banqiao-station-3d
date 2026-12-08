# 板橋車站 3D 雙鐵即時模擬器（Banqiao Station 3D Simulator）

解壓縮後即可直接放入專案資料夾或推送至 GitHub Pages 使用（支援平板與手機觸控操作）。

## 檔案結構
- `index.html`：主入口與 RWD HUD 介面
- `manifest.json` & `sw.js`：PWA 全螢幕與離線快取設定
- `css/style.css`：行動端觸控與玻璃擬態介面樣式
- `js/timetableData.js`：板橋站高鐵與台鐵 8 款主力車型編組與真實時刻表
- `js/stationScene.js`：B1 穿堂層與 B2 雙鐵月台/軌道 3D 場景及樓層透視
- `js/trainFactory.js`：全車種 3D 組裝、車頭燈光束、受電弓、側面行先板與車門開關動畫
- `js/playerController.js`：上帝視角、列車跟隨與第一人稱搭車（虛擬搖桿、滑動轉頭、點擊尋路、登車/下車）
- `js/soundEngine.js`：Web Audio API 高鐵/台鐵進站提示音
- `js/passengerSystem.js`：B1/B2 動態乘客群系統

## 使用與部署
1. **本機測試**：建議使用本地靜態伺服器（如 VS Code Live Server 或 `python3 -m http.server`）開啟 `index.html`。
2. **GitHub Pages 部署**：將所有檔案推送至 GitHub 儲存庫的 `main` 分支，並於 Settings -> Pages 啟用即可透過 HTTPS 網址於手機/平板開啟並「加入主畫面」。
