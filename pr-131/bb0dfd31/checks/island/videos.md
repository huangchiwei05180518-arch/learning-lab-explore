# 島上短片

[實驗室](../../index.html)「逛場景」與[島內地圖](../../knowledge-city.html)都能開啟[同一片單](../../knowledge-city.html#shorts)。觀月台「觀察」、軍營的展桌與警戒棚保留既有操作。片單不自動播放、不寫入護照、不替人切換站點。看完仍要完成展項原有的測量或任務才會蓋章。

## 在哪裡更新

每支影片只在 [data/island-videos.js](../../data/island-videos.js) 的 `videos` 登記一次。它是純資料 ES 模組，匯出的物件本身採 JSON 寫法。兩頁共用[目錄載入器](../../video-catalog.js)。需要時呼叫 `await labContentCatalog.loadVideos()`，回傳的就是 `labContentCatalog.videos`，色票與版本表分別在 `videoSeries`、`videoFormats`。外部工具也可直接匯入 `videoLibrary`。不用改產生的 `content-catalog.js`、手填另一份影片索引或重打包短片。

| 欄位 | 編輯方法 |
| --- | --- |
| id、title、subject | 固定 ID、完整題目、短名。語言版本共用 ID。已接島的完整題名可在搜尋頁找到原展項。 |
| series、cover | 填色票鍵及封面相對路徑。系列名、顏色名及色碼由上方六組 series 決定。島上封面是向量示意圖，與影片內的原圖及 YouTube 縮圖分開。 |
| place、zone、exhibit、stamp | 地點 ID、區內說明、展項 ID、既有護照章 ID。地點讀現有圖資。未定填 null。軍營的警戒棚另用 post 對應實體站點。不要僅靠同棟建築配對影片。 |
| status | listed 已登記、pending 待上架、live 已接島。只有 live 且已有地點與展項才出現在當地，其他只在片單顯示狀態及已公開的連結。 |
| editions | 按需放橫中 zh-Hant-wide、橫英 en-wide、直英 en-tall。可填譯名 title，不要另建影片。每版獨立存 status、seconds、cloud、youtube、transcript。沒有的網址或字幕稿填 null。 |
| cloud、youtube、local | 新片填已核准的 HTTPS 雲端直連與 YouTube 短網址。先檢查行動瀏覽器可播放及 Range 回應。既有星星 v4 以 local 保留，換深藍原片時先重核片長、版權與字幕時間，改 cloud 後移除該版 local 參照。不要把 YouTube 網頁當作 MP4。 |
| transcript、exercise | 有 WebVTT 時直接指向字幕，軍營沿用以秒數定位的原稿。片尾練習 exercise 僅給對應的既有軍營展桌，by 為供片者。封面用語可用 previewSeconds，片長仍用實測的 seconds。 |

新增一般影片，在既有地點填一筆含片源的 live 資料，從「觀察」就能開卡原地播放。新增語言只加在同筆的 editions。沒有授權的片源不填，沒有對應的護照章不新造。若要設計全新的互動、給章規則或新增場館，再走相應審核。影像與外部網站均不在開島、看地圖或展開片單時載入。點「字幕稿」才取 WebVTT。點影片才建立播放器，關閉時移除影片並歸還場景預留額度。

## 驗收

- `node checks/island/video-catalog.mjs` 檢查唯一性、站點、版本、色票、連結與既有展項。新版本替換獲准時同步調整相對應的歷史預期。
- `python checks/island/video_fixture.py --out /tmp/video-fixture` 只在本機回應加入一筆測試資料，驗證可擴充性。測試片不進正式資料，不能當作正式站證據。
- `python checks/island/video_shelf.py --out /tmp/shelf --width 390 320 1280 800` 實走地圖、四筆、版本、字幕、返回、兩棟動線。`video_entry.py` 測首頁及返回。正式站另加 `--url` 及 `--source` 指定網址及頁尾完整 SHA。
- [觀月台驗收](twinkle.md)包含星光板與實際解碼，[軍營驗收](field-desks.md)包含觀看、關閉、原題、警戒棚及通關。`challenge_search.py` 的 twinkle 和 compare 以完整片名搜尋。
- 影片本體與字幕分列。跨網域若無 Timing-Allow-Origin，須讀瀏覽器的實收位元組，零傳輸欄不代表播放器沒讀取。請分開記錄模擬裝置、手機實機及站外平台播放。
