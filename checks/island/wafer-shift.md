# 晶圓學習館的一班工作

由[晶圓學習館入口](../../knowledge-city.html?place=wafer-hall)沿正門進入。自由參觀走左側黃線。要完成一班工作，先去更衣室。館內的八站產線、圖解入口與護照沿用原編號 `city-wafer-line`，地點為 `wafer-hall`，工程街區為 `wafer`。

## 先看空間，再看機台

|記憶點|要做的事|當場可核對的結果|
|---|---|---|
|更衣室衣櫃|取無塵衣，也試一次放回|衣架顯示取用狀態。未著衣進風淋時提示返回更衣室|
|風淋室的噴嘴和內門|按啟動，等門升起|循環中前後門關閉。完成後能走到進料口，左側另有參觀和返回通道|
|橙色晶圓盒|叫送，等吊具到位再進料|吊具沿軌道移動再下降。第一片有批號|
|中央曝光台|完成前兩站，改對準偏移|未對準可在量測時退件，回到進料換新編號。圖解關閉保留偏移|
|分選圖|量測後做電性分選，再切割、封裝、終測|核對九格分選和送下游的那一顆，批號一路保留|
|良率監控室牆面|終測後到監控室，量一次，只改一項再量|牆面跟剛才的檢查台相同。21 格是另一個簡化挑戰，與九格分選分開。原本 18 顆達標的條件不變|
|交接臺|先選錯，再用最後一次的合格顆數交班|可重答，未達標可轉向監控台重測。交班不多發一個章|
|廊下與潔淨展廊|走後門看四件展品，回來循原門離館|也可以從 1 號機台沿黃色參觀通道回到原門，或在館內選擇回到入口|

這是島上的教學模型。實際工廠分區、物流線、製程條件與管制依廠區而異。通道、風淋時間、位移、設備外形和檢查數字用於情境操作，不作現場規程或製造參數。換裝與交班是這次參觀的狀態。護照沿用站內儲存方式。

## 平面圖和現場參照

|來源|在島上採用的部分|
|---|---|
|滑鐵盧大學 [QNC 設備分區](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/qnc-lab-equipment) · [一樓平面圖](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/sites/default/files/styles/uw_is_ig_medium/public/uploads/images/qnc-mainfloor_0.png?itok=L7AwQfE5) · [實景](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/sites/default/files/uploads/images/univwaterloo_lazaridisquantumnanoctr_pp2012_lg.jpg)|入口先分流、中央走道兩側配置設備，局部暖色照明|
|史丹佛大學 [更衣指南](https://snfguide.stanford.edu/gowning)|進入工作區前先換裝，衣櫃和工作區分開|
|猶他大學 [NanoFab](https://www.nanofab.utah.edu/) · [室內照片](https://www.nanofab.utah.edu/wp-content/uploads/2015/11/1orig-small.jpg) 與 [imec 廠房](https://www.imec-int.com/en/infrastructure)|明亮的天花、連續濾網與設備間留出的操作面|
|村田機械 [廠內搬運系統](https://www.muratec.com/cfa/products/trans.php)|下方作業，上方以軌道運送。晶圓盒由軌道下降至機台接收座|

只取分區和設計做法。網頁內的幾何、招牌和動作由程式繪製，未嵌入參照照片。

## 位置與驗收

- `city/architecture/wafer-collection.js` 保留八站相對位置與更衣教具說明。`wafer-plan.js` 定位門、操作面、機台、通道與碰撞範圍。`wafer-studio.js` 的導覽和 `wafer-plant.js` 的模型共用這份位置。八站操作出自 `city/wafer-line-model.mjs`。
- 正門未移動。工作間向後增加 3.39 個島上距離單位，後門在 z=54.12。航廈往軍營的步道沿廊下 z=55.714 通行，兩館之間另有直通商圈的步道。地表和通行由 `city/transport-districts.js` 的同一折線生成。
- 消耗較高的立體零件只隨街區載入。終測後打開挑戰才載入良率模組。更衣室、機台與展廊共用既有街區釋放方式。門片和設備的動作共用逐幀更新，沒有每台獨立的常駐計時器。
- 由正門手動走入、試錯、重測、交班和自由返回需要分開測。另測電力站往返、鄰接航廈、潔淨展廊增減展件後的路線。模擬寬度和實體機型分列。場景預算是追蹤資源估算，不代表整個瀏覽器的峰值。

```sh
node checks/island/wafer-shift.mjs
node checks/island/wafer-yield.mjs
node checks/island/teaching-growth.mjs --wafer
node checks/island/teaching-growth.mjs --wafer --empty
node checks/island/teaching-growth.mjs --wafer --deep
node checks/island/airport-buffer.mjs
python checks/island/wafer_walk.py --width 390 --out /tmp/wafer-lesson
python checks/island/wafer_foot.py --width 390 --out /tmp/wafer-walk
python checks/island/wafer_retry.py --out /tmp/wafer-retry
python checks/island/crossings.py --route gallery --width 390 --dpr 2 --cycles 1
```
