# 綠坡展廊的屋頂試雨

從軍營展示區向東走城市步道，穿過綠坡展廊西門。從電力教學站出發也能沿原路線到「看屋頂步道」。入口以 F 續走原展覽，以 E 上屋頂試雨。觸控版直接點相同名稱的按鈕。任何時候都可以走回展廊。原有電力五台操作、交班與護照紀錄各自保留。

## 一場雨，兩條路

1. 先在展廊看剖面，找出基質下的排水層。從原模型所在的跨間出東門，向右仍可看屋頂步道模型。正前方沿斜坡到試雨架。
2. 選一場雨，再選乾土或濕土。看灑水後有多少水下坡。可以暫時關閉控制板，回到設備前再繼續。
3. 下坡轉分水閥。左管進花園，經溢流口到街溝。右管直接到街溝。轉完到低處讀街溝量表，從一開始的雨量反推多少水暫時留下。答錯可以再讀、再算。
4. 選「同雨換閥」，用完全相同的初始狀態重放這場雨，只改流向。比較兩次的街溝水量。選「另做一場」可改雨量或土壤狀態。從北側休息廊回到原展廊的觀察點。

## 如何解讀數字

試驗盤的水平集水面積為 1 m²。1 mm 雨量落在這個面積上就是 0.001 m³，也就是 1 L。屋頂先存水，剩下的水下坡。進花園的水超過暫存量才會溢流。每次都可以用「屋頂截留量 + 花園暫存量 + 街溝讀值 = 降雨量」核對。32 mm 雨、乾土時，屋頂暫留 8 L，進花園後街溝收到 12 L。只把閥換成直排，街溝就收到 24 L。

兩種雨量、剩餘可儲水量、花園容量與動畫時間全為教學簡化值，集中在 `city/architecture/rain-scale.js` 和行動面板。每次獨立試驗只追蹤試驗盤的水，略去花園直接受雨、蒸散、入滲排空時間和雨強變化。暫存的水之後仍會滲入、排出或蒸散。讀值為累積量，不能用來推算洪峰或建造尺寸。移動距離與高差採島上尺度。

## 檢查

* `node checks/island/rain-garden.mjs` 核對路線高度、返回、遮擋、四組水量與模型上的量表、兩向分流和溢流。
* `node checks/island/teaching-growth.mjs` 核對主展區、後展廊、原有展件與入口。也可傳 `--deep`、`--empty` 或 `--wafer`。
* `rain_shift.py` 走完整操作，390 寬多做收起再開、答錯重試與同雨換閥，844 橫式由電力正門出發。`rain_foot.py` 以移動鍵走兩門、兩側通路及五道實體邊界。`rain_flight.py` 由軍營起飛，先在屋頂嘗試下降，再到草地落地。瀏覽器腳本沿用 `visit_receipt` 的 `--width`、`--out`、`--source` 與 `--url` 參數。

## 配置與原理參照

* [加州科學院公共樓層平面圖](https://www.archdaily.com/6810/california-academy-of-sciences-renzo-piano/5721cbebe58ece7096000003-california-academy-of-sciences-renzo-piano-public-floor-plan)與[設計團隊 RPBW 的室內和綠屋頂照片](https://www.rpbw.com/project/california-academy-of-sciences)提供採光中庭、觀察廊和種植區的銜接手法。
* [BIG，CopenHill](https://big.dk/projects/copenhill-2391)及[建築剖面與內外實景](https://www.archdaily.com/925970/copenhill-energy-plant-and-urban-recreation-center-big)提供沿工業設施登高與轉向回望的動線。島上為自訂雨水試驗設施。沒有搬入原圖或建築名稱。
* [美國環保署，綠屋頂的分層圖](https://www.epa.gov/heatislands/using-green-roofs-reduce-heat-islands)用於植栽、基質、濾層、排水與防水層的順序。[雨水花園照片與運作](https://www.epa.gov/soakuptherain/soak-rain-rain-gardens)與[綠色基礎設施實景](https://www.epa.gov/green-infrastructure/types-green-infrastructure)提供凹地、入口石溝與植栽帶配置。
