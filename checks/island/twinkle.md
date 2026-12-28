# 第 74 批　觀月台的星星眨眼

共用入口為 `knowledge-city.html?place=observatory&goal=sky-twinkle`。走到西側入口也能直接點北側測量板。按 E 仍開啟原有的知識島星空望遠鏡，目鏡內的「星星眨眼」直接進實驗。測量板和原本七站共用 `skyDeck`。牌面、通行範圍與可點範圍引用 `city/architecture/sky-plan.js` 的 `meter`。西側支架下方的投影已反映在總平面圖的通行網格，沒有變更門口、引導站或道路。

## 觀測與比較

- 星圖沿用 HYG 4.1、Astronomy Engine 與同一個 UTC、地點和座標系。圓窗用 32° 視野將以目標為中心的真實星位投影到平面。只收地平線上、視星等不大於 5.1 的恆星。可在望遠鏡選恆星。原目標在地平線下，或選了月亮等其他天體時，會交代改選亮星。星表失敗時只留光學示意和重試鍵。
- 星光明暗使用教學訊號，與空氣溫度、天氣的現場測量分開。不同折射率使光束聚攏與分散。四秒內疊加 5、9 和 14 週期的三個分量，平均為 100%。以矩形曝光取平均，每 20 毫秒畫一點，波形播放速度為四分之一。曝光窗口可重疊。起伏為兩個顯示讀值相減，以百分點為單位。
- 把同一段亮度記下來，只改擾動或曝光時間再比較。平靜時單改曝光不會產生可區分的結果。同時改兩項會提示如何調回。開頁、看影片、尚未比較或由深連結進入都不蓋章。相同的地點、時刻和恆星只留最近一次的設定與進度在本頁記憶體。關閉即釋放觀測板、計時器和臨時星表，保留原本的目鏡與位置。
- 依據為 [Osborn 等人（2015）第 2、3 節](https://arxiv.org/abs/1506.06921)、[歐洲南方天文台 Adaptive Optics](https://www.eso.org/public/teles-instr/technology/adaptive_optics/)。星表採 David Nash／Astronomy Nexus 的 [HYG 4.1](https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg)，精簡星表沿用 CC BY-SA 4.0。星位計算沿用 Astronomy Engine 2.1.19（MIT）。

## 短片交接

正式影片、封面、WebVTT 和逐字稿仍待取得。站上沒有測試片或空播放鈕。正式成品確認後，在 `city/challenge-labels.js` 的 `twinkleSeal` 補上 `clip`，欄位為 `poster`、`video`、`captions` 和純文字 `transcript`。前三欄為相對於島嶼頁面的資產網址，或支援跨來源讀取的 HTTPS 網址。沿用這筆紀錄的題名、地點和護照章。更新快取版號時同步更新島嶼 import map、搜尋頁的入口程式與搜尋對共用名稱的引用。

有完整素材時，觀察卡顯示封面，卡片與實體牌共用 `short-lesson.js`。只有點擊才會要求影片與字幕。播放完或略過會回到同一塊實驗板。字幕載入失敗仍有逐字稿。先確認 720p、影片不超過 1 MB，畫面與字幕一致、授權及來源無誤，再實走三寬與複驗。收到正式版才可驗收影片，保留工作板待勾。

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
