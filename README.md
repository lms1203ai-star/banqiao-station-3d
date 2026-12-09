# 板橋車站 3D 雙鐵即時模擬器 v6.3（Banqiao Station 3D Simulator）

v6.3 直向螢幕視野幾何校準與「角色探索」100% 鎖定主角版：
- **數學幾何中軸對齊（解決直向手機角色被擠出邊界問題）**：針對手機直向螢幕水平視野較窄（約 `23°`）的特性，取消導致角色偏出左邊界的水平偏心偏移，並依螢幕長寬比自動調整跟隨距離（直向 `5.2m`／橫向 `4.4m`）與俯角，保證小男孩與腳下光環永遠穩穩落在畫面中央黃金區域。
- **徹底隔離 `OrbitControls` 干擾**：`stationScene.render()` 僅在 `controls.enabled === true`（上帝視角／跟隨列車）時更新 `OrbitControls`，進入「角色探索」後相機 100% 由 `PlayerController` 鎖定掌控。
- **離線快取同步更新**：Service Worker 更新至 `banqiao-station-3d-v6-3`。

## 更新與測試提醒
1. **覆蓋上傳 GitHub Pages**：解壓縮 `banqiao-station-3d-v6.3.zip` 後打開內層 `banqiao-station-3d` 資料夾，全選所有檔案與 `css/`、`js/` 資料夾覆蓋上傳至儲存庫根目錄並按 **Commit changes**。
2. **手機／平板測試**：使用無痕／私密分頁開啟網址（或清除舊網站資料後重開），確認分頁標題為 `v6.3`，進入「角色探索」即可直接看到中央穿橘色外套、戴藍帽子的小男孩與腳下藍色光環。
