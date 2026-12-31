# 初訪主線 A　廣場的三個記號

沿用 12/31 提案第 2 頁及原有新手三站。先看電子的落點，再沿銅帶的邊繞回來，最後走過發電到燈具的路。從單點、線到完整流程，離開時用三個動作回想各自的地點。可從[廣場](../../knowledge-city.html)先自由逛，有需要再用地圖續走。手動排行程的選擇優先。

|順序|操作與查核|步行接下一站|
|---|---|---|
|物理實驗樓|發射，按同量比較，三組各補到 400 顆。只看第一顆亮點不算完成。|出館沿美術館前往東到博物館。|
|博物館|近看《迴帶》。第一圈到相對側，第二圈回到起點。|沿廣場南緣往西，轉入學校西側步道，走到底轉向東。|
|電力教學站|由入口走到燈形標記，從發電、輸電、變電、配電走到燈具。|點「回想三站」，或從地圖、廣場再開。|

## 維護

- 站序、既有動作和預計分鐘取自 [first-route](../../city/first-route.js)。收起僅存偏好，沒有第二份完成清單。重新開頁會指向第一個未完成的動作。門口、站內和地圖仍可直接點選。
- [island-trail](../../city/island-trail.js) 沿用原本的入口與西側步行線。下個轉角進入 1.5 秒步程時，在原引導位置標方向。距離仍計到站，估時採現有步速 3.9 公尺／秒，沒有倒數。轉角後回到簡單的下一步。
- 三站動作全部記下後才顯示回想。圖示為原創記憶提示，電子只畫落點。走過的門、點選次數和[搜尋深連結](../../knowledge-city.html?place=plaza&goal=plaza-recall)均不能代替測量。錯答留在同題，關閉回原位置。全部答對才記一枚跨館章，重新答不重複。章名及搜尋別名共用 [challenge-labels](../../city/challenge-labels.js) 的 plazaSeal。這枚章不占建築的燈號。
- [回想卡](../../city/plaza-recall.js) 僅按需載入。重新開卡會從第一題開始，已有三站紀錄保留。雙縫完整記憶路線仍可另外參加。其他規劃路線未施工。

## 驗證

三寬均使用一般入口和畫面按鈕。戶外連走從場館資料讀取目標座標，以鍵盤或觸控前進、拖曳轉向，不寫角色位置。回想開關前後對照同一停點，檢查畫布抽樣、傳輸、近景重疊、釋放及護照。直向、橫向均為瀏覽器模擬。正式站另附上 --url 和 --source，分別給入口網址和頁尾完整 SHA。

```sh
node checks/island/plaza-memory.mjs
node checks/island/trail-paths.mjs
python checks/island/plaza_walk.py --width 320 390 1280 --out /tmp/plaza-walk
python checks/island/plaza_memory.py --width 320 390 1280 800 844 --out /tmp/plaza-card
python checks/island/physics_links.py --plaza --width 320 390 1280 --out /tmp/plaza-search
```
