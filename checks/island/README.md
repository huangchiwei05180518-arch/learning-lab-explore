# 知識島嶼街區驗收

沿用 `knowledge-city.html`、全島共用地圖和原地點 ID。下列站房、商店和室內均為虛構教學場景。建築模型是可編輯的 Three.js 模組，標示與景物由程式繪製，商場保留原有的本機 KayKit 桌子。授權沿用原專案說明。未另建文章、知識卡、地點目錄或進度資料。

## 第 1 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=fire-station` | 接報、裝備、車庫、街邊、清消補給、防火、訓練塔、備勤與寢室、防災模型、回街 | 水箱車旁展開供水示意，車頭前開關捲門 |
| `?exhibit=fire-station` | 原望火樓解說和人行道示意牌 | 關閉觀察後繼續走 |
| `?place=shopping-centre` | 中庭、書店、電梯、二樓迴廊、放映室、影廳 | 掃書、升降、切換放映、試聽 |
| `?place=clothing-shop` | 衣架、縫紉機、咖啡吧、共用廊道、影城 | 車縫、沖煮、取走杯子 |
| `?place=cinema` | 共用廊道、售票廳、海報與爆米花、二樓影廳與放映室、回商場 | 印票、裝爆米花、關掉再打開放映機、試聽、走出影廳確認音樂停止 |

畫面左下按鈕會依距離更換。點畫面讓鍵盤聚焦後，F 走到下一站，再按 F 或使用方向鍵可中斷。E 操作身旁設備。可直接用方向鍵、WASD、拖曳或觸控自由走。觀察選單保留鏡頭和設備狀態。回到入口或回廣場可離開。室內不啟用飛行，室外連按兩下空白鍵起飛。

### 後續接點

- `city/architecture/blocks.js` 按實際建築群登記範圍、原地點 ID、遠景輪廓和近景模組。共用走廊的房間只登記一組。近景建造函式可在房間之間 yield。遠景不要匯入近景模型。
- `studio.js` 提供共用幾何模板、頂點色、玻璃及分區圖集。圖集裁掉空白後使用 RGB5_A1、mipmap 和線性取樣。遠景只用共用色，離開釋放建築私有的幾何、材質、貼圖和設備綁定。瀏覽器仍會快取載入過的 JS。原有輕量街區逐區回收模型，廣場及共用道路常駐。
- `visits.js` 只設定相機、停靠點和可轉彎處。每一步使用自由漫步的碰撞與樓層判定。`equipment.js` 管理局部操作，不寫入學習資料。
- `fire-plan.js` 集中門、街側水源、車身、轉向路徑、派遣與裝備座標、三個備用任務點。`turnout` 群組能依名稱取出派遣、警鈴、換裝、呼吸器和消防栓位置。水箱車的接點跟著車身移動。
- 三車各自保有 `root.rig`。後續控制器可接 `setPose`、`steering`、`roll`、`seat`、`eye`、`lights` 和 `sound`。警笛預留事件。可行駛範圍目前驗到車庫外雙向轉彎。尚未啟用駕車、任務或滅火玩法。

## 預算與量測

| 項目 | 上限 | 計法 |
| --- | ---: | --- |
| 冷啟動廣場 | 896 KiB | 同源 HTML 及初次請求的回應主體，文字使用 gzip 等級 6 |
| 單區冷載入 | 96 KiB | 從廣場進區後新增的全部回應，含尚未快取的共用模組 |
| 單區解壓大小 | 320 KiB | 同批請求的 decodedBodySize |
| 單區常駐模型 | 24 MiB | 頂點、索引和圖集去重後的 CPU 陣列，加上 GPU 副本及所有 mip 層的估算 |
| 近景合計 | 48 MiB | 同時至多兩區，走遠或進入被牆隔開的房間就回收 |

單位以 1024 換算。模型預算不含瀏覽器執行環境、JS 快取、共用引擎、畫面緩衝和建造期間的暫存。軟體繪圖模式把投影暫存算入，無 GPU 副本。可在開發工具查詢 `performance.getEntriesByName('island:residency').at(-1).detail`。這是當前分區快照，不會傳出站外。

## 重跑

Node 22 以上、Python 3.10 以上、Playwright 及 Chromium。瀏覽器測試自行啟動限本機的 HTTP 伺服器。可用 CHROMIUM 指定執行檔，或使用 Playwright 的 Chromium。加上 `--captures /tmp/island` 可留存逐站畫面。用 `--only cinema` 可限制走訪地點。

```sh
node checks/island/routes.mjs
python checks/island/browser.py budget --width 390 --dpr 2
python checks/island/browser.py walks --width 1280
python checks/island/browser.py walks --width 390
python checks/island/browser.py walks --width 320
python checks/island/browser.py walks --width 390 --software
python checks/island/browser.py recovery --width 390
```

- 路線測試逐段加密取樣，另測牆、樓梯、電梯、捲門、車身、三車左右轉與資源處置。
- 冷載入測試各用全新瀏覽器環境，各往返三次。記錄傳輸、模型記憶體、畫面位移和 WebGL 資源的實際配置與刪除次數。重訪不應重新抓模型，回廣場後緩衝數應穩定。
- 瀏覽器用 Chromium 軟體 WebGL，桌機鍵盤、窄屏觸控為視窗模擬。另停用 WebGL 測 CPU 繪圖。故障測試涵蓋匯入失敗、重載、快速離開、WebGL 中斷與圖文觀察、原入口、觀察後回位、橫向窄高和飛行。尚未量測實機幀率及行動網路延遲。
