# 自選行程

從[廣場](../../knowledge-city.html)提示旁的「排行程」或地圖進入。同一次開頁可改主題與時間，不要求先開行程才探索。按「套用行程」會留在原處，「前往下一項」才帶到下一站。關閉或 Esc 放棄這次修改。按清空後選取消行程，可恢復原來三站。已做過的測量保留在護照。

## 時間怎麼算

- 戶外三個入口沿用 first-route.js 的 3、2、3 分鐘。實驗名稱直接讀取 passport-targets.js。
- 太空中心按既有設備所在的控制室、艙體、火箭分成三個主題，保留先看航線台再到追蹤台的次序。站內五項合為一個主題。每項暫估兩分鐘，登艙與停靠共加三分鐘。這些是規劃用的估計，沒有倒數或逾時懲罰。
- 全選 15 項約 35 分鐘。時間條比較所有勾選項目的估時與可用時間。若已做過部分項目，下方會另列剩餘時間。軌道項目仍須親自登艙與停靠，選主題不會給成績或略過登艙。
- 行程只保留在目前頁面。完成判斷沿用既有 learning-record。新手三站、街道提示、出館距離、地圖和護照共用同一組 ID。地面操作與護照共用目的地，沒有複製設備。學習內容、進度格式及搜尋資料不變。

## 重跑

```sh
node checks/island/street-assets.mjs --check
node checks/island/itinerary.mjs
node checks/island/trail-paths.mjs
python checks/island/itinerary.py --out /tmp/trip
python checks/island/itinerary_retry.py --out /tmp/trip-retry
```

可加 --url 指向完整 knowledge-city.html 及 --source 核對頁尾版本。重試測試停用 WebGL，只在測試瀏覽器各中斷一次選用的行程模組和護照模組，再從地圖重試。320、390 皆為 Chromium 模擬，不代表手機實機。
