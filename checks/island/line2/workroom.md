# 工作間樣板

[workroom.js](../../../city/architecture/workroom.js) 把 `teaching-wing.js` 的展廊改成館方人員在用的房間。平面、阻擋、導覽停點、屋頂線都不動，只換牆、燈、陳設和牌子。消防局的訓練器材室已經套用，其餘四棟仍用原來的展廊。

## 標準

- 走道側改成實牆，每段一扇窗，沒有整面玻璃和天窗，也沒有玻璃罩、展臺和編號。
- 牌子用 `tag()`，貼在器材或牆上，上限 0.9 × 0.2 公尺，超過會直接報錯。郵局室內的牌子高 0.14 到 0.24 公尺，以它為準。
- 器材用真實大小，放在地上或工作桌上，旁邊要有人在用的痕跡，例如水杯、記錄夾、長椅、布告欄。
- 說明文字放進畫面下方的面板。走近並面向器材就會出現，不必先按「下一步」。

## 把一棟換過來

1. 平面檔把 `exhibitHall(works,x,front,side)` 換成 `workRoom(works,x,front,side,furniture)`。`furniture` 是窗下的矮家具，例如 `{kind:'settle',bay:1,width:1.5,depth:.36}`，`bay` 是第幾段，種類有 `settle` 和 `sideboard`。它們會自動加進阻擋。
2. 同一個檔把 `title` 和 `bridgeBoard` 換成 `doorTag:[x,y,z]`，`flags` 改成房間的名字，`exit` 是門內側的去向。
3. 繪製檔把 `buildExhibitHall(...)` 換成 `buildWorkRoom(list,e,theme,draw,approach,turn)`。`turn` 沿用原來的值。`theme` 要有 `wall dado frame trim metal floor seam roof` 八個顏色。
4. `draw(s,work,room)` 畫真實大小的器材，正面朝 +Z，`room.back` 是背後牆面的位置。落地的器材在資料加 `mount:'floor'`，用 `tag()` 掛自己的牌。其餘站在工作桌上，牌子由樣板掛。
5. 導覽加 `closeUp:p=>standingAt(stops,site.locate(p))`，停點名稱和說明改成房間的用語。停點座標照舊。
6. 搜尋原來的展廊名稱，更新導覽文字、路標、`city.js` 的提示判斷和檢查檔。

側牆的開口照平面的 `walls` 決定，綠坡展廊那兩個門會自動留出來。標 `landing` 的那一段不放器材，由該館自己畫。地面層的花圃照 `orchard` 的範圍畫。

| 館 | 平面 | 繪製 | 盤點建議的房間 |
|---|---|---|---|
| 航空 | `air-plan.js` | `air-gallery.js` | 維修工作區 |
| 太空 | `space-wing-plan.js` | `space-gallery.js`，`turn` 為 π | 組裝測試間 |
| 綠坡 | `teachingWing('grid')` | `power-studio.js` | 園藝工具間或集水設備間 |
| 晶圓 | `teachingWing('wafer')` | `wafer-studio.js` | 設備維修通道 |

綠坡和晶圓共用 `teachingWing()` 與 `buildTeachingWing()`，要分別換，就依 `id` 分流。遠景外形在各館的 `*-forms.js`，走道側也要從整片玻璃改成實牆開窗。

## 驗收

`node checks/island/workroom-fit.mjs` 用五棟現行的平面各蓋一次空房間，核對平面不變、走道暢通、側門打通、牌子不超過上限。一棟換過來之後，要在這支檢查的清單標記，再跑該館自己的增減展品檢查、三個寬度的實走和記憶體峰值。
