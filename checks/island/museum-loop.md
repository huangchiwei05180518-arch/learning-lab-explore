# 博物館三層參觀動線

從[博物館入口](../../knowledge-city.html?place=museum)進入。可直接近看《迴帶》，或按 F 循主導覽走十二站。按 E 使用眼前設備。觸控用「下一步」和「互動」。再按一下「停下來」可自由探索。走進後展廊會切換成該層的作品導覽。

廣場柱廊和採光中庭參考[大英博物館](https://www.britishmuseum.org/about-us/british-museum-story/architecture)，環形坡道參考[古根漢美術館](https://www.guggenheim.org/about-us/architecture/frank-lloyd-wright-and-the-guggenheim)。中庭後方的坡道每繞一圈上升一層。樓層和展覽內容為知識島嶼的設計。

| 樓層與主題 | 分區 | 觀察與回程 |
|---|---|---|
| 1F 人文與藝術 | 陶藝、雕塑、光影 | 由展座前進入光影區，側看影偶，從雕塑背後轉到陶藝區。西側展廊起始作品為「雙耳彩陶」。 |
| 2F 產業與交通 | 製糖工藝、蒸汽動力、鐵道交通 | 走坡道上樓，從側門到壓榨機前比較兩個出口。可在原地打開製程說明，復原後查看蒸汽與車輪連桿。 |
| 3F 自然史 | 岩石礦物、鯨類骨骼、珊瑚生態 | 從脊椎找到尾端，再比較岩層和珊瑚的形狀。循原坡道返回一樓出口。 |

保留 [原雕塑連結](../../knowledge-city.html?exhibit=museum-ribbon)、[右門廊皮影](../../knowledge-city.html?exhibit=museum-shadow)、美術館的影偶和 [糖廠原實驗](../../qiaotou-experiment.html)。沿用 city-museum-ribbon、city-museum-shadow、qiaotou-sugar-press，沒有新增學習目錄或護照項目。

## 沿著《迴帶》走

進館後按「近看《迴帶》」或 E。拖動青點、拉進度尺或按「沿邊走一圈」，在白圈的相對側停下。再走一圈，兩個記號應重合，下一站顯示在下緣。開啟「看作品解說」或「問問展品」後可原地收合。鍵盤操作可用 Tab 依序選取控制，方向鍵微調，Enter 自動前進。Esc 先收起展開的解說，再離開近看。

- 取景由 [gallery-focus.js](../../city/gallery-focus.js) 借用行走中的畫布和相機，暫收遠方導覽、保留展座標題。畫布留在原網頁位置，開合時不挪動下方入口。離開近看會恢復指示、角度和位置。場景內的標記由 [ribbon-room.js](../../city/ribbon-room.js) 讀取已安裝的亮邊管線頂點，逐段投影。背面標記保持可見，以便追蹤。正式展間不另建雕塑。
- [既有獨立實驗](../../ribbon-experiment.html) 和島上操作共用圈數與回饋。無法取得室內模型時仍可用標明的平面備援。若追蹤程式也載不到，可重試作品圖並閱讀解說。沿用 [MathWorld 對 Möbius Strip 的說明](https://mathworld.wolfram.com/MoebiusStrip.html)與原作品稿。
- 驗收正面、背面、拖曳及下一站。另驗實驗室舊連結、展廊返回、同館的光影區、載入失敗重試與場館釋放。測試分開記錄首次進島、進館、打開操作後才下載的檔案。

## 皮影小試驗

從光影區或右側門廊選「試皮影」。先選「靠燈」或「靠幕」，選擇只記下猜測。燈和幕固定，在幕前左右拖鳥偶，看幕上影子變大或縮小。也能按方向鍵移動距離滑桿。離燈 2、3、4 格時，影子分別高 3、2、1.5 格。移動後可對照猜測，按「再猜一次」只會清除猜測，影偶留在原位。也可以直接拖動觀察。打開「看原理解說」才顯示側視圖。美術館沿用本次離燈距離，關閉會退回各自的參觀位置。

- [舞台](../../city/shadow/room.mjs)從兩館既有的鳥偶和幕上影子取得位置，依[共用距離模型](../../city/shadow/model.mjs)取景，透過原來的畫布和館內通道靠近作品。狀態只保存當次操作，原有實驗與目錄不變。
- 拖動、滑桿和說明使用同一個距離值。驗收依操作前後的畫面像素量影高。另在本機檢查右門廊載入途中取消、無 WebGL、繪圖中斷與模組重試。故障時可用有標記的平面操作或三組圖表。

## 展廊與載入

- 廣場入口由 `places.js` 決定。館內的門洞、坡道、常設設備占地、觀察點及導覽使用 [museum-layout.js](../../city/architecture/museum-layout.js)。常設雕塑、影偶與壓榨機各有實際操作位置。
- 每層西側分區後牆都是該層展廊起點。要延伸其中一層，直接在 [exhibition-data.js](../../city/architecture/exhibition-data.js) 的 `collection` 末端附加 `host:'museum'`、`floor` 和作品資料。原有展品、入口及其他樓層不動。沒有展品時該層後牆封閉。詳見[增撤展驗證](collection-growth.md)。
- 室內殼與拱頂、燈、材質及門窗繪法留在 `museum-interior.js`。走近門口或直接入館才載入該檔、`museum-objects.js` 與 `press-rig.mjs`。壓榨機沿用原實驗的幾何與讀值，開說明時才讀取原實驗的製程說明和來源。離開釋放場景、圖集、動態部件及控制註冊，瀏覽器可保留模組快取。失敗時仍有原圖和「原地重試」，舊請求晚到不得掛回街上。
- [驗收與載入預算](README.md)分開記錄網站檔案、實際網路傳輸與含基礎場景的資源估值。模型交接包不由網站下載。

## 重跑

```sh
node checks/island/museum-loop.mjs
node checks/island/ribbon_room.mjs
node checks/island/shadow_room.mjs
python checks/island/shadow_room.py --out /tmp/shadow-room --width 1280 390 320 568 844
python checks/island/shadow_recovery.py --out /tmp/shadow-recovery
python checks/island/ribbon_room.py --out /tmp/ribbon-room --width 1280 390 320 568 844
python checks/island/museum_load.py --out /tmp/ribbon-retry --width 320 --cases trace retry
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
