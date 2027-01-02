# 三座廣場入口

在[知識島嶼](../../knowledge-city.html)選擇「開始漫步」，從前方的物理實驗樓進門。出館後沿廣場往東，依序可到美術館與博物館。「地圖 → 顯示設定 → 收起建築標示」可看沒有招牌的街景。室外只有入口和簡短前廳，展項在原本各自的室內。行走穿過門檻與直接點選沿用同一套進出館機制。

## 參照與改作

| 地點 | 設計參照 | 島上的取捨 |
| --- | --- | --- |
| 物理實驗樓 | [CERN 科學與創新球館](https://visit.cern/globe)使用五種木材。 | 取木構包覆曲面的做法，以半球形青綠罩和淺色肋條標出入口。金屬排氣筒、管線和前廳原子圖案依島上用途設計。 |
| 美術館 | [巴黎路易威登基金會建築](https://www.fondationlouisvuitton.fr/en/fondation/the-building)以曲面玻璃分成十二片帆。 | 以五道彩色曲面及三角玻璃門屏呈現光線與色彩。街景試燈只加強入口辨識，館內投影實驗仍使用原來的光學模型。 |
| 博物館 | [大英博物館建築說明](https://www.britishmuseum.org/about-us/british-museum-story/architecture)提及古希臘風格柱列、三角山牆與階梯。 | 兩對柱子勾勒門洞，階座留在兩側，中央保持平坦。山牆扇形浮雕、背面石花窗紋樣與內部《迴帶》展示屬島上設計。 |

以上三處為原創、縮尺的教學入口。參照資料查閱於 2026 年 12 月 25 日。側牆、屋頂、背面與室內均為設計示意，沒有沿用參照網站的照片或模型。

## 修改與驗收

- `city/places.js` 的 `doors` 保存 ID、占地、位置、朝向、門寬和出館落點。碰撞與室內切換沿用這筆資料。`buildPavilion` 使用同一筆位置和朝向，牆面細部、造型高度和色票是局部設計值。招牌沿用 `city/landmarks.js` 裡的相對掛點。美術館往北退 2.67 個島內距離單位，`site.forecourt` 記錄前庭深度。廣場水池、銅桿與視差 A、B 標記未移動。三個落點正前方均可直走回門內。
- `city/walk.js` 的窄屏門口視角會隨朝向和距離平滑調整。正對門牌時保留下方任務、行進方向、距離時間及小地圖，轉過頭繼續顯示浮動引導。320 × 568 進門後會將加高的操作區移進可視範圍，讀完回到相同的場景。
- 每館的外殼、玻璃與試燈各為一個網格。材質與街區共用，無外掛圖片、GLB 或光源貼圖。三處都從正門前開始載入，走遠才釋放。屋頂保留飛越間隙，沒有新增屋頂降落區。
- 執行 `node checks/island/street-assets.mjs` 產生發布模組。若需要更新總覽圖，先改好 importmap，再執行 `python checks/island/plaza_poster.py city/campus.webp`。圖檔由島上實際的 WebGL 畫布直接產生。這個命令只用於重製靜態圖。
- `node checks/island/pavilions.mjs` 檢查兩種擺位、透視、門口、進路、招牌前緣與限高。`node checks/island/rooms.mjs` 檢查室內外隔離。`python checks/island/rooms.py --width 390 --captures /tmp/plaza` 用網站入口操作實驗、回到原狀、走出再進門。可改 320 或 1280，另加 `--street` 沿街步行，或 `--flat` 模擬 3D 模組下載失敗。正式站需另傳 `--url https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html`。

### 從廣場直接走進實驗樓

沿箭頭穿過原子浮雕旁的門洞，看到雙縫裝置再按「互動」。地面能直接走通，保留原有的量子實驗室與發射操作。向外轉頭會從原門看到廣場與學校。親自走過門檻保留腳步的餘量、朝向和俯仰。按「出館」仍可直接到看得見招牌的門外落點。

實驗樓的室內入口與街上門檻共用軸線及原點。兩邊採用同一台相機，按四邊門框與門檻平面裁切對面的畫面。兩側都沿用現場模型、時段和光線。只有門洞入鏡才畫另一面。[博物館與美術館](gallery-sill.md)沿用同一個處理方式。美術館較廣場退後 2.67 公尺，繪製另一側時用入口資料換算視角。

`python checks/island/lab_sill.py --width 390 --out /tmp/lab-door` 可從廣場用觸控步行進館、發射、轉身、離開並檢查釋放。加 `--software` 測試無 WebGL 的軟體繪圖。腳本保留進出鏡頭、視角截圖及實際載入明細。首載計到廣場，開始漫步後的室內預載單獨列計。

### 《迴帶》的近看與備援

已進入展廳時，按「近看《迴帶》」直接啟用沿邊追蹤模型，保留 4 比 3 的顯示空間。模型沒有成功啟動時才請求靜態備援圖。未能載入圖片時可在原視窗重試，仍可展開解說。作品原圖、獨立實驗與資料庫路徑不變。

- 在專案根目錄以 ImageMagick 重製備援版本，執行 `convert city/ribbon.webp -strip -resize 640x480 -define webp:method=6 -quality 76 city/ribbon-preview.webp`。
- `python checks/island/museum_load.py --out /tmp/island-museum --width 390 --cases trace still retry` 用新瀏覽環境分別測兩圈回起點、攔截追蹤模組、再讓圖片首次載入失敗後重試。每條路徑皆驗讀解說、回到展品、出館與回廣場，並合計從廣場出發後的全部新增請求。正式站需加上前述網址。
