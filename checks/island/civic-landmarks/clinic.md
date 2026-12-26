# 第 1 批 · 教學醫院

[原站盤點、參照和操作](README.md) · [導覽收據](proof/clinic.json) · [三寬步行往返](proof/clinic-links.json) · [320](proof/clinic-320.png) · [390](proof/clinic-390.png)

從[墨爾本皇家兒童醫院](https://www.blp.com.au/portfolio/rchmelbourne/)取兩個手法。高窗的摺片由深綠漸變到黃綠，沿街道集中到中央採光口。簷下的青色和金色吊軌延伸進報到、候診與診間之間的主通道。玻璃、原有屋頂花園和兩側的十字端柱保留。新增檢查燈、點滴架、泵和收攏床簾都位於病床界內或高處。雨棚東側加入一輛停妥的接送車，保留中央通道、窗邊通路和原層高。醫療器材與車輛是靜態示意，不會改動遊戲的學習步驟。

| 改前 | 改後 |
|---|---|
| ![原入口](proof/clinic-before.png) | ![新入口](proof/clinic-after.png) |
| ![大廳原貌](proof/clinic-interior-before.png) | ![大廳與照護設備](proof/clinic-interior-after.png) |
| ![原病床](proof/clinic-detail-before.png) | ![床尾、點滴架與收攏床簾](proof/clinic-detail-after.png) |
| ![模型檢視原貌](proof/clinic-model-before.png) | ![模型檢視改後](proof/clinic-model-after.png) |

前三排是原地圖落點、第 2、6 站的畫面。文字、HUD 與招牌圖層隱藏，保留建築本身的十字形構件。最後一排用獨立檢視相機看整棟模型，僅補充外觀。

## 盲測與退修

按地圖落點的第一選項計。原版與[第一輪](proof/clinic-round1.png)皆被選為診所，信心 4／5。第一輪已加入遮陽翼、十字梁及照護設備，仍不足以分辨規模。第二輪補上接送車和落客空間。三位未獲任何場所清單的新模型讀者各看一張匿名入口圖，1280、320、390 都先答醫院急診入口，信心依次 5、4、5。讀者指出救護車、十字構件、接待櫃檯與病床。320 的次選為醫學教育館。這只驗證場所類型，島上的課程仍是衛教展示。未做真人盲測。

## 實測

三寬皆由廣場到醫院 → 街邊 → 大廳 → 取 B11 → 候診 → 輪椅 → 病床 → 監視器 → 觀片 → 洗手乳 → 側看人體 → 操作模型 → 出口 → 回望大廳 → 廣場 → 再訪 → 廣場。13 站與 6 個操作、站名與位姿逐項等同原版。另由醫院步行至學校再步行回院，經過世界 Z 11.1 的路口，三次折返都可重新導覽。去程新增 18,561 B，回程與返回廣場 0 B。

| 寬 | 冷廣場 gzip B | 院區新增 B | 入內追加 B | 人體教材 B | 回程 B | 場景峰值 B | 移動抽樣 | 平順警示段 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1280 | 744,547 | 17,630 | 0 | 2,019,208 | 0 | 19,582,070 | 63 | 13 |
| 320 | 744,547 | 17,630 | 0 | 2,019,208 | 0 | 19,910,926 | 71 | 12 |
| 390 | 744,547 | 17,630 | 0 | 2,019,208 | 0 | 19,582,070 | 71 | 13 |

- 首載較基準增加 720 B。院區解碼 38,906 B，安裝上界 15,497,790 B。含人體教材的最高場景用量距 24 MiB 還有 5,254,898 B。
- 205 張移動畫面未見黑幀。實際軌跡插值掃描 5,298 點，新增物件與視點相距至少 1.1915。新增低處實體的 55,010 個邊緣樣點均在碰撞區內，車後沿窗與中央通道可通過。23 項原庫檢查通過。未發現卡住或穿牆。
- SwiftShader 單幀最遠 0.68，轉角最大 0.7956 弧度。與原版一樣有相機警示，320 多一段。原庫 Canvas 備援另走 1280，83 張抽樣，最大距離 0.544，轉角 0.444，無警示。未修改共用移動程式。
- 另從門口開啟人體教材，三寬均完成血液、消化、圖解、知識卡及回原位，三次關閉，197 個緩衝全部釋放，峰值 19,825,214 B。320 用全螢幕完成，重開最大平均色差 0.186（門檻 1.4）。**未解的原版差異**為非全螢幕 320 寬的教材重開畫面，原版和改後在高 844、DPR 1 皆為 1.906，在高 568、DPR 2 皆為 6.551。保留超標紀錄。320、390 是觸控模擬，未驗實體手機。

## 檔案與合併

- 新建 `city/architecture/civic-landmarks/clinic.js`、`clinic-bay.js`。前者依需求載入。後者只含固定車位、碰撞函式和遠近共用的車體，沒有持續運作的控制器。
- `city/architecture/clinic.js` 掛接近景。 `city/hospital-lobby.js` 在既有碰撞判斷加入該車位。 `city/architecture/garden-forms.js` 只在醫院遠景掛車，`garden-forms.min.js` 為相應輸出。 `knowledge-city.html` 只註冊這三個入口的快取版本。主線後來的門框與玻璃在 `clinic-hall.js`，請完整保留它及其快取鍵。不要把本分支舊的版本頁尾覆蓋回主線。
- 除本頁與 `proof/clinic*` 外，本批的檢查檔為 `roundtrip.py`、`clearance.mjs`、`clinic-study.py`、`model-view.py`、`pairs.py`，均在此檢查目錄。檢視機和盲測遮罩都不會載入正式頁面。

```sh
d=checks/island/civic-landmarks
python "$d/walk.py" --out /tmp/after --areas clinic
FROM=clinic python "$d/roundtrip.py" --out /tmp/after/clinic/road
python "$d/clinic-study.py" --out /tmp/study --width 320 --full
node "$d/clearance.mjs" clinic /tmp/after/clinic
python "$d/model-view.py" clinic --out /tmp/after/clinic/model-after
```
