# 軍事科技三站導覽

`data/military-technology.json` 管主題名稱、導覽順序、關聯題目、詞彙、搜尋別名、提示與封面路徑。站名與入口沿用 `city/districts.js`。修改來源後執行產生工具，避免在首頁、搜尋、場景和導覽各自編輯。

- `guide:military-technology` 從首頁主題、搜尋資料庫或探索導覽進入。三張照片都是站內原創 3D 場景擷取。
- `scene:camp-visitor`、`scene:aviation-terminal`、`scene:hospital` 依序核對報到單、機票班次、急診交班。帶有 `guide` 的網址才接續地圖上的下一站。一般拜訪可在「觀察」回到本段介紹。
- 三篇原創圖解沿用 dot 刊登的網址。每個場景各有一個 `reading` 對應原文、詞卡、原圖與別名。在原文的 dot 起訖註記之間維護圖文、詞卡及出處。請先和作者對齊變更，再同步。圖解封面從內嵌 SVG 擷取，詞卡解釋取詞條首段，不在搜尋頁或場景另寫一份。

| 搜尋題目 | 文章 | 詞卡與原圖錨點 | 島上「觀察」 |
| --- | --- | --- | --- |
| 坦克履帶 | `contact-area-pressure.html` | 履帶 `wordcard-track` → `contact-figure` | 軍營展示區 |
| 直升機停空 | `helicopter-hover.html` | 旋翼 `rotor` → `hover-diagram` | 航空交通區 |
| 戰地醫學 | `medical-triage.html` | 檢傷 `card-triage` → `triage-figure` | 教學醫院 |

圖解、詞卡、三站導覽和場景在軍事科技分類下共 10 個結果。搜尋題目優先顯示圖解，搜尋詞條優先顯示詞卡。「場景」保留原站，沒有新增實驗或把原有任務算成新文章。無 JavaScript 時可從資料庫頁的靜態目錄進入原文和詞卡。站內由「觀察」開啟，關閉後留在原地。從搜尋去看原圖時，按「返回」應回原本的卡片和篩選。

## 更新與檢查

從專案根目錄執行。變更問句語料時，依 [問句搜尋](question-search.md) 使用既有模型重建並更新索引網址的快取版號。模型不進網站。島上 UI 變更另依原流程重建街區資產。

```sh
node tools/sync-military-technology.mjs
node tools/sync-military-technology.mjs --check
node tools/island-article-links.mjs --check
node tools/sync-passport-aliases.mjs --check
python tools/build-question-index.py --check
python checks/island/topic_sources.py
python checks/island/topic_guide.py --out /tmp/guide-search
python checks/island/topic_guide.py --trip --out /tmp/guide-stops
python checks/island/topic_walk.py --out /tmp/plaza-stops --width 390
python checks/island/topic_readings.py --out /tmp/guide-readings --width 390
python checks/island/topic_at_site.py --out /tmp/plaza-readings --width 390
```

更新任何主題的 `knowledge-article-index.js` 後，執行 `node tools/island-article-links.mjs` 同步島上入口。軍事科技產生器會自動執行。`city/article-links.js` 從原索引只取各篇的分類、標題、網址、ID 和第一節錨點，搜尋頁仍使用完整索引。

瀏覽器測試預設用本機。可加 `--url` 指向已部署的 `knowledge-city.html`，另加 `--source` 比對完整頁尾版本。前三項瀏覽器檢查依序執行。第一支驗證搜尋、分類、首頁與探索入口，390px 另驗停用 JavaScript 與封面請求失敗。第二支操作三站後回原查詢或主題。第三支由廣場冷啟、觀察、完成任務，重訪軍營後回廣場。其後兩項分別測搜尋、導覽讀文與返回，以及三處現場開圖、放大、切換詞卡、返回相同位置與朝向。直入場景與廣場冷啟分開計算，勿把本機傳輸量當成正式站數字。
