# 第 74 批　觀月台的星星眨眼

共用入口為 `knowledge-city.html?place=observatory&goal=sky-twinkle`。走到西側入口也能直接點北側測量板。按 E 仍開啟原有的知識島星空望遠鏡，目鏡內的「星星眨眼」直接進實驗。測量板和原本七站共用 `skyDeck`。牌面、通行範圍與可點範圍引用 `city/architecture/sky-plan.js` 的 `meter`。西側支架下方的投影已反映在總平面圖的通行網格，沒有變更門口、引導站或道路。

## 觀測與比較

- 星圖沿用 HYG 4.1、Astronomy Engine 與同一個 UTC、地點和座標系。圓窗用 32° 視野將以目標為中心的真實星位投影到平面。只收地平線上、視星等不大於 5.1 的恆星。可在望遠鏡選恆星。原目標在地平線下，或選了月亮等其他天體時，會交代改選亮星。星表失敗時只留光學示意和重試鍵。
- 星光明暗使用教學訊號，與空氣溫度、天氣的現場測量分開。不同折射率使光束聚攏與分散。四秒內疊加 5、9 和 14 週期的三個分量，平均為 100%。以矩形曝光取平均，每 20 毫秒畫一點，波形播放速度為四分之一。曝光窗口可重疊。起伏為兩個顯示讀值相減，以百分點為單位。
- 把同一段亮度記下來，只改擾動或曝光時間再比較。平靜時單改曝光不會產生可區分的結果。同時改兩項會提示如何調回。開頁、看影片、尚未比較或由深連結進入都不蓋章。相同的地點、時刻和恆星只留最近一次的設定與進度在本頁記憶體。關閉即釋放觀測板、計時器和臨時星表，保留原本的目鏡與位置。
- 依據為 [Osborn 等人（2015）第 2、3 節](https://arxiv.org/abs/1506.06921)、[歐洲南方天文台 Adaptive Optics](https://www.eso.org/public/teles-instr/technology/adaptive_optics/)。星表採 David Nash／Astronomy Nexus 的 [HYG 4.1](https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg)，精簡星表沿用 CC BY-SA 4.0。星位計算沿用 Astronomy Engine 2.1.19（MIT）。

## 短片交接　82r6c

目前等候布丁交付 Helio 中文版原檔 `star_twinkle_hybrid_v4.mp4`。正式站沒有代替影片。沒有影片時，觀察卡顯示「測四秒星光 · 短片準備中」，卡片及入口測量板直接進實驗。星光封面由本頁樣式繪製。開觀察選單時不探測影片網址、不讀取播放器、海報或字幕。

拿到檔案後，先在倉庫根目錄檢查原片。第二行只在確認來源、中文版、授權及工作樹後使用。需要 FFprobe。檔案大小、影格尺寸和片長只能用來排除不符檔案，請對照交付來源及影片內容。

```sh
python checks/island/twinkle_v4.py /path/to/star_twinkle_hybrid_v4.mp4
python checks/island/twinkle_v4.py /path/to/star_twinkle_hybrid_v4.mp4 --prepare
```

檢查目標為 933,632 B、1280 × 720、28 秒。若交付版本不同先核對。`--prepare` 在工作樹新建 `assets/space/star_twinkle_hybrid_v4.mp4`，在 `city/challenge-labels.js` 的原 `twinkleSeal.clip.video` 設定相對網址，一併刷新島嶼、搜尋的共用名稱引用與搜尋入口。保留題名、地點與護照 ID。遇到已有檔案或已有影片設定會停下，避免覆蓋。沒有提交或部署動作。可依實際交付在同一筆 clip 加 `poster`、`captions`（WebVTT 網址）和 `transcript`（純文字），有提供才顯示。

試播時由廣場到觀月台開觀察卡，檢查此時短片相關請求為零。按「看 28 秒短片」才載入，在原場景上播放。關閉並檢查位置、鏡頭、護照不變。另按 3D 入口測量板，從頭播到結尾自動進測量板，驗證「直接測量」與斷線重試。從望遠鏡進入仍直接測量。記錄一組，單改大氣擾動或曝光時間再比較，確認才蓋章，重開讀值仍在。另查搜尋、護照返回、影片網址與實際傳輸，候選三寬及非作者通過後才上線。正式站用無攔截的瀏覽器重新播放原片，回報頁尾、檔案比對及等待布丁複驗。

下方的 `twinkle_walk`、`twinkle_edges` 與 `twinkle_flat` 涵蓋待片入口。接片後，原本預期直接進測量板的步驟要先按「直接測量」，播放另驗。`twinkle_media` 僅使用本機測試圖驗證單檔、字幕、按需載入、播放完銜接、斷線與重試，不能當作 v4 播放證明。

## 測試

在倉庫根目錄執行。產物用 esbuild 0.25.12。重建時省略 `--check`。

```sh
node checks/island/sky-assets.mjs --check
node checks/island/street-assets.mjs --check
node checks/island/plan/build.mjs --check
node checks/island/sky-housing.mjs
node checks/island/sky.mjs
node checks/island/twinkle.mjs
node checks/island/learning-lights.mjs
python checks/island/twinkle_walk.py --out /tmp/sky-visit --width 1280 390 320
python checks/island/twinkle_edges.py --out /tmp/sky-errors --width 320
python checks/island/twinkle_flat.py --out /tmp/sky-flat --width 390
python checks/island/twinkle_media.py --out /tmp/sky-clip
python checks/island/challenge_search.py /tmp/sky-search --kind twinkle --width 390 --links
python checks/island/space_trials.py --out /tmp/sky-phase --width 390 --only island
python checks/island/space_trials.py --out /tmp/sky-older --width 320 --only shared
python checks/island/observatory.py --only memory --cycles 1 --width 390 --out /tmp/sky-path
```

`twinkle_walk.py`、搜尋與既有觀月台測試接受 `--url`，請給完整的正式島嶼頁面網址。斷線、取消與短片接續另在本機跑。短片測試只在暫存目錄用 FFmpeg 生成無聲測試圖，連線攔截也只存在於測試頁。瀏覽器模擬寬度不等於實體手機。場景預算列出可追蹤的資源與工作區估算，包含疊加時原本的望遠鏡。另計播放器預留的三幀 YUV 4:2:0、合成面和壓縮檔，無法代表作業系統實際 RAM。
