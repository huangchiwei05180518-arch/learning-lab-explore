# 兩手逛島

手機與平板橫向使用左下搖桿，往前推就沿視線走，左右推是側移。右手在畫面空白處滑動轉頭，兩手可以一起動。右下顯示當前能做的事，靠近設備就能操作。要停下，放開搖桿。跳躍只在步行中出現，飛行仍用升降。

## 入口與限制

- 在橫向、寬至少 540 CSS px，且瀏覽器支援觸控（觸控點數大於零或支援粗指標）時，動態載入 `city/handset.min.js`。平板接上觸控板時仍可使用雙指，高度 540 CSS px 只區分短畫面排版。舊方向鍵在模組就緒前或下載失敗時仍然可用。直向、無觸控的桌機鍵鼠和獨立實驗頁維持原操作。
- 兩指依 Pointer Events 的識別碼各自捕捉。搖桿中心有 14% 緩衝區，推到外圈才是正常步速。轉頭保留原相機的靈敏度，移動向量每一小步都以當下朝向計算。放手、取消、開面板、失焦或轉回直式會撤銷持續輸入。
- 跳躍採用短弧線，起速 2.52 m/s、重力加速度 9.81 m/s²，最高約 0.32 m。這些數值用於視點的遊戲效果。行走仍經過原來的樓層、碰撞與載入邊界。不能靠跳躍穿門或改變樓層。
- 操作按鈕和下一步沿用當下設備與導覽的同一個按鈕，右側空白處可轉視角，直接點原有展品的行為不變。沒有新增場館、移動地點或變更學習紀錄。

## 設計依據

[行動版操作範例](https://www.minecraft.net/en-us/article/minecraft-controls)採左下移動、拖曳環視和右側跳躍。島上保留地標視線與右手滑動區，自己畫半透明搖桿及按鈕。[Unity 的螢幕控制器](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/OnScreen.html)說明方向向量、位移範圍與獨立輸入。[MDN 指標事件](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)涵蓋多指追蹤和取消。[Android 的觸控建議](https://developer.android.com/guide/topics/ui/accessibility/apps?hl=en)以 48 dp 為參考，島上橫式主要動作採至少 48 CSS px。實際手感與安全邊距仍要在手機上核對。

## 複驗

```sh
node checks/island/street-assets.mjs --check
node checks/island/career-assets.mjs --check
node checks/island/sky-assets.mjs --check
python checks/island/handset_walk.py --out /tmp/island-thumbs --width 1024 1366 844 390 1280
python checks/island/quantum_touch.py /tmp/island-turn
```

第一條路線從廣場開始，左手推、右手滑、跳躍、放手與取消，進消防局開啟值班故事，回到原門外。平板在門外轉直再轉橫，確認搖桿歸零、方向鍵復原，最後只剩一顆搖桿。手機另經廣場到觀月台播完實片、操作滑桿，轉直再轉橫。短片從九段字幕與播放結束事件驗證，HTTP 206 記下實際讀取範圍並去除重疊。第二條路線從物理實驗樓直達，以一般和放大介面核對實驗後的指引、搖桿與按鈕邊界。兩者均為瀏覽器模擬。
