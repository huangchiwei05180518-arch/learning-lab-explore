# 招牌兩側與出口

[島上入口](../../knowledge-city.html) 的消防局、購物中心和體育館沿用[街區建築參照](street-buildings.md)與原有地點 ID。這次保留全部設備、房間、碰撞和教學順序。島上與圖解使用共同目錄。

## 為何有些瀏覽器會反字

街上與室內牌面都由單面平面組成。WebGL 的 FrontSide 會略過背面。軟體繪圖先把世界座標轉到螢幕，Y 軸向下，正面頂點的有向面積為負。招牌貼圖在有向面積為正時略過整個三角形，連深度也不寫入。在近裁切面把三角形切開後，仍採用相同規則。牆、透明材質、水面和沒有貼圖的幾何維持原有畫法。

- 消防局行人門外印值勤室，內側指向街道。車庫出勤動線與捲門可照舊使用。
- 商場從街上辨識購物中心，從書店往外看有出口箭頭。門楣共用建築圖集，牌面高度 58 紋素。圖集為 RGB5_A1，桌機與手機沿用同一份，額外模型包留作檢查。
- 體育館健身房與羽球場在走道側、場內側各有朝向來人的文字，共用同一圖塊。羽球網的高度比較可從兩邊讀，離開可再回到原來的高度線。
- 警察局及航廈沿用既有出口指示，軟體繪圖不再從背面透出門外標題。

## 複驗

用 Node 22 以上執行 `node checks/island/sign-faces.mjs`。兩種圖集各驗完整面與近切面，驗證背面無顏色、無遮蔽，前後幾何繪製順序不影響正面。再執行 `node checks/island/sign-clearance.mjs`，從書店與街道各抽查商場門牌的中心和邊緣，核對雨棚沒有切掉出入口的箭頭與文字。

在有 Python Playwright 及 Chromium 的環境，從專案根目錄執行以下指令。可另加 `--url` 指到正式站及 `--source` 指定頁尾原始碼版本。加 `--software` 驗證關閉 WebGL 的情況。

```sh
python checks/island/sign_route.py --out /tmp/signs --width 390 320 1280
python checks/island/sign_views.py --out /tmp/sign-backs --width 390 --software bay-exit mall-door gym-court gym-door civic-door air-door
python checks/island/field_camera_transfer.py --out /tmp/sign-transfer --width 390
```

第一組從廣場實走，經車庫操作捲門、書店掃碼、體育館取號與測網高，轉頭再返回。第二組用原站儲存位置取固定視點，與實走紀錄分列。第三組帶著相片往返消防局與商場，保留原有拍照時的額外空間檢查。行動版為 Chromium 觸控模擬。

## 書架、港灣與同型招牌

圖書館戶外 A、B 架兩側各有獨立字形。從館側貼近綠牌，近裁切面可以切掉板體，這時遠側的字也必須消失。市場柱牌、望火樓視線圖與圖書館的實體筆畫只朝讀者繪製，保留地面、板體和其他景物的雙面繪圖。B02 地牌在走過後朝回程轉正。港口沿用岸側「客運棧橋／沿港灣步道回岸」和海側「往棧橋／候船棚」的獨立牌面。

下列檢查沿用[圖書館與戶外閱覽角](campus-fronts.md)和原有棧橋配置。掃描器用測試頁面的匯入對照表在場景外逐區建立模型，不可將其網路用量計入遊客路線。輸出含貼圖三角面數、實體筆畫面數和繪字紀錄，不能代替實景讀牌。

```sh
node checks/island/aisle-letters.mjs
node checks/island/ink-faces.mjs
source_id=$(python checks/island/stamp.py | cut -d' ' -f3)
python checks/island/sign_inventory.py --out /tmp/signs.json --source "$source_id"
python checks/island/sign_pairs.py --out /tmp/signs-webgl --width 1280 --source "$source_id" skin-b skin-type b-outer b-inner port-out port-in sail-out sail-in near-side
python checks/island/sign_pairs.py --out /tmp/signs-fallback --width 390 --source "$source_id" --software skin-b skin-type tile-out tile-in fire-board market-post
```

