# 航空交通區的兩條旅客動線

[從島上進入航廈](../../knowledge-city.html?place=aviation-terminal)後，沿青線進門，沿橘線回前庭。原有 15 站、兩色路線、地點名稱和 `aviation-terminal` 連結保留。安檢、核票和提領插在班次看板與候機窗之間，合計 18 站。這裡用同一張示範票練習辨識班號、座號和行李標籤，抵達段是另一個流程的示範，沒有模擬飛往他處。

| 區域 | 動手做 | 可以觀察什麼 |
|---|---|---|
| 報到與託運 | 領 IS 17 示範票、送行李上帶、選班次 | 櫃台、重量讀值、座位 3A、看板上的班號 |
| 安檢 | 送出、取回托盤 | 物品沿輸送帶移動，人的通道穿過旁邊的門框 |
| 候機與登機 | 核票後可步行穿過閘門，退回讀票機前可收票 | 兩翼退入機柱後通道才開放，玻璃外是同一架展示飛機 |
| 抵達與提領 | 循轉角到 01 轉盤，核對 IS 17，領回或送回橘色行李 | 行李從彎道轉上直線再到取件台。回程經候機窗、正門 |
| 原有戶外展示 | 回到車位、穿行客艙剖面、收好手提行李、查看拖車連接、看機翼和引擎 | 拖車、飛機和客艙剖面保留原位置與操作 |

可以用畫面按鈕或 F 走到每站，E 使用設備。也可以自由走。各站可獨立重試，沒有強制通關順序。

## 為什麼在入口旁做一座採光庭

- [Safdie Architects 的 Jewel Changi Airport 計畫](https://www.safdiearchitects.com/projects/jewel-changi-airport)把室內花園和旅客動線安排在同一個屋頂下。島上把花園縮小到等候座席旁，讓旅客進門就能記住回程方向。
- [Jewel 的 Rain Vortex](https://www.jewelchangiairport.com/en/attractions/rain-vortex.html)和 [Forest Valley](https://www.jewelchangiairport.com/en/attractions/forest-valley.html)提供天光、水和植栽引導視線的參考。島上用偏心環窗、木色放射肋、窄長後廊和條形天窗重新配置。水絲、水紋、風向袋是靜態造型，讀牌時不用為此持續重畫。
- 知識島是虛構場景。沒有匯入實景照片、建築圖或第三方模型。從候機窗和閘門看出去，是真正的島上機坪。玻璃會隨同一個場景受光，保留邊框與碰撞。

## 接上下一件設備

1. 在 `city/architecture/air-zones.js` 找到空的 `visitor-desk` 或 `arrival-wall`。每個展位用本地 X、高度、Z 和朝向定位，正 Z 指向讀者。空位沒有模型、阻擋、任務或進度。這兩個位置預留給薄型設施，安裝前要確認實際占地。
2. 在同檔 `airStations` 用展位鍵掛上模組。提供動作鍵和兩個狀態文字、占地、可操作區、觀看點、掛點、路線文字、到站提示及繪製函式。新設備可用 `roomAsset` 獨立載入。若中間是開啟後可穿越的通道，再給淨寬 `passage`，讀票區須在通道以外。可參看 `gate-1`。
3. `interior-plan.js` 使用相同安裝座生成碰撞、觀看點、互動、設備掛點與幾何變換。分區順序決定這一組設備的參觀順序。想改裝位置只改展位。原有報到櫃台等定位仍在 `airport-landside.js`，後廊隔牆和路徑轉折在 `air-zones.js`，牆飾、植栽及燈具細節在繪製函式。搬整棟改 `sites.js` 的地塊變換。增加不同形狀的房間仍要設計牆面、入口和迴轉空間。
4. 學習目錄與護照沒有增加重複資料。更新站數和設備測試，再檢查預留位置是否影響通行或窗景。接上已有的教材時要沿用穩定 ID。

## 載入與驗證

- 遠景只留輪廓。走近後保留街區路線、玻璃、屋頂、機坪與簡化窗內景。穿門進入 `airfield.envelope` 才請求室內模組。裝妥時切換窗內景，不換攝影機。從門口退出、飛離或換區時先釋放室內網格、圖集和裝置綁定。匯入中的工作取消後不掛回舊模型。瀏覽器可重用已下載的程式碼。
- `air/inside` 和外殼共計一個街區的常駐量，建造中暫存也納入全景峰值。單次檔案傳輸和場景上限沿用[島嶼驗收規範](README.md)。記憶體事件是資源估算，無法代表手機程序的實際用量。
- 在專案根目錄執行 `node checks/island/air-garden.mjs`、`node checks/island/routes.mjs`、`node checks/island/ownership.mjs` 和 `node checks/island/placement.mjs`。幾何測試包含穿門淨空、採光環、座位旁走道、池緣、閘翼及候機窗。改過壓縮來源時執行 `node checks/island/street-assets.mjs` 後用 `--check` 複查。
- 安裝 Python Playwright 和 Chromium 後執行 `python checks/island/terminal_door.py /tmp/terminal-proof`。可加 `--url` 指向正式頁面。此測試在瀏覽器中延遲或阻擋一條請求，檢查取消與原地重試，另用鍵盤步行穿過閘門。390px 為瀏覽器觸控模擬。
