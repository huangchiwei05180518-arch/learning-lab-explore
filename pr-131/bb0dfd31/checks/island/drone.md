# 岩岸潮間帶的無人機取景

從島嶼地圖選「岩岸潮間帶」，或用 [護照目標](../../knowledge-city.html?place=ecosystem-coast&goal=pilot-drone) 抵達。海岸航拍是自選活動。進入棲地時仍能觀察生物，也能往河口和近岸淺海。按「無人機取景」才下載練習模組。印章、搜尋、地圖及回訪共用 `pilot-drone`、`ecosystem-coast`。

## 拍兩張，再自己飛回來

1. 起飛。用方向鍵、WASD、拖動搖桿或點水面移動。圓標或邊緣箭頭也能點，機體會朝它飛。接近後鬆手等待置中。
2. 俯拍 3 m 與 6 m 兩張。E、Q 升降，C 切換視角，空白鍵拍照。兩張都要回到同一個圓標，鏡頭垂直、位置高度穩定才記錄。比較框中圓標的大小、三角標有沒有入鏡。
3. 飛回 H 浮臺。降到 3 m 並置中，按「降落」或空白鍵。落地才蓋章。P 暫停，Esc 或「回岩岸」隨時原路返回。提前離開保留原有護照，不會取得新章。

## 為什麼高度加倍就能拍到四倍面積

練習用相同的正方形視野垂直向下拍。標記的印刷面在同一高度。讀值是鏡頭到這個平面的垂直距離。這個鏡頭的半視角正切為 1/2，所以平面上能拍到的寬度等於高度。3 m 覆蓋 3 m × 3 m，6 m 覆蓋 6 m × 6 m。橙色圓標在照片裡的直徑約縮到一半。地形有起伏、鏡頭傾斜或使用變焦時要另算。

正方形是直接從同一個 3D 畫布中央擷取。隨視窗調整投影，保持取景框內的實際角度不變。兩張 204 × 204 的影像只在目前練習使用，離開即釋放。頁面不要求相機、定位、檔案或上傳權限。這是幾何取景模擬，移動範圍、速度與浮臺位置專供島上練習。

## 空間與驗收

`drone-flight.js` 的 `survey` 將原棲地和海岸線轉成浮臺、標記及飛行範圍。同一份數值供建模、操控與驗收用。海面沿用原海岸和海平面，練習區避開河口出海處和海床步道。返回後原棲地的鏡頭和步行範圍不變。

```sh
node checks/island/drone.mjs
node checks/island/learning-lights.mjs
node checks/island/play-assets.mjs --check
node checks/island/street-assets.mjs --check
python checks/island/drone_walk.py --out /tmp/drone --width 390 1280 320
python checks/island/drone_edges.py --out /tmp/drone-edges --width 320 390
python checks/island/drone_walk.py --out /tmp/drone-cpu --width 320 --software
python checks/island/challenge_search.py /tmp/drone-find --width 390 --kind drone --links
```

前端打包用 esbuild 0.25.12。可傳入 `--url` 指向知識島嶼正式入口。實走與邊界測試可傳 `--source` 核對頁尾提交。失敗重試只在本機刻意中斷一次模組請求。照片檢查讀取兩張畫布的橙色直徑及三角標金色內芯，和按鈕文字分開。場景總量只含受記帳的資源。主畫布亮度採抽樣，Chromium 小尺寸觸控驗收與手機實機分列。
