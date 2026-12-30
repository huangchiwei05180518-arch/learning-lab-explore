# 航廈圖集與進退記憶體　82r6d

沿用航空交通區的原設計。門位、行李通道、安檢、登機口、展示機艙、展廊及十八站導覽保持原位。外觀和室內都用同一套建模工具，只有航廈在收尾時傳入 `terminalSheet`。貼圖先排好再分配一次，保留文字、地板和每邊三個像素的保護帶，不旋轉、不縮放、不改取樣器。相同高度的牌面分配到較短的列。混合尺寸依可用的矩形空間放置。新的面積沒有縮小或圖塊超過 24 個時沿用原排列，限制較大展廳的運算量。

## 核對方法

從倉庫根目錄執行。街區製品沿用 esbuild 0.25.12。原始檔由開發者編輯，執行街區腳本重建壓縮檔。

```sh
node checks/island/street-assets.mjs --check
node checks/island/air-batches.mjs
python checks/island/air_atlas.py --out /tmp/air-tiles
python checks/island/browser.py budget --width 390 --dpr 2 --only aviation-terminal shuttle-old shopping-centre passenger-pier
python checks/island/terminal_crossing.py --out /tmp/air-crossing --width 390 320 1280
python checks/island/terminal_door.py /tmp/air-door --width 390 --cases late retry gate
python checks/island/civic-landmarks/walk.py --out /tmp/air-route --width 390 --areas air
```

- 圖集檢查在本地空白頁讀正式 import map，分兩次產生航廈，只在對照組略過圖塊重排。每個繪製位置比對帶邊框的底層像素摘要、面朝方向與 UV 順序，並查圖塊邊界、拼接、三角形、材質、串流步驟和暫存峰值。縮圖取樣和實際辨識另看三寬畫面。以往的幾何去重節省不可再算進本次成果。
- 以 `4c327b76f` 為基準。共 10 張圖集、69 個獨立區塊、74 次貼圖，5 張縮小。含邊框的佔用率從 82.2% 提高到 95.6%。外部及內部各省 102,904 B 與 1,172,248 B，包含 CPU 與 GPU 副本和逐級縮圖，合計 1,275,152 B。用於產生畫面的估算與瀏覽器、驅動程式實際用量分開記錄。
- 直走與導覽分別驗收。`terminal_crossing.py` 從路緣橫移，轉向後按住前進穿門，記錄實際鏡頭、載入提示、門檻與室內就緒的先後。正門寬度內且前進方向通往門口時，從斑馬線第一條白線開始準備。斜入沿用門旁的短範圍。預設檢查一般連線下過門前就緒，網路異常則另用下一個命令檢查提示、取消與重試。正式站直走測試可加 `--url <島嶼頁網址> --source <頁尾提交>`。
- 到路緣只需外部資源。沿斑馬線走入正門範圍，載入室內、再出門、從另一側重走。依 `island:memory` 的 `interior-request`、`interior-ready`、`interior-release` 配對。轉身離開時應取消未完成的載入。只有近景可擁有室內，回廣場釋放近景。暖快取重進可用原有模組重建，沒有保留上次的房間。
- 正式站重跑時，最後兩個命令分別加 `--url <島嶼頁網址> --version <頁尾提交>` 和 `--url <島嶼頁網址> --source <頁尾提交>`。故障注入僅在測試頁使用。流量另以無攔截的新瀏覽器環境測量。

## 繼續擴充時

1. 保留整島共用的實色、玻璃、照明與來源幾何。航廈各牌面的切換狀態沿用同一張圖集。圖集仍隨各自的街區或室內釋放。
2. 新增展項後先重跑圖集檢查，追查新增空位。現存 72,756 個空像素即使全消除，按兩份 16 位元貼圖及約三分之一縮圖估計，也只再省約 332 KiB。
3. 若未來需要更多餘裕，先量展廊與可見動線，再考慮分段預載。不要讓離開的房間留在下一區，也不要為了帳面數字延遲到進門後才開始準備。
4. 初載檢查須識別供軍營共用的繪圖工具與接駁站遠景。按原始正式站的解碼大小分別限制在 5,496 B 與 7,264 B，避免重複載入。同時檢查初載不帶航廈近景、路緣不帶室內，總預算沿用 `resources.js`。
