# 第 74 批　觀月台的星星眨眼

共用入口為 `knowledge-city.html?place=observatory&goal=sky-twinkle`。走到西側入口也能直接點北側測量板。按 E 仍開啟原有的知識島星空望遠鏡，目鏡內的「星星眨眼」直接進實驗。測量板和原本七站共用 `skyDeck`。牌面、通行範圍與可點範圍引用 `city/architecture/sky-plan.js` 的 `meter`。西側支架下方的投影已反映在總平面圖的通行網格，沒有變更門口、引導站或道路。

## 觀測與比較

- 星圖沿用 HYG 4.1、Astronomy Engine 與同一個 UTC、地點和座標系。圓窗用 32° 視野將以目標為中心的真實星位投影到平面。只收地平線上、視星等不大於 5.1 的恆星。可在望遠鏡選恆星。原目標在地平線下，或選了月亮等其他天體時，會交代改選亮星。星表失敗時只留光學示意和重試鍵。
- 星光明暗使用教學訊號，與空氣溫度、天氣的現場測量分開。不同折射率使光束聚攏與分散。四秒內疊加 5、9 和 14 週期的三個分量，平均為 100%。以矩形曝光取平均，每 20 毫秒畫一點，波形播放速度為四分之一。曝光窗口可重疊。起伏為兩個顯示讀值相減，以百分點為單位。
- 把同一段亮度記下來，只改擾動或曝光時間再比較。平靜時單改曝光不會產生可區分的結果。同時改兩項會提示如何調回。開頁、看影片、尚未比較或由深連結進入都不蓋章。相同的地點、時刻和恆星只留最近一次的設定與進度在本頁記憶體。關閉即釋放觀測板、計時器和臨時星表，保留原本的目鏡與位置。
- 依據為 [Osborn 等人（2015）第 2、3 節](https://arxiv.org/abs/1506.06921)、[歐洲南方天文台 Adaptive Optics](https://www.eso.org/public/teles-instr/technology/adaptive_optics/)。星表採 David Nash／Astronomy Nexus 的 [HYG 4.1](https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg)，精簡星表沿用 CC BY-SA 4.0。星位計算沿用 Astronomy Engine 2.1.19（MIT）。

## Helio 中文短片 v4　82r6e

觀察卡、播放層、測量板的「怎麼讀圖與資料來源」及[島上短片](videos.md)共讀 `star-twinkle`。YouTube 另開新版。島內播放器沿用下方原檔，深藍版要等收到原檔並重驗字幕後再換。

使用者提供的原片 `assets/space/star_twinkle_hybrid_v4.mp4` 為 933,632 B、1280 × 720、27.990 秒、671 幀。H.264 與 AAC 原封不動。SHA-256 為 `1d60e861725773492b5d8a9cb604e410388e390be5361a93b689333f2a1e09bd`。依畫面文字和時間加上九段繁中 WebVTT，讓窄螢幕在原生控制列展開時仍能讀字幕。字幕稿和放大字幕共用同一份 VTT。檔案網址登記在原有 `twinkleSeal.clip`，沿用 `sky-twinkle` 和原本的護照紀錄。

- 廣場 → 觀月台 → 觀察。這時不建立影片元素，也不要求播放器、影片或字幕。只有按「看 28 秒短片」或點場中的星星眨眼測量板才載入。瀏覽器若不允許帶聲播放，按播放器的播放鍵即可。關閉釋放媒體及預留空間，原本的位置與鏡頭保留。
- 自然播完或按「直接測量」會進入大氣擾動滑桿。按「記下這次」，只改一項，再比較。搜尋、護照返回與望遠鏡內的同名按鈕仍直接到測量板，不會自動播放。短片或測量板載入失敗可重試。
- 首載上限 896 KiB。觀月台 96 KiB 計入建築、播放器程式、望遠鏡與放大後完整的 5,070 星表。只將明確點選的 MP4 和 WebVTT 另列，每次上限 1 MiB。實走記錄保留每筆請求及合計，包含中途關閉後再點一次的傳輸。24 MiB 場景上限包含播放預留。
- `twinkle_play.py` 走第一輪中斷、第二輪自然播完、測量對照與護照返回，不攔截、不跳時間。正式站另傳入 `--url` 與 `--source`（頁尾的完整程式 commit）。`twinkle_media.py` 僅用本機測試檔驗證中斷與重試。它的畫面不能用作實片證據。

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
python checks/island/twinkle_v4.py
python checks/island/twinkle_play.py --out /tmp/sky-live-clip --width 1280 390 320
python checks/island/twinkle_walk.py --out /tmp/sky-visit --width 1280 390 320
python checks/island/twinkle_edges.py --out /tmp/sky-errors --width 320
python checks/island/twinkle_flat.py --out /tmp/sky-flat --width 390
python checks/island/twinkle_media.py --out /tmp/sky-clip
python checks/island/challenge_search.py /tmp/sky-search --kind twinkle --width 390 --links
python checks/island/space_trials.py --out /tmp/sky-phase --width 390 --only island
python checks/island/space_trials.py --out /tmp/sky-older --width 320 --only shared
python checks/island/observatory.py --only memory --cycles 1 --width 390 --out /tmp/sky-path
```

`twinkle_walk.py`、搜尋與既有觀月台測試接受 `--url`，請給完整的正式島嶼頁面網址。斷線和取消在本機測試，檢查原片使用 FFmpeg 和 FFprobe，可另傳附件路徑給 twinkle_v4.py 進行逐位元組核對。瀏覽器模擬寬度不等於實體手機。場景預算列出可追蹤的資源與工作區估算，包含疊加時原本的望遠鏡。另計播放器預留的三幀 YUV 4:2:0、合成面和壓縮檔，無法代表作業系統實際 RAM。
