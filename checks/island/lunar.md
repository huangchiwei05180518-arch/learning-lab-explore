# 第 12 批　從太空站飛到月球

從[中央廣場](../../knowledge-city.html)選「太空中心」，或從[觀月台](../../knowledge-city.html?place=observatory)設定地點和 UTC 時間，關閉目鏡後打開「觀察」，沿步道到太空中心。

1. 在大廳用「前往登艙」走到塔下，或沿設備逐站走完。到 400 公里後停靠太空站、到觀景窗。選「飛向月球」才下載第二段。可以在這裡直接返航。
2. 飛行途中按「通話」呼叫地球。抵達月球近側再呼叫一次，比較往返秒數。到月背再試。飛船繞出月球邊緣時，面向地球的那一側會重新收到訊號。
3. 選「望向地球」觀察，再回全景。降落後可轉頭、按「比較盈虧」對照兩地的亮面。關閉後保留原觀察角度。選「返航回島」，在太空站換回第一段返回艙，降落後返回塔下。再按 F 或「下一步」走回原來的大廳。
4. 拖曳或方向鍵轉頭。Home 回正，空白鍵暫停或繼續，Esc 先關面板，再按一次直接離開。可以沿途調速、快轉、提早返航，或隨時回廣場。3D 中斷時用標明的平面示意圖繼續。觸控版也能完成通訊與亮面比較。

## 比例與依據

- [NASA 月球資料](https://science.nasa.gov/moon/facts/)的平均地心月心距離為 384,400 公里。里程表把太空站到月球近側映射到這個範圍，繞月時保持終點值，回程依原路倒數。手冊另列當時天文計算的地心月心距離。旅程用分段速度壓縮，約 70 小時 48 分的單程用 68 秒播放，途中停站時間另計。回程時天文時間繼續前進。
- [NIST 真空光速](https://physics.nist.gov/cgi-bin/cuu/Value?c)為每秒 299,792.458 公里。以示意里程除以光速，終點單程約 1.282 秒，立即回覆則往返約 2.564 秒。通話是本頁文字模擬，使用單調時鐘，不需要麥克風。實際提示會等到下一個畫面更新。地球與飛船間的線段和月球相交就中斷，省略中繼、反應時間和處理延遲。可對照 [NASA 阿波羅 8 號](https://www.nasa.gov/history/50-years-ago-apollo-8-in-lunar-orbit/)及[中繼通訊](https://www.nasa.gov/communicating-with-missions/)。
- [地球升起](https://science.nasa.gov/resource/earthrise/)由飛船移動帶出。天球沿用觀月台的 Astronomy Engine 與 HYG 4.1 亮星。以出發地的東、上、南向量作慣性參照，地球自轉、日月方向與亮面每 15 分鐘取樣，逐幀內插。近地的方向與視角沿用原場景。月球朝向簡化為同一面向地球，忽略天平動和食影。日光視為平行時，從兩地互看，[兩顆天體](https://science.nasa.gov/resource/the-earth-moon-system/)的亮面分率近似互補。比較圖為方便觀察，統一將亮邊轉向外側。
- 拾光號、航線、示意著陸地點、近景隕石坑、岩石和光影皆為教學設計。地球與月球用站內壓縮圖資，詳見 [NASA、HYG 及天文函式庫出處](../../vendor/ASTRONOMY-SOURCES.txt)。當作壓縮比例的觀察旅程使用，無軌道力學、駕駛或真實任務控制功能。

## 程式、載入與資源

- 保留 `spaceport`、`studyBoard`、`studyFlight` 和舊連結。只切換同一頁的攝影機。地面站點、碰撞、街道由原本的 `architecture/sites.js`、`port-plan.js` 和 `visits.js` 管理。飛行為預定航線。太空視角能轉頭，沒有自由行走的月球基地。著陸點局部座標在 `lunar-ground.js`，里程與站點時間在 `lunar-course.js`，航線、視角及相對位置在 `lunar-astronomy.js`。新航段沿用原有共用資料，沒有複製展項。
- 按下按鈕才載入 `lunar.min.js`、`lunar.min.css` 和既有 `moon.webp`。航程共用同一繪圖環境、星表、地球貼圖、雲圖和材質。返抵太空站或提前離開時立即釋放月球紋理、局部地表、登月艇和星點緩衝。離開第一段才歸還地面繪圖資源。未完成的下載與通話可取消。
- 首載上限 896 KiB。太空中心與登艙合計、選擇前往月球後的增量分別限傳輸 96 KiB、解碼 320 KiB。用瀏覽器 Resource Timing 的 `encodedBodySize` 量傳輸本文，快取讀取另列。每個公開執行檔限 64 KiB。含原場景、第一段、月面、共用模板和建造暫存的資產峰值限 24 MiB。JS 堆、作業系統程序常駐記憶體、繪圖驅動和合成器另看，不可相加。
- 正式驗收把 `--url` 指向實際 GitHub Pages。桌面與 390 / 320 像素模擬分列。實機另記裝置、瀏覽器、直橫向和數字，沒有實機時務必寫未驗。

## 重跑

```sh
# 使用 esbuild 0.25.12。要重新產生壓縮檔時拿掉 --check
node checks/island/flight-assets.mjs --check
node checks/island/journey.mjs
node checks/island/lunar.mjs
for dim in 390x844 320x568 568x320 1920x959; do
  python checks/island/lunar.py --task tour --width "${dim%x*}" --height "${dim#*x}" --out /tmp/lunar/tour
done
for task in phases reverse fallback sizes memory pace; do
  python checks/island/lunar.py --task "$task" --out "/tmp/lunar/$task"
done
```

`tour` 從廣場出發，逐站量通話、鏡頭、互補亮面、輸入與回程。`phases` 走觀月台到太空中心，核對兩個接近新月與滿月的日期。`reverse` 覆蓋提早返航、旋轉和打斷通話，`fallback` 覆蓋六種中斷。`memory` 連走三次觀月台、太空中心、月面再折返，記錄卸載前後和全程峰值。`pace` 在沒有其他測試並行時跑原速往返，列瀏覽器繪圖器和每段幀時間。
