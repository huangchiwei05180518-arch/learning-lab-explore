# 博物館三廳環線

[進入博物館](../../knowledge-city.html?place=museum)後可立即近看《迴帶》，或從左右門洞自由走。F 依次走到六個觀察點，途中可停下。E 在展項前互動，手機點當下的操作鍵。出館走回同一扇門，或按「出館」回到該門前。

沿用[大英博物館建築說明](https://www.britishmuseum.org/about-us/british-museum-story/architecture)所介紹的柱廊和有頂公共中庭作為辨向參考。曲面採光頂下的銅色雕塑、雙側門洞、各廳色帶和動線是知識島的原創設計。採光頂和窗使用有背板的霧化透光層、反光帶與窗框。室內採獨立座標，出入口之外不畫虛構的戶外景色。

| 觀察點 | 動作和回程 |
|---|---|
| 雕塑展廳 | 在展座前跟著原作的同一條亮邊走兩圈，關閉後看得到原來的位置、下一個新手目標與距離 |
| 光影廳 | 從前側門進入，移動影偶。原皮影小試驗的六格距離、倍率與展廳的燈、偶、幕同步 |
| 舞台側面 | 轉到側面，對照燈的位置與影偶的距離 |
| 雕塑背面 | 穿過後側門，繞到《迴帶》另一面 |
| 製糖工藝廳 | 從後側門進入，試壓甘蔗。比較兩個出口，可在原地開「製程與來源」和復原。這是簡化教具，未重建歷史原機 |
| 回到出口 | 由另一道門回到中廳，看出口標示往中央廣場，或繼續探索 |

保留 [原雕塑連結](../../knowledge-city.html?exhibit=museum-ribbon)、[右門廊皮影](../../knowledge-city.html?exhibit=museum-shadow)、美術館的影偶和 [糖廠原實驗](../../qiaotou-experiment.html)。沿用 city-museum-ribbon、city-museum-shadow、qiaotou-sugar-press，沒有新增學習目錄或護照項目。

## 展位和載入

- 廣場的門由 `places.js` 決定。館內的寬度、門洞、分區、可走邊界、設備占地、站位和觀察點來自 `city/architecture/museum-layout.js`。原點跟門口的展廳位置一致，街上的門面可另行移動。四個門洞採同一組可走範圍及裝飾定位。柱腳、端牆和投影幕仍有專用淨空。
- 沿用航廈的 `interior-plan.js` 安裝座。未掛載的 north-wall、wing-panel 與 mill-wall 不產生實體、碰撞、按鈕、導覽站或學習進度。對一個空展位掛上已有核准來源的設備，提供占地、操作區、觀看點、提示、掛點和延遲繪製函式，可自動得到導覽站與雙狀態控制。全新的操作方式、活動門和特殊視角仍需提供對應行為與動線檢查。新增展品須另確認教材、來源與授權。
- 室內殼與拱頂、燈、材質及門窗繪法留在 `museum-interior.js`。走近門口或直接入館才載入該檔、`museum-objects.js` 與 `press-rig.mjs`。壓榨機沿用原實驗的幾何與讀值，開說明時才讀取原實驗的製程說明和來源。離開釋放場景、圖集、動態部件及控制註冊，瀏覽器可保留模組快取。失敗時仍有原圖和「原地重試」，舊請求晚到不得掛回街上。
- [驗收與載入預算](README.md)分開記錄網站檔案、實際網路傳輸與含基礎場景的資源估值。模型交接包不由網站下載。

## 重跑

```sh
node checks/island/museum-loop.mjs
node checks/island/rooms.mjs
node checks/island/ownership.mjs
node checks/island/street-assets.mjs --check
python checks/island/gallery_tour.py /tmp/museum-tour --width 390 320 1280
python checks/island/museum_edges.py /tmp/museum-network --width 390
python checks/island/museum_entry.py /tmp/museum-early --width 390 --early
python checks/island/rooms.py --width 390 --links
python checks/island/rooms.py --width 390 --recovery
python checks/island/press_compat.py /tmp/sugar --width 390 1280
```

瀏覽器腳本預設用本機靜態服務。可加 `--url` 指向正式站的知識島嶼頁。延遲、取消、請求失敗由測試瀏覽器單獨模擬。390 和 320 是觸控模擬寬度。
