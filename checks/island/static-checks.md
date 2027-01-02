# 固定失敗的七項檢查（2027-01-02 清查）

逐支執行 `checks/island/*.mjs`，172 項裡有 7 項在 main（`6284130`）固定失敗。逐項查原因後，兩項是同一個場景缺陷並已修正，其餘五項的場景沒有發現問題。判準都沒有更動。

| 檢查 | 分類 | 原因 | 現況 |
| --- | --- | --- | --- |
| `airport-buffer` | 真缺陷 | 航廈西側和街邊兩段綠籬可以直接走穿 | 已修，通過 |
| `window-rays` | 真缺陷 | 同上 | 已修，通過 |
| `station-visitor-qa` | 前提過期 | 測試以完整顯示撰寫，新訪客現在預設精簡顯示，滑桿收起 | 切到完整顯示後三個寬度都通過；檢查本身未改 |
| `curb-angles` | 需要輸入 | 要先有實走紀錄，單獨執行沒有路徑 | 補上紀錄後 18/18 通過 |
| `slit_clearance` | 需要輸入 | 同上 | 補上紀錄後三個寬度都通過 |
| `orrery-assets` | 需要指定工具 | 圖檔逐位元組比對，依賴 ImageMagick 7.1.1-43 | 本次環境是 6.9.12-98，未能確認 |
| `solar-assets` | 需要指定工具 | 同上 | 同上 |

## 綠籬

`a2e97ca` 把航廈西邊 x ≤ −43.5 的地面開放步行，沒有扣掉原本種在那裡的綠籬。從航廈門口沿街步行約 67 m 就能走到，約 48.6 m² 的植栽範圍可以穿越，人會一路貼到航廈玻璃外。

`plantedEdges` 移到 `city/airport-landside.js`，模型和通行讀同一份資料。通行在植栽外再留 12 cm。x > −43.5 的既有步道沒有少掉任何一格，接駁車尾與綠籬之間的寬度也不變。

實走檢查：`python checks/island/hedge_walk.py --out /tmp/hedge --width 390`。下圖上排是修正前，下排是修正後，左 1280、右 390。

![綠籬前後對照](proof/hedge-west.webp)

## 需要輸入的兩項

`curb-angles` 先走六個站亭位置，再指定紀錄資料夾。只給一組紀錄時，最後要寫出組名。

```sh
A=/tmp/walks DISTANCE_SET=shelters bash checks/island/line2/run.sh views after street-study 320 390 1280
node checks/island/curb-angles.mjs /tmp/walks/views after
```

`slit_clearance` 讀取實驗板各寬度的紀錄。

```sh
python checks/island/slit_plates.py --out /tmp/slit --width 320 390 1280
node checks/island/slit_clearance.mjs /tmp/slit/320/walk.json /tmp/slit/390/walk.json /tmp/slit/1280/walk.json
```

建議：批次執行時把這兩支和 `station-visitor-qa` 列為「需要輸入」，與失敗分開計數。不建議讓它們在缺少輸入時直接算通過。

## 太空站參觀測試

這支需要 `playwright` 套件和 `QA_URL`。補齊後，1363、390、320 都停在微重力實驗的「慢動作回放」滑桿。`afdd0e0`（12/25）讓新訪客預設使用精簡顯示，滑桿要先選預測、釋放雙球後才出現，而測試寫於 12/24。

實驗沒有壞。在暫存副本只做下列其中一種調整，三個寬度都走完整輪，包含微重力、觀景艙、登月和返回：

- 開頁前切到完整顯示。原有步驟和判準一字未改。
- 維持精簡顯示，改成先選預測、按釋放，再選慢動作回放。讀值仍是 0.441 m、0.000 m、10.1° 與 23.9°。

建議採用第一種，在 `newPage()` 後加一行。精簡顯示的流程已由 `cabin_benches.py` 檢查，390 通過。

```js
await p.addInitScript(()=>localStorage.setItem('knowledge-island:display:1',JSON.stringify({simple:false})));
```

## 圖檔逐位元組比對

`orrery.md` 寫明這兩支依賴 ImageMagick 7.1.1-43。`orrery-assets` 的程式與樣式部分已通過，停在第一張圖。來源圖最晚和產出圖同一次提交，之後沒有再改過，所以沒有跡象顯示圖檔過期。

這只支持「編碼器版本不同」的推論。需要在裝有指定版本的機器上執行一次 `--check` 才能定案。建議檢查開頭先核對 ImageMagick 版本，像 esbuild 那樣直接說明版本不符。不建議改成容許誤差，也不要用其他版本重新產生圖檔。
