# 觀月台的太陽系模型

## 從路口走進來

1. 在中央廣場開地圖，選「觀月台」，過指標後向右看黃銅桌。走到桌邊點模型或按 E。也能在觀月台的「觀察」直接選「操作太陽系模型」，或由望遠鏡切到「太陽系模型」。
2. 先在「看得見模式」選土星，拖曳看看環的兩面，按「側看環」看它變成細線。按「量傾角」，比對金色箭頭和垂直公轉面的藍色虛線。選地球、金星、天王星，試著找出角度超過 90° 的兩顆。
3. 回全貌，切到「真比例模式」。行星比一個螢幕像素還小時，看空心圈、下方的投影直徑與比例尺。點「內行星」縮小範圍，再點「全八顆」。天體靠得太近時，可從下方目前天體的名稱打開完整清單。
4. 點日期輸入 UTC，或用前後 1 天、30 天比較。同一次造訪，改過的時間會交給望遠鏡和下一趟登艙。選桌面日期可以和實體桌比對。全貌播放每秒 7 天，近看每秒 6 小時。背景分頁會暫停。
5. 在火星近看開「導覽」，讀火星文章，再關閉，應保留相同的畫面、時間與朝向。「回到原處」回到剛才桌邊。「回廣場」可直接離開。全程在原頁，沿用同一份場景、地點、文章與實驗資料。

鍵盤聚焦畫布時，0 選太陽，1 到 8 依距日順序選行星。方向鍵轉動，Enter 切換全貌和近看，空白鍵播放或暫停，Esc 先收起面板，再從近看回全貌。減少動態效果時直接切換鏡頭。

## 哪些量可以比較

- 望遠鏡是從觀測位置看天空。桌上模型是以太陽為中心的三維視圖，選定 UTC 後用 Astronomy Engine 2.1.19 計算位置、速度和自轉軸，轉為 J2000 黃道座標。改緯度會改變地平線方向，同一時刻的日心位置則相同。
- 真比例以 1 AU 等於 149,597,870.7 公里換算。正射相機在縮放時保持距離與赤道半徑同尺。斜看時，深度方向仍有投影縮短。圓圈、文字、箭頭、量角輔助線和桌面支架是導引。看得見模式各自壓縮軌道並放大天體，保留軌道平面和當時日心方向。
- 由當時位置 r、速度 v、兩體重力參數 μ 求角動量 h = r × v 及偏心向量 e = (v × h) / μ − r / |r|。軌道線是當下的密切橢圓。播放每次重新讀星曆，能看到各行星不同的公轉速度。旋轉視角時，以橢圓兩個半軸投影的矩陣求畫面上的長短軸。
- 傾角是公轉角動量與自轉角動量的夾角。金星和天王星自轉為逆向。量角時兩條軸都平行畫面，可直接讀角。太陽以黃道面為參考。側看環時保留約 2° 視角，讓零厚度環仍可辨認。素材來源見 [天文來源表](../../vendor/ASTRONOMY-SOURCES.txt)。光照、地貌經度和環厚作示意，請勿用於導航。
- 黃銅桌依 2000-01-01 12 時 UTC 的看得見模式製作，桌牌標出時間。`city/architecture/sky-plan.js` 的 `orrery` 在 `sites.js` 的 `skyDeck` 座標內。`mount`、`footprint`、`views`、`ports` 和 `reach` 供模型、碰撞、視點與操作共用。移桌還須檢查指標朝向、視線和步道。模型本身的支架、桌面刻度和指標位置在 `sky-studio.js`，周邊轉折與地形不隨桌子移動。


## 重跑驗收

在專案根目錄執行。需要 Node、esbuild 0.25.12、ImageMagick 7.1.1-43 含 WebP 編碼器、Python、Playwright 和 Chromium。可設 `ESBUILD` 與 `MAGICK` 指向對應執行檔。產生資源時依序移除三個 `--check`。圖檔逐位元組檢查依賴相同編碼器版本。

