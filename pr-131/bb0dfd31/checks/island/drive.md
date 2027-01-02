# 消防局水箱車出庫

從消防局進門經接報與裝備到第三站「水箱車駕駛座」。在這裡可以選「開水箱車」（E），或直接接著去看幫浦（F）。[從搜尋或護照回到駕駛座](../../knowledge-city.html?place=fire-station&goal=fire-drive) 也能開始。車庫和第三站仍可步行參觀。只有上車才需要下載駕駛模組。

## 車頭過門，後輪在哪裡？

1. 車庫門關著時先升門。點一下「前進」或按 ↑ 即持續直行。小圖的黃線是後輪。拖曳可轉頭，C 切換車外視角。
2. 看後輪的黃線進綠帶再轉。← 往商場，→ 往警察局。車輛在轉彎帶和停車框前會減速，轉滿直角會回正。轉得太早可能碰到旁車或門框，太遲會走到路緣。
3. 看到煞車提示按空白鍵、↓ 或按住煞車鍵。觸控從手指按下就開始煞車。車子還會向前滑，停得太早可再前進。整台車停進框後才取得「水箱車出庫」章。T 看輪跡，對照綠色前輪和黃色後輪。白線橫跨兩個內側輪跡的半徑差。
4. P 可暫停。成功或失敗後可重試。按 Esc 或「回車庫」沿剛開過的路回放，還原車、捲門和步行位置。離車後可直接按 F 去看幫浦。原消防三關亮燈條件不變，駕駛是額外練習。

## 模型和空間

取自 `fire-station` 的原水箱車、車庫和車道。前後軸距、輪距、車身和後視鏡範圍共用 `fire-plan.js`，供建模、轉向、行人與車輛碰撞判定。停車區沿用事件集合點方向，往商場側縮短到接駁車等候範圍外。兩方向只在原市政街練習。離車後不保留臨時標線或占用車道。

以後軸中央為基準，固定轉向時，內側後輪半徑為轉彎半徑減半輪距。內側前輪半徑用畢氏定理由內側後輪半徑和軸距求出，兩者相差約 1.0 公尺。這個數值只適用於遊戲中的車型和轉角。此處是低速幾何練習，省略輪胎打滑、懸吊和真實交通，不作實車操作依據。

## 重跑抽驗

```sh
node checks/island/drive.mjs
node checks/island/learning-lights.mjs
node checks/island/play-assets.mjs --check
node checks/island/street-assets.mjs --check
python checks/island/truck_plate.py --out /tmp/fire-plate --width 320 390 1280
python checks/island/drive_walk.py --out /tmp/drive --width 390 1280 320
python checks/island/drive_edges.py --out /tmp/drive-edges --width 320 390
python checks/island/drive_walk.py --out /tmp/drive-cpu --width 320 --software
python checks/island/challenge_search.py /tmp/drive-find --width 390 --kind drive --links
```

調整供水線或水帶銘牌時，可用 `truck_plate.py` 走原本的前六站。第四站啟閉供水路線，320 px 另進出全螢幕。測試沿用實際視角，把三塊牌面的四角、入水短管與接頭環的全部頂點投影到畫面上，檢查離畫布邊界與可見按鍵至少 5 CSS px。每塊牌再取九個點，確認讀者和牌面之間沒有其他車體零件。這是指定導覽停靠角度的驗收。轉頭或自由走近後另看當下畫面。

實走從廣場出發，回到同一駕駛座後續查幫浦、水帶、車庫門、消防栓、兩側鄰區、回廣場與護照重訪。邊界測試另試關門、早轉、晚轉和提前返回。本機會刻意中斷一次下載再重試。正式入口可用 `--url`，實走和邊界測試可用 `--source` 核對版戳。主畫布亮度為抽樣，場景資源為記帳估值，窄版為 Chromium 觸控模擬。
