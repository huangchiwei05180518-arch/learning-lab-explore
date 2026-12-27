# 知識島嶼第三線 · 五座公共建築

[原站入口](https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html) · [基準 d42bac4](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/d42bac49a70fd8a9def0b94c8dd5f2e19091b6d5) · [第二線 #62](https://github.com/huangchiwei05180518-arch/learning-lab-explore/pull/62) · [正式站逐檔比對](proof/public.json)

> 12 月 27 日修訂。以下是開線時的盤點，醫院採用後來指定的實體外牆與獨立室內。[第 1 批新版紀錄](clinic.md)列出區域表、門禁與擴建測試。原有設備、學習內容和 13 站不變。

[第 2 批 · 學校](school.md) · [第 3 批 · 圖書館](library.md) · [第 4 批 · 機場](air.md) · [第 5 批 · 港口](port.md) · [第 6 批 · 三寬連走、實體與整合交接](chain.md)

## 第 0 批 · 2026-12-26 UTC

在 GitHub 及 HTTPS 遠端查過名稱後，從當時的 main 建立 `codex/line3-civic-landmarks-20261226`。正式站頁尾標記的是遊戲內容版本 `8195542`，已包含第二線的航廈四區。入口與 17 個相關檔案都回應 200，內容逐位元相符。這是一次快照。下面的走訪與測量使用本機隔離副本，未替換線上檔案。

第二線當時指向 `line2/facade-01` 的 `ac7eadd`，包含醫院窗框修正。開線時的設計保留原窗、設備、碰撞、按鍵和路徑。避免把第二線舊版的 `clinic-hall.js`、`air-interior.js`、`sites.js`、`visits.js`、`walk.js`、`software.js` 或壓縮產物覆蓋回去。各棟使用自己的幾何、設備與區域資料，沒有跨棟可變狀態。

### 借用的設計手法

| 島上場所 | 對應實例與查核來源 | 從功能出發的轉譯 |
|---|---|---|
| 教學醫院 | [澳洲墨爾本皇家兒童醫院，BLP 設計說明與圖輯](https://www.blp.com.au/portfolio/rchmelbourne/) · [公共建築獎評語](https://www.blp.com.au/royal-childrens-hospital-winner-2012-national-architecture-awards/) | 病患和家屬需要辨認入口及分流方向。取院內主街、花園視線和遮陽翼的節奏，沿島上的報到、候診與診間次序安排簷下構件。初版採玻璃，12 月 27 日修訂改為實體窗帶、救護車接送雨棚、雙門前室與分開載入的病區。 |
| 學校 | [丹麥建築中心，Arne Jacobsen 的 Munkegård School](https://dac.dk/en/magazine/places/munkegard-school-a-strict-system-with-room-for-well-being-146) · [Dorte Mandrup 校舍更新](https://dortemandrup.dk/work/munkegaard-school-denmark) | 低層教室與小庭院、高窗把日光帶到課桌。以兩側不同的庭院鋪面、課室節奏及教具表現上課和下課。保留島上立面課要找的雙塔、山牆和通風模型。 |
| 圖書館 | [斯圖加特市立圖書館 Galeriesaal](https://presse.stadtbibliothek-stuttgart.de/#downloads) · [市府旅遊局的室內視角](https://www.stuttgart-tourist.de/en/a-stuttgarts-public-library) | 開架館讓人一眼看清館藏和閱覽空間。取向內退縮的淺色層架和明暗對照，轉譯成單層可走空間上方的書廊。保留格柵、借閱設備、實際可讀的三架書及戶外閱讀角。 |
| 機場 | [Renzo Piano Building Workshop，關西國際機場航廈](https://www.rpbw.com/project/kansai-international-airport-terminal) | 旅客要從報到區看到候機廊及機坪。用跨越旅客動線的曲肋、導光片和無遮擋的飛機視線表現方向。保留島上採光庭與出發、抵達四區。 |
| 港口 | [橫濱大棧橋國際客船碼頭](https://osanbashi.jp/en/about/) · [碼頭平面](https://osanbashi.jp/en/floor/) · [ArchDaily 折板、坡道與木鋪面解析](https://www.archdaily.com/554132/ad-classics-yokohama-international-passenger-terminal-foreign-office-architects-foa) | 客運碼頭須連起候船、登橋與船側。把折面和板材方向延伸到雨棚與棧橋側緣，沿用有護欄的單一坡道，不開放屋頂或水面通行。 |

以上僅為選型與功能參照。島上的建築均為原創教學示意，未匯入實景照片、模型、圖紙、商標或原建築招牌。尺寸、可走範圍與展示狀態只適用於遊戲。來源於 2026-12-26 UTC 查閱。

### 五條原路線

座標是原遊戲地圖到達點的世界 X、Z。各站用 F 或「下一步」走到，現有操作用 E 或「互動」。站數含原路返回。門洞、坡度、教材、印章條件以既有程式為準。

| 地點與檔案邊界（相對於 city/architecture） | 入口 | 原站點與操作 |
|---|---|---|
| [醫院](../../../knowledge-city.html?place=hospital) · clinic.js、clinic-hall.js、clinic-equipment.js、../hospital-lobby.js | −25，12.739 | 13 站。街邊 → 大廳 → 報到取 B11 → 候診 → 輪椅腳踏板 → 診間病床 → 監視器示範 → 觀片燈箱 → 洗手乳 → 人體側面 → 操作人體模型 → 循箭頭出門 → 回望大廳。門前另可直接開同一模型。 |
| [學校](../../../knowledge-city.html?place=school) · school.js、school-interior.js、learning-plan.js | −7.62，16.82 | 6 站。門廳立面圖 → 翻黑板 → 秤水 → 開氣流模型 → 抬頭看雙層屋頂 → 前庭。保留觀察、揭頂、轉向、回原點與校園步道。 |
| [圖書館](../../../knowledge-city.html?place=library) · library.js、library-interior.js、learning-plan.js | 4.32，13.19 | 6 站。查架號 → 讀 C03 → 自助試借及讀電子版 → 旋轉窗邊格柵 → 還書及整理書車 → 出館。另有 A01 溪流、B02 森林、館外閱讀角、揭頂與步行連結。 |
| [航空交通區](../../../knowledge-city.html?place=aviation-terminal) · terminal.js、air-hall.js、air-zones.js、air-interior.js、aircraft.js | −31，55.524 | 18 站。等候框 → 箭頭 → 正門 → 領票 → 行李帶 → 核對班次 → 送安檢托盤 → 掃票開閘 → 提領行李 → 窗邊 → 前庭 → 車位 → 客艙剖面 → 收手提行李 → 整架飛機 → 確認拖車 → 機翼引擎 → 原步道。 |
| [客運棧橋](../../../knowledge-city.html?place=passenger-pier) · harbour.js、pier-deck.js、ferry.js、cycle-rack.js、../passenger-pier.js | 93.973，60.3 | 12 站。回看棚 → 入棚 → 取號 → 候船圖 → 轉示範舵輪 → 長椅 → 坡道 → 棧橋看船 → 船側位置燈 → 末端觀海 → 回岸標線 → 入口。另從原車架開啟海岸換檔。 |

護照與地圖的到訪記號分開驗。基準的 `challenge-labels.js`、`passport-targets.js` 和 `first-route.js` 之中，五處直接對應的任務印章是碼頭 `sport-cycle`。只走進館不會取得任務印章。保留 `learning-record.js` 的存檔及 `passport.js` 的回訪方式。

### 改前的獨立盲測

一位未收到題目、候選清單和檔名提示的視覺子代理，按隨機代號看五張原地圖到達畫面，逐張自由回答。信心為自評 1–5。正式重做按首選類型判讀，複驗換新讀者，次選不計。這是模型盲測，沒有真人樣本。

| 代號與原圖 | 首選 | 信心 | 觀察 |
|---|---|---:|---|
| [q](proof/library-before.png) | 書店 | 3 | 只見木格柵與一部分色塊，圖書館為次選。 |
| [f](proof/air-before.png) | 機場航廈 | 5 | 客機、黃色牽引車及行李車。 |
| [n](proof/clinic-before.png) | 診所 | 4 | 櫃檯、輪床與人體教具，尚缺醫院規模的線索。 |
| [x](proof/port-before.png) | 渡輪碼頭 | 5 | 海面棧橋和雙層客船。 |
| [t](proof/school-before.png) | 學校 | 4 | 課桌、黑板明確。大鐘和紅磚也容易聯想到車站。 |

### 量測與重跑

- 每一棟、每一寬度重新建立 Chromium 瀏覽環境。1280 × 900 是鍵盤與滑鼠環境，320 × 568、390 × 844 是 DPR 2 觸控模擬。沒有實體手機或實機 GPU 數字。
- 依既有 `browser.py` 以 gzip 等級 6 計回應本文。瀏覽器 Resource Timing 從冷廣場開始分段，快取命中不重計。室內取入門後的追加量。人體 GLB 與閱讀卡等主動教材再分欄，與建築的 96 KiB 傳輸、320 KiB 解碼限制分開。
- `crossings.py` 同步收集每一個 `island:memory` 事件，計基礎、共用模板、遠景、唯一近景、室內、教具和建造暫存。每一事件合計須 ≤ 25,165,824 B。另檢查近景安裝前加新模型的保守上界、舊私有圖集釋放和重入下載。JS 堆、瀏覽器 RSS、硬體總記憶體不能和此值混用。
- 正常走訪使用原始介面，沿途讀取相機與抽樣畫布。不寫入座標、時鐘或進度。單幀距離超過 0.56 或轉角達 0.53 弧度的舊檢查會另列警示。移動時間與畫布取樣受 SwiftShader 速度影響，警示不作為流暢度通過。黑幀、卡住、站點偏移或設備不符會使腳本中止。
- 盲測獨立開頁，開啟原有「收起建築標示」，在該測試頁隱藏招牌網格、畫布字形及 HUD。保留鏡位、視角與建築，無後製。正常路線和資源測量均不注入這些遮罩。

```sh
# 從專案根目錄執行，需 Python Playwright、Chromium、Node 22+。
python checks/island/civic-landmarks/walk.py --out /tmp/civic-walk
python checks/island/civic-landmarks/anonymous.py --out /tmp/civic-views
# 兩支腳本均可加 --tree /path/to/clean-worktree、--areas clinic 和 --width 320 390 1280。
```

`python checks/island/civic-landmarks/receipt.py /tmp/civic-walk --out /tmp/receipt.json` 逐份讀回原始時間序列、位姿與截圖。加上 `--compare /tmp/baseline-walk` 會再次核對相同寬度的導覽站名稱、座標、視角和操作。收據內的 `admissions` 依次列出區域、安裝前總量、新模型和兩者相加的值。圖集和緩衝以既有量測器為準。每次開始新測試請使用空的輸出目錄。

### 改前實測

[15 趟可機讀收據](proof/baseline.json) 內含每一站的實際座標與角度、控制鍵、流量、釋放順序、最暗抽樣、警示段落及每次安裝上界。下表是三寬合併，流量和用量都以 B 表示。不同寬度的數字以範圍表示。

| 地點 | 廣場冷載 | 到門口新增 | 入內新增 | 主動開教材 | 回廣場、再訪來回 | 場景峰值 | 安裝前加模型的最大值 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 醫院 | 743,827 | 14,631 | 0 | 2,019,208 | 0 | 19,636,274 | 15,200,914 |
| 學校 | 743,827 | 12,340 | 3,117 | 0 | 0 | 12,697,052 | 12,697,052 |
| 圖書館 | 743,827 | 12,154 | 3,833 | 816–1,632 | 0 | 12,531,832 | 12,290,820 |
| 機場 | 743,827 | 17,346 | 11,191 | 0 | 0 | 21,178,856 | 21,178,856 |
| 港口 | 743,827 | 17,627 | 0 | 0 | 0 | 11,093,792 | 11,155,764 |

五處各從廣場循地圖到門口，逐站導覽，原路退出，回廣場，再訪後回廣場。每寬 55 站、26 站操作，另有借出後讀取和歸還後整車。圖書館 390 寬兩次請求同一張 816 B 的閱讀插圖。醫院和港口到門口就載入室內資產。港口的安裝上界含安裝前尚未釋放的資產，因此比實際場景峰值略高。

三寬共 165 站與 1,318 張移動畫面抽樣，最低平均亮度 77.36／255。未遇黑幀、卡死或出口偏移。按 1280、320、390 順序，原版醫院有 13、11、13 段觸發平順警示，港口有 12、8、12 段。這兩處須與改後分段比較。其餘三處均為零。另以 WebGL 關閉的 1280 寬走訪原版醫院和港口。320 寬的跨區步行預試從醫院經學校、圖書館和航廈至棧橋，全程用觸控模擬轉向、前進，未寫入人物座標。

原庫 23 項腳本通過，包括 `routes.mjs` 的 220 站與 7 段離場掃描，以及窗洞、立面、招牌、門檻、空間和資產檢查。第 0 批新增內容全部位於 `checks/island/civic-landmarks/`。此批未改執行期檔案。
