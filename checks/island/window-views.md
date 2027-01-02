# 商場、警察局及機場的窗景

沿用 [商業街原創建築](street-buildings.md) 及 [航空交通區](air-garden.md) 的原始設計與島上位置。窗戶仍透過真實開口看到這座島的幾何。綠帶和櫃體是教學場景的原創配置，無外部影像或取景照片，亦不代表任何機場的實際安全距離。

- [購物中心](../../knowledge-city.html?place=shopping-centre) 一樓結帳台旁轉身，二樓電梯外的欄杆往外看。看得到街道、站棚及對街建築，遠處隔著錯位綠帶。
- [警察局](../../knowledge-city.html?place=police-station) 取號後從街側窗或出口看出去，橫過車道的街景有遠近層次。行人能從商場西面沿原有步道轉入航空交通區。
- [航空交通區](../../knowledge-city.html?place=aviation-terminal) 進門看航班板右側、提領區的吊牌背面，再沿安檢、登機與提領動線走回席旁看飛機。票務、閘門與行李的狀態燈都有獨立的實體支撐。從這裡仍能看見展示飛機與拖車，走出門才釋放室內設備。

## 維護

機場圖面的 `airport-landside.js` 中，`plantedEdges` 的起訖點、半深度、高度、樹冠數共用於近景、遠景與通行判定，一批頂點顏色，沒有貼景或反射相機。綠帶設在原可走區外，保留轉折與公共廊道。變更任一區位置時一併檢查視線與連接道路。這次未更改共用知識資料、展品、室內比例或入口 ID。無 WebGL 時的字牌背面由下一項獨立驗收。

`window_views.py` 使用頁面原有的離開後恢復功能，固定站位、仰角與水平角，以便做前後對照。`window_route.py` 從廣場操作地圖、下一步、互動及轉頭。390 px 的完整路線含三地、六項航廈設備和出門釋放。320 與桌機抽樣至報到廳。轉頭後地圖與回廣場按鈕沿用既有單指手勢處理。

```sh
node checks/island/street-assets.mjs --check
node checks/island/window-rays.mjs
node checks/island/air-garden.mjs
node checks/island/fronts.mjs
python checks/island/window_route.py --out /tmp/window-route --width 390 320 1280
python checks/island/window_route.py --out /tmp/window-soft --width 390 --software
python checks/island/window_views.py --out /tmp/angles --width 1280
python checks/island/field_camera_transfer.py --out /tmp/photo-reserve --width 390
```

瀏覽器測試可指定 `--url` 與 `--source` 核對正式頁與頁尾原始碼版本。另以 `crossings.py` 的消防局及商業街往返量測街區釋放。390、320 為觸控模擬。模型資源預算包含共用場景、遠近景、貼圖和暫存，程序記憶體另列。