```sh
node checks/island/sky-assets.mjs --check
node checks/island/solar-assets.mjs --check
node checks/island/orrery-assets.mjs --check
node checks/island/orrery.mjs --json
python checks/island/orrery.py --out /tmp/orrery --width 390
for width in 320 568 1920
do
  for route in tour arrival reader
  do
    python checks/island/orrery.py --out /tmp/orrery --width "$width" --only "$route"
  done
done
python checks/island/observatory.py --out /tmp/orrery-sky --width 390 --only sizes
```

用 `--url` 指定完整正式頁網址可以重跑線上路線。`tour` 從廣場開地圖，到觀月台後按方向鍵、拖曳轉向並實際走到模型。沒有直接寫座標。`arrival` 刻意延遲觀月台近景並比較畫面、提示和目錄的位置，`layouts` 量原生與頁內全螢幕，`fallback` 擋特定檔案或中斷繪圖，`pace` 記錄各模式播放時實際更新。390 px 是 Chromium、DPR 2、SwiftShader 觸控模擬。實機與 Safari 需分別驗證。

- `sizes` 使用新的瀏覽器環境，記錄 Navigation Timing、Resource Timing 的 `encodedBodySize` 和 `decodedBodySize`。傳輸統計排除已快取的資源和 HTTP 標頭。廣場上限 896 KiB，從廣場進觀月台開模型並近看所有行星合計 96 KiB、解碼 320 KiB，改進望遠鏡放大也從冷廣場獨立量測。不同課程照實另列。廣場不請求模型資源，直接開模型也不請求恆星表。五張較大的表面有遠近兩種解析度，其餘共用小圖。
- `arrival` 另從入口「觀察」開模型，停住火星與月球文章回應 700 毫秒。月球首次刻意回傳不完整的 HTML，再從原地重試。比對閱讀窗和關閉鍵的尺寸、位置及中心是否可點。返回觀月台和廣場後，未捲動畫面前先核對地點與全螢幕鍵仍在視窗內。四種尺寸分別為 320×568、568×320、390×844 和 1920×959，與 `tour`、`reader` 相同。
- `reader` 分別打開火星與地月原文，捲動到全部圖片，再逐張放大原圖、回文章與模型。使用既有 `city/reading.js` 的 `photoSizes` 載入八張預覽，維持原授權與文章網址。主動選讀的每篇和按圖展開的原圖分開記錄，先查整篇預覽小於 96 KiB，再核對各張原圖僅在點擊後才送出。閱讀前後比較同一張畫布的預乘透明度 RGBA 與原位置。
- `memory` 每次載齊所有遠近材質，離開後走到太空中心，登艙、停靠、登月、返航，走回同一觀月台，連續三趟。核對發射和登月時間、載入順序、釋放與 WebGL 配置。峰值為含底景、街區、教具、緩衝及估算暫存的場景資源，上限 24 MiB。Linux 繪圖程序 RSS 另列。兩者皆無法代表實機 GPU 記憶體。
- `orrery.mjs` 用 `orrery-jpl.json` 的五個 UT 時刻比對八顆行星的日心方向與距離，每筆限 30 角秒和 55 ppm。另測完整與縮減版引擎、軌道、螢幕比例、量角方向、正逆自轉、桌面日期、桌邊操作和步道寬度。這是取樣驗證，無法保證其他時刻誤差都在同一範圍內。

若要更新比對資料，透過 [JPL Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html) 分別查 199、299、399、499、599、699、799、899，中心 `500@10`，`EPHEM_TYPE=VECTORS`、`VEC_TABLE=1`、`VEC_CORR=NONE`、`REF_PLANE=ECLIPTIC`、`REF_SYSTEM=ICRF`、`TIME_TYPE=UT`、`OUT_UNITS=KM-S`、`CSV_FORMAT=YES`。`TLIST` 使用檔內 UTC 時刻的儒略日，依序取 X、Y、Z 公里值至小數三位。遊戲與離線測試不依賴 Horizons 連線。
