# 棧橋腳踏車的操作與驗收

從客運棧橋選「去騎腳踏車」，走到車架選「上車換檔」。也能從護照或搜尋結果走到同一台車。原來的 12 站導覽照常使用。

- 按「踩踏」連踩，再按一次滑行。向左右拖動微調車把。電腦可以用空白鍵踩踏、G 換檔、方向鍵控制車把和煞車、P 暫停、Esc 下車。也能直接點按鈕。
- 先用輕檔踩完一圈，再換快檔踩一圈。左上角圓環量的是這一檔已踩的部分，換檔會重新計算未滿的一圈。滑行時後輪轉，踏板停，不算測量。
- 煞車一般會停車。看到黃白線時按一下，會輔助減速到出彎。顯示的入彎速度超過 2.9 m/s 時從彎前再試，已量出的數字保留。這個限速用在練習場，實際安全車速受路面、視距與車況影響。
- 沿綠線回棧橋。用兩檔各踩滿一圈且完成返程才會在護照蓋「海岸換檔」。下車後維持原視角、按鈕焦點和導覽。檢查棧橋地圖燈，運動章歸到棧橋，體育館不應點亮。

## 對照的意義

假設輪周 2.1 公尺，沒有打滑，踏板帶動後輪。教學車的輕檔是 1 比 1，快檔是 2 比 1。踩一圈分別走 2.1 和 4.2 公尺。同樣的曲柄力矩下，輕檔的輪緣推力較大，適合上坡。距離是量整圈的傳動結果，速度另受坡度、阻力、踩踏頻率和煞車影響。

## 維護

車架跟著港口載入，活動沿用同一輛車。地形取自海岸步道，踏板和車輪共用輪周常數。開玩後才下載 cycle.min.js，離開要釋放騎士、練習路面、取景資源，恢復車架、街道細節與地圖。版本檢查包括搜尋清單、入口、載入對照與街景程式。

在專案根目錄使用 esbuild 0.25.12 與 Chromium。重新產出檔案時移除前兩行的 `--check`。正式站檢查另帶 `--url` 與 `--source` 指定網址和頁尾原始碼版本。

```sh
node checks/island/street-assets.mjs --check
node checks/island/play-assets.mjs --check
node checks/island/cycle.mjs
node checks/island/learning-lights.mjs
python checks/island/cycle_walk.py --width 390 320 1280 --out /tmp/pier-game
python checks/island/cycle_walk.py --width 320 --software --out /tmp/pier-no-webgl
python checks/island/challenge_search.py /tmp/pier-search --kind cycle --width 390 --links
```
