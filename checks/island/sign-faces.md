# 招牌兩側與出口

[島上入口](../../knowledge-city.html) 的消防局、購物中心和體育館沿用[街區建築參照](street-buildings.md)與原有地點 ID。這次保留全部設備、房間、碰撞和教學順序。島上與圖解使用共同目錄。

## 為何有些瀏覽器會反字

街上與室內牌面都由單面平面組成。WebGL 的 FrontSide 會略過背面。軟體繪圖先把世界座標轉到螢幕，Y 軸向下，正面頂點的有向面積為負。招牌貼圖在有向面積為正時略過整個三角形，連深度也不寫入。在近裁切面把三角形切開後，仍採用相同規則。牆、透明材質、水面和沒有貼圖的幾何維持原有畫法。

- 消防局行人門外印防災教育室，內側指向街道。車庫出勤動線與捲門可照舊使用。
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
