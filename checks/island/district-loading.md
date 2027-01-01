# 街區載入與原地重試驗收

用一個新分頁從中央廣場出發。先走正常連線，再在另一個分頁只中斷指定請求。兩組流量分開記。保留頁尾連結、截圖、觸控或鍵盤、實際視窗大小和所在位置。

## 正常連線

1. 開全螢幕，用地圖到番茄田、消防局、服飾店。等候時可看見城景與目的地。地圖移動可能在屋頂上方等近景完成，這時仍可改目的地。
2. 用 F 或「下一步」到衣架，再到縫紉機。按 E 或點「車縫布料」，看到「換一塊布」後回店門口。
3. 用地圖回消防局、番茄田、廣場。確認沒有重新下載舊區建模檔、近景重疊或殘留。首載與各段以瀏覽器本次有傳輸的回應本體計。場景用量另查建模、安裝交接、釋放事件，與整機記憶體分開記。

## 刻意延遲或失敗

- 在到達前扣住 `architecture/farm.js` 或 `architecture/firehouse.js`，先看地點提示與退出鍵。中斷下載後才等落地。按「原地重試」應留在同一文件、位置、方向和全螢幕狀態。未成功前不能記已訪。另試先回廣場再讓下載完成，舊區不能搶回畫面。
- 商場只在首次匯入遇到連線錯誤時自動補試一次。持續中斷時，使用者每點一次才再送一次，保留原先的編譯檔與版號。航廈室內失敗時，門外仍能走。
- 直連 `knowledge-city.html?exhibit=double-slit`，延後量子室程式。等候期間只有一個載入提示，實驗桌未就緒前不能發射。失敗時關閉圖文備援，再從「開啟雙縫備援」重開。檢查窄版「互動」小字的對比和按鈕可點範圍，按「原地重試」後應先猜再操作，最後能回廣場。
- 街景引擎不可用時，先由廣場圖打開物理實驗樓，點進雙縫圖解，關閉後返回。只有整個入口程式都沒下載到，才以「重新進島」重開頁面。

## 可重跑的抽驗

在倉庫根目錄使用已有 Chromium 和 Playwright 的 Python 環境。輸出另放暫存目錄。預設使用本機伺服器，要驗正式站時加上 `--url` 和完整的島嶼網址。正式站實走前，先確認頁尾指向這次要驗的程式提交。

```sh
out="$(mktemp -d)"
python checks/island/district_walk.py --out "$out/normal" --width 1280 390 320
python checks/island/rooms.py --width 390 --recovery
python checks/island/mall_recovery.py --out "$out/mall" --width 390 --mode manual cancel
python checks/island/terminal_door.py "$out/terminal" --width 390 --cases retry late
node checks/island/ownership.mjs
```

對照[空間規劃與施工驗收](../../.agents/skills/knowledge-island-spatial-planning/SKILL.md)逐條記錄結果。模擬寬度不代表實機，畫布取樣也不能排除兩次取樣之間曾有短暫異常。