固定鏡位的 `skin-b`、`skin-type` 用來抓近裁切後露出的反字。一般距離另查兩面的 A 溪流、B 森林，並從棚內回望岸上。用 `--url` 及該版頁尾來源可在正式站複測。

## 看不全的牌淡出

[sign-legibility.js](../../city/architecture/sign-legibility.js) 在每次繪製前取樣近處牌面的文字範圍，逐點檢查是否落在畫布外、操作鈕或小地圖下、或實體三角面後方。遮住約半個字就把整塊字淡回牌面底色。底板、場景、鏡頭和停點不動，視線恢復後字也恢復。目前用於消防局、警察局、番茄田、鄰里市場、觀月台、學校、圖書館、醫院、航空交通區、碼頭、太空中心、電力館、晶圓館、捷運兩站、接駁車三站、火車站與列車、水塔和營區後場，在 `blocks.js` 的 `lettered` 加入街區 ID 即可擴用。進門後才載入的房間 ID 是 `街區/inside`，跟著自己的街區走，不必另外列名。出口銅牌沿用原有的淡出。`art` 畫的圖牌（黑板提問、候船動線圖、架位大牌）不在此列。

立在牌前的柱子也算遮擋，牌面前方只留 2 公分容差。因此柱子不可穿過牌面，否則那塊牌會一直空白。航廈的「公共等候區」原本被外牆柱切開，已掛到柱子前面。

`studio.js` 的 `sign` 直接畫出 `↶`，不依賴裝置字型。遠看的牌避免以「回」開頭，小字會糊成空方框。

`node checks/island/sign-legibility.mjs` 用實際消防局模型核對遮擋、按鈕與畫布邊三種情況。`python checks/island/sign_fade.py --width 1280 390 --out DIR` 從地圖走到第 7 站，量牌面像素是否仍有字。

屋頂上的浮動館名用同一個判斷。`sky-tags.js` 先照舊用各館外框和按鈕位置選標籤，再把標籤在畫面上的矩形放回屋頂的距離，檢查前方有沒有樹、平台、車或牆。遮住約四成就不顯示，也不占位置。館名自己的建築不算遮擋。

`python checks/island/tag_fade.py --width 1280 390 --out DIR --part tag` 從學校走向醫院，讓行道樹擋住再讓開，來回兩次，並在觀月台面向圖書館背牆。`--part boards` 沿導覽量番茄田、市場和觀月台的牌。兩段可同時執行。

`python checks/island/board_fade.py --width 1280 390 --out DIR --part campus` 沿導覽量學校、圖書館和醫院。`--part shore` 是碼頭、太空中心和航空，`--part works` 是電力館，`--part wafer` 會穿上無塵衣走完晶圓館產線。`--part metro` 是捷運兩站，`--part rail` 走到月台後搭火車往返體育館站，`--part bus` 是接駁車三站，並從座位看車內目的地牌，`--part camp` 徒步走營區後場。八段可同時執行，水塔用 `water_walk.py` 走查。

車門上的目的地牌會在列車停著時換字，之後畫面可能不再重畫。因此 `walk.js` 要等車輛、門和換字牌都就定位才判斷牌面，順序顛倒會留下空白牌。`--part rail` 的回程站核對這一點。接駁車內的目的地牌原本有一截埋進車頂內襯，已下移 7 公分。

手機小地圖有方形和寬形兩種。寬形只用在門楣前和窄通道，其他地方要維持方形，否則會蓋住下一塊指路牌。電力館第 9 站和晶圓館第 13 站會核對這一點。

體育館和營區前段的展室尚未套用。商場也尚未套用。它的牌多半指向電梯和樓層，被切掉一部分時整塊淡出會少掉指路資訊，需先決定保留哪些。
