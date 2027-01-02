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

## 飛行展廊的配置

1. 在第九站提領區回頭，循木牆上的「飛行展廊」牌直行。跨過門檻後，按 F 或點「下一步」會改走展品導覽。末站經原門回到抵達區，接上「坐席旁看窗外」。原本的 18 站和三臺互動設備沿用。
2. 只將新展品附加到 [air-collection.js](../../city/architecture/air-collection.js) 的 `airWorks`。每筆資料有唯一的 `id`、不同的短標題 `name`、一行觀察提示 `note`、`size:[正面寬,深,高]` 及造型。可選現有模型 `rib`、`bypass`，也可以只在這筆資料的 `parts` 指定全新組件。每組為 `[色碼,中心X,中心Y,中心Z,寬,高,深,可省略的轉角]`，以展品的三個尺寸為單位，正 Z 朝訪客。以 `size` 容納整件模型。給窄件和讀牌位置的淨寬是 1.567 m，深度至多 1.39 m，高度至多 1.68 m，需從實際觀察點看得到牌面。
3. [後廊配置](../../city/architecture/air-plan.js)依 [共用展廊](../../city/architecture/teaching-wing.js) 從 Z 76.314 向後接續。每件長度為正面淨寬加 0.645 m，首尾各一面 0.155 m 端牆。展座、牆、地面、玻璃、屋脊、燈、窗外花臺、導覽站、步道和避碰跟同一份位置資料。空清單不建展廊，原木牆、行李牌及後方綠籬完整保留。報到、托盤、閘門與提領設備各有實際操作位置，沒有待填空位。
4. 在專案根目錄用 `node checks/island/air-growth.mjs`。加上 `--empty` 驗空清單，`--deep` 驗長廊。用 `python checks/island/line2/wing-growth.py air /tmp/air-report /tmp/air-add /tmp/air-back` 建立兩個新測試目錄及檔案比對表。附加的風向袋只有資料與造型組件，移除後核對每個原始檔。再於原始版、加展版、撤展版各從 `checks/island/line2` 執行三寬實走，詳見 [實走說明](line2/README.md)。確認實際載入與記憶體峰值，再交付新展。

## 公共區設備與展品分工

報到、託運、安檢、登機與提領按原 18 站路線體驗。空白定位鍵 `visitor-desk` 和 `arrival-wall` 過去沒有模型、教材或進度。原抵達牆的位置現為展廊通道。新增展品請沿用展廊清單，勿往原通道擺設備。

擴充既有公共區設備時，先核對 `air-zones.js` 各支既有設備和走道。新的站位與模組使用同一個鍵，提供動作、狀態、占地、操作區、觀看點、掛點、導覽文字與繪製函式。`interior-plan.js` 依同一組座標建立碰撞與互動。引用已有教材時保留穩定 ID，並測試設備的操作和回程。

## 載入與驗證

- 遠景只留輪廓。走近後保留街區路線、玻璃、屋頂、機坪和簡化窗內景。天窗和水簾、水盆始終在一起。朝入口步行，進入距門檻 1.72 個本地單位內的通道就開始準備植栽、旅客服務和安檢設備。沿街經過或在門前轉頭不會啟動預載。裝妥時切換窗內景，不換攝影機。跨進 `airfield.envelope` 才會啟用室內操作和載入提示。出門 0.25 個單位、飛離或換區時釋放室內網格、圖集和裝置綁定。匯入中的工作取消後不掛回舊模型。瀏覽器可重用已下載的程式碼。
- `air/inside` 和外殼共計一個街區的常駐量，建造中暫存也納入全景峰值。單次檔案傳輸和場景上限沿用[島嶼驗收規範](README.md)。記憶體事件是資源估算，無法代表手機程序的實際用量。
- 在專案根目錄執行 `node checks/island/air-garden.mjs`、`node checks/island/routes.mjs`、`node checks/island/ownership.mjs` 和 `node checks/island/placement.mjs`。幾何測試包含穿門淨空、採光環、座位旁走道、池緣、閘翼及候機窗。改過壓縮來源時執行 `node checks/island/street-assets.mjs` 後用 `--check` 複查。
- 安裝 Python Playwright 和 Chromium 後執行 `python checks/island/terminal_door.py /tmp/terminal-proof`。可加 `--url` 指向正式頁面。此測試在瀏覽器中延遲或阻擋一條請求，檢查取消與原地重試，另用鍵盤步行穿過閘門。390px 為瀏覽器觸控模擬。
