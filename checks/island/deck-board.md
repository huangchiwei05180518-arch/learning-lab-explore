# 太空站艙內任務板

從 [太空中心](../../knowledge-city.html?place=spaceport) 登艙，升空到約 400 km，停靠後按「進入太空站」。也可以用原本的跳站功能到停靠段。走進對接口後往左轉，點艙壁上的任務板。其他位置可以按小圖上的「任務板」或 B。Esc 只關掉目前讀取的板子。實驗面板開啟時先完成或關掉實驗。

## 這一頁能做什麼

| 設備 | 讀圖方向 | 任務板可對照的結果 |
| --- | --- | --- |
| 艙壓表 | 進艙對接口 | 飛船壓力與艙蓋直徑、壓差、合力 |
| 空氣處理機 | 黃色側門對面 | 人數、每日移除量和一天累積量 |
| 雙球實驗 | 走進黃色側門 | 重力環境、高度、B 盒狀態、球質量與初速、碰底時間和重力 |
| 配電盤 | 主走廊往觀景艙 | 太陽能板偏角、用電、發電和收支 |
| 觀景窗 | 走廊盡頭 | 軌道高度、時間、地心角、視野距離和晝夜 |

白色圓圈是所在位置，金線走過通道，綠色表示本次開頁已測。艙壁螢幕依所在區域顯示，打開後的平面圖用實際位置。遠處的設備會設定原站內導引，距離採原路徑，時間按教學步行 2.2 m/s 估算。已做過的實驗也可選擇回去。到場請操作設備，單純讀板或改方向沒有成績。無 WebGL 時明示「文字備援」並直接選五項操作，不顯示虛構的步行距離。

每項讀取同一任務紀錄最近兩組設定和結果。相同設定重播只保留一組。備忘每項 64 個字元，重整即清除。護照沿用原紀錄。資料表、完成條件和實驗計算不變。任務板沒有第二套計分或實驗模型。

## 開放界線、依據和位置

太空站是知識島原創的教學場景。外部桁架與翼板、艙內走廊、側艙、觀景窗為可視化設計。模擬操作與尺度不代表真實飛船、任務指令或實際微重力移動。沿用原實驗標示的 [NASA 國際太空站資料](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/)、[生命維持系統](https://www.nasa.gov/reference/environmental-control-and-life-support-systems-eclss/)、[微重力說明](https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/)、[地球資料](https://science.nasa.gov/earth/facts/)。圖像／模型由同一套島上程式生成，未挪用照片。

- 場景沿用 spaceport、studyFlight 和原停靠點。deck-route.js 內的 deckPlan 保有通行範圍、轉角、分區、高度和儀器位置。console 是對接口左側現有格位的艙壁螢幕，寬、高、中心點以艙內座標計量。點擊依實際射線，開放對接口區域。牆面、框架和相鄰機櫃比例仍由 station-interior.js 控制。要搬到另一段牆，還需同步改實體格位和朝向。
- deck-screen.js 的 384 × 288 畫布在進入時建立，狀態改變才重繪。離開釋放材質、幾何和紋理。deck-brief.js 的 256 × 484 平面圖只在讀板期間計入。入口沒有新圖檔。離線 GLB 是中性照明預覽，螢幕停在初始狀態，互動與動態光影需從島上入口操作。
- 以 390 × 844、320 × 568 模擬觸控和 1280 × 900 鍵鼠驗證。短橫屏另轉向。Chromium 軟體渲染無法代替實機測試。場景資源含基礎場景、建構暫存與進出過程。整機 RAM 需另測。

## 重跑

```sh
node checks/island/flight-assets.mjs --check
node checks/island/orbital-station.mjs
node checks/island/trail-paths.mjs
node checks/island/station-physics.mjs
python checks/island/deck_board.py --out /tmp/deck-check
python checks/island/deck_board.py --out /tmp/deck-flat --width 390 --fallback
python checks/island/station_deck.py --width 390 --out /tmp/deck-return --only memory --cycles 1
```

正式站加 --url 指向完整 knowledge-city.html。deck_board.py 還可用 --source 核對頁尾內容 commit，--before 取得上一版相同視角與傳輸量。檔案大小為發布檔案原長，正式站傳輸採瀏覽器 Resource Timing 回應主體。
