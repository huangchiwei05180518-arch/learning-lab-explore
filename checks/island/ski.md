# 高山模擬雪道

[從原高山入口開始](../../knowledge-city.html?place=ecosystem-alpine&goal=sport-ski)。在高山步道選「滑雪過旗門」。這是一段附在原地形上的運動模擬，沒有更改高山棲地。原「觀察」仍可前往岩稜與箭竹草坡。

- 輕點方向、鍵盤 ← → 或 A／D 控制轉向。也能在雪坡上用滑鼠或手指左右拖曳，選擇想滑到的位置。轉彎要留距離，兩支雪板都要穿過旗門。旗門的白紋數量是順序。
- 點一次煞車或按空白鍵、↓、S，等雪板停穩。三道門與停進綠區缺一不可。暫停鍵或 P 可繼續，回高山或 Esc 回到出發處。只有完成才得到「高山運動 · 滑雪過旗門」章。結果剛顯示時會保留 660 毫秒閱讀時間，手指在原位置放開不會重開。
- 成功後可改低姿勢再滑一次，對照兩次開始煞車時的速度與實際滑行距離。提前煞車、漏過旗門、滑出綠區都可以原地重試。

## 同一個坡面

高山 `ecosystem-alpine` 的地面步行狀態決定能否開始。場地由 `districts.js` 既有位置與 `walkingHeight` 產生。從箭竹草坡東側至湖泊北側，中心線水平投影約 40 公尺。半公尺取樣一次，取雪道橫斷面原地面的最高點，額外留出積雪厚度與終點緩坡。雪面、旗桿、判定、雪痕與相機追蹤共用 `piste()` 的局部座標。地圖、步行碰撞與觀察物件沿用原資料。只有進練習後才在原畫布加入這些物件，移動鏡頭，不改訪客位置。退出時復原天空、繪製比例、陰影、焦點並解除模型與場景記帳。

## 比較時控制了哪些條件

為留時間反應，畫面用約 0.61 倍慢動作，載入或慢幀可能再放慢。讀值用模擬時間。入門練習把加速度簡化為沿坡重力、固定滑行損耗、與速度平方成正比的阻力，以及轉彎損耗。低姿勢只減小速度平方項的係數。煞車後兩趟一律採每秒減速 3.55 m/s 的教學假設。記錄實際沿雪板軌跡積分的距離，並用 `v² / (2a)` 檢查。提示使用當下坡角估計水平落點，真正通關仍以停穩後的位置為準。這些數值用於比較，不能拿來推估真實雪場的安全距離。

## 驗收方式

```sh
node checks/island/ski.mjs
node checks/island/learning-lights.mjs
node checks/island/play-assets.mjs --check
node checks/island/street-assets.mjs --check
python checks/island/ski_walk.py --out /tmp/ski --width 1280 390 320
python checks/island/ski_edges.py --out /tmp/ski-edges --width 320 390
python checks/island/ski_walk.py --out /tmp/ski-software --width 320 --software
python checks/island/challenge_search.py /tmp/ski-search --width 390 --kind ski --links
```

用 esbuild 0.25.12 重建。瀏覽器測試可加 `--url` 指向正式站知識島嶼。實走與邊界腳本可另帶 `--source` 核對頁尾完整提交。網路斷線只在本機攔截一次練習模組。檢查紀錄含實際操作、按鈕尺寸、畫布繪製抽樣、請求與釋放事件。場景資源不涵蓋整個瀏覽器，抽樣也不能代表所有幀。小螢幕是 Chromium 的 CSS 寬度及觸控模擬，手機與平板實機請分列。
