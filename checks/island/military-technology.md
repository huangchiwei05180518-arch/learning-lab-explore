# 軍事科技三站導覽

`data/military-technology.json` 管主題名稱、導覽順序、關聯題目、詞彙、搜尋別名、提示與封面路徑。站名與入口沿用 `city/districts.js`。修改來源後執行產生工具，避免在首頁、搜尋、場景和導覽各自編輯。

- `guide:military-technology` 從首頁主題、搜尋資料庫或探索導覽進入。三張照片都是站內原創 3D 場景擷取。
- `scene:camp-visitor`、`scene:aviation-terminal`、`scene:hospital` 依序核對報到單、機票班次、急診交班。帶有 `guide` 的網址才接續地圖上的下一站。一般拜訪可在「觀察」回到本段介紹。
- 「坦克履帶／履帶、直升機停空／旋翼、戰地醫學／檢傷」先作關聯場景的搜尋別名。文章和詞卡等 dot 提供定稿、查證來源與圖像授權後，各用原有類型註冊一次，引用同站 ID，再驗搜尋分類、回程及導覽。勿把場景當作已出版的圖解或詞卡。

## 更新與檢查

從專案根目錄執行。變更問句語料時，依 [問句搜尋](question-search.md) 使用既有模型重建並更新索引網址的快取版號。模型不進網站。島上 UI 變更另依原流程重建街區資產。

```sh
node tools/sync-military-technology.mjs
node tools/sync-military-technology.mjs --check
node tools/sync-passport-aliases.mjs --check
python tools/build-question-index.py --check
python checks/island/topic_guide.py --out /tmp/guide-search
python checks/island/topic_guide.py --trip --out /tmp/guide-stops
python checks/island/topic_walk.py --out /tmp/plaza-stops --width 390
```

瀏覽器測試預設用本機。可加 `--url` 指向已部署的 `knowledge-city.html`，另加 `--source` 比對完整頁尾版本。第一支驗證搜尋、分類、首頁與探索入口，390px 另驗停用 JavaScript 與封面請求失敗。第二支操作三站後回原查詢或主題。第三支由廣場冷啟、觀察、完成任務，重訪軍營後回廣場。直入場景與廣場冷啟分開計算，勿把本機傳輸量當成正式站數字。
