# 航空交通區的側風降落

從「航空交通區」選「去開飛機」，或沿原航廈參觀到「看整架民航機」。站在同一架飛機前才會出現「側風降落」。[從搜尋或已取得的印章抵達](https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html?place=aviation-terminal&goal=pilot-crosswind)也停在這裡。按下練習才載入跑道，未操作不會計分。

## 操作與模型

1. 開始前可換風向。風向袋朝風吹去的方向。點左右鍵一次調 2°，可長按、拖曳，或用 ← →／A D。先觀察飄移，迎風調整機頭。若已偏離中線，需先飛回來，再抵消側風。
2. 控制高度下降的是模型。進綠帶時點一下「抬頭」或按空白鍵，觀察下降速度變化。過早會越過接地區，過晚會來不及降低下降速度。P 暫停，Esc／回機坪中止。
3. 接地後自動滑回機坪，停穩才寫入 `pilot-crosswind`。完成後可比較相同時間不轉向時的理論側移與這次實際偏差，也能試兩倍側風。沒有跨場館另存一份分數。
4. 這是縮短距離與時間的數學模型。X 為畫面向右，正風速把飛機往右推。水平側移速度為 `空速 × sin(機頭角) + 風速`。角度與下降率會逐漸趨向設定，積分步長為 1/120 秒。迎風角、接地區與評分條件只供遊戲比較，沒有模擬真實飛機操縱、陣風、失速、側滑或完整起降程序。

## 範圍和載入

- 使用既有 `aviation-terminal`、`airfield`、`section.views` 與 `civil-aircraft`。原來 18 站中的第 15 站由客艙外觀察點查得，沒有在步行程式另抄一組地圖座標。鄰接商場與接駁站，機坪留在原地。
- 沿停機坪的局部座標向海展開暫時跑道。進場前收起後緣一排綠籬、原風向袋與燈。原有正式機坪、碰撞、地圖、街道與車輛資料均保留。入口和退出共用島上相機位置，轉場沿同一物件繞行。瀏覽器要求減少動態時省略轉場。
- 沿用 `#world`、原機體和原街景。部分不透明街景在遠方只畫較大的面。索引備份、建模暫存和場地資源由 `plane-study` 一起計量。結束時還原索引和原始繪製範圍、霧、像素倍率、植栽、機體與視角，釋放暫存物件。無 WebGL 走原軟體畫面。
- 仍用同一份任務名稱，搜尋「側風降落」或完整印章文字皆返回這個場地。飛行體驗有自己的一格學習燈，不增加新手和太空線的 15 項推薦分母。

## 接地時的輸入

點「抬頭」在按下時生效。失敗時先留下原因，換風向與重試按鈕暫停接受操作 650 毫秒，避免原位置的遲到觸控直接重啟。按住跨過這段時間再放手也要留在結果。抬頭專用的 ↑ 和 W 不會開始下一趟。回機坪隨時可用。

## 重測

```sh
node checks/island/landing.mjs
node checks/island/learning-lights.mjs
node checks/island/play-assets.mjs --check
node checks/island/street-assets.mjs --check
python checks/island/landing_walk.py --out /tmp/landing --width 390 320 1280
python checks/island/landing_timing.py --out /tmp/landing-input --width 320 390 1280
python checks/island/landing_edges.py --out /tmp/landing-edges --width 320 390
python checks/island/landing_walk.py --out /tmp/landing-soft --width 320 --software
python checks/island/challenge_search.py /tmp/landing-search --width 390 --kind pilot --links
```

壓縮檔使用 esbuild 0.25.12。瀏覽器路線可再帶 `--url` 正式站島嶼網址和 `--source` 頁尾完整提交。搜尋檢查只需要 `--url`。抽測正反向風、未修正、早晚邊界、強風、轉向拖曳、橫放、暫停、原位返回與護照回訪。單次下載失敗只在本機測試攔截，正式站不改請求。三寬以 Chromium 鍵盤、滑鼠及觸控模擬測試。真機需另驗。

`walk.json` 記錄動作、按鍵大小和下載項目，`frames.json` 記錄 WebGL 畫布繪製與抽樣亮度，`events.json` 是場景記帳。場景峰值不等於瀏覽器整體記憶體。畫布亮度能篩出讀到的空白幀，不能保證所有幀或其他裝置都沒有問題。
