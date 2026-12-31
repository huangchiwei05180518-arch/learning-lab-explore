# 職業體驗　消防局接報桌

[從交接桌開始](../../knowledge-city.html?place=fire-station&goal=fire-intake)。也可在廣場開地圖選消防局，按「進消防局看接報」。到第一站按 E 或「體驗消防接報」。關閉後仍在原位置，按 F 繼續看裝備、車庫和後續各站。

## 交接與重算

1. 模擬來電報告島上甲展館有人看到煙，人員狀況未知。每個回合處理一張，四個回合共五點。第三回合開始有新消息。提前操作或重複交接會看到原因，回合、點數不變。地點、目擊、舊備忘、新消息會漏掉人員狀況。將舊備忘換成「填為未知」即可完成。
2. 第一段通過才可接工單。每張圖卡選一欄，桌上共四枚車圖和七枚水滴。先選 A、B，新通知會把 C 第一欄的水滴需求從一枚改成兩枚。只有更新後的 C 可選。二、二、一合計三車圖八水滴，缺一滴。按「重試」，改成二、二、二，兩類各剩零和一。
3. 費用、回合、天候通知和地名均為虛構。沒有真實火情判讀、進入判定、風向預測或車輛及用水的換算。遊戲只核對資訊完整與兩種點數的限制。兩枚護照章各記一次。`fire-intake` 與 `fire-orders` 使用現有本機學習紀錄。重新入場可再練習，完成過交接可直接按「工單」。關閉會結束當局，不保存未提交的選擇。
4. 來源卡區分事實與假設。真遇火先保命，在安全處撥 119 並遵照執勤人員指示，不冒險查證。參考消防署[報案要領](https://www.nfa.gov.tw/cht/index.php?code=list&ids=68)、[認識119](https://www.nfa.gov.tw/kid/index.php?code=list&ids=657)、[火場應變分秒必爭](https://www.nfa.gov.tw/cht/index.php?article_id=20255&code=list&flag=detail&ids=1468)與美國消防署[平日規劃](https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/home-fire-escape-plans/)。

## 入口與載入

接報桌共用櫃台的局部座標、站點、導覽與碰撞。`architecture/fixtures.js` 設可操作範圍，`equipment.js` 傳遞設備代號。`expansion.js` 在按下互動後才載入關卡和共用的 `challenge-room`，暫停走路，關閉時移除控制並還原。取消等待後晚到的下載不能重開視窗。瀏覽器仍可快取模組。繪圖只使用行內圖形與 CSS，無貼圖和獨立 WebGL。

搜尋和護照使用 `city/challenge-labels.js`，更新版本時同步檢查搜尋載入、島上 import map 和任務載入。章名和地點不寫入共用教材結構。網址只引導到設備。無法啟動 3D 時從「觀察」選平面備援。停用 JS 時只讀說明和公開依據。

## 重測

從專案根目錄執行。Node 22 以上，esbuild 0.25.12，Python Playwright 及 Chromium。傳入 `--url` 指向線上 knowledge-city.html 可測部署。故障測試只在該瀏覽器攔截一次任務請求。`career_access.py` 分別測停用 JS、阻斷走路模組和取消載入。完整路線另測失去 WebGL 後的備援。三者與正常載入數字分開。

```sh
node checks/island/career-assets.mjs --check
node checks/island/street-assets.mjs --check
node checks/island/desk-model.mjs
node checks/island/routes.mjs
python checks/island/career.py /tmp/intake-390 --width 390
python checks/island/career.py /tmp/intake-320 --width 320 --mode fault
python checks/island/career.py /tmp/intake-1280 --width 1280 --mode short
python checks/island/career_access.py /tmp/intake-access
python checks/island/challenge_search.py /tmp/intake-find --kind fire --width 390 --links
```

### 消防指揮室第三關「風旗補給」

在原位完成接報與車水資源拼圖，可從結算頁或回訪時進入第三關。
`knowledge-city.html?place=fire-station&goal=fire-flag` 定位原桌，不能代做前兩關。
每趟選起點和一或兩滴，風旗指向使落點平移一格，下一趟反向。
在四趟、五滴內依序補滿亮燈標記的桶。失手後可補救，剩餘車次或水滴已不足時可重試。
只有第三關實際過關才加章，途中關閉取消動畫。這是練習位移與資源限制的自創棋盤，
與現實火場、水量、風向判斷或派遣方式無關。

```sh
node checks/island/flag.mjs
python checks/island/flag_walk.py --width 320 390 1280 --out /tmp/flag-walk
python checks/island/challenge_search.py /tmp/flag-search --kind flag --width 390 --links
```

### 選讀的值班故事 01　空著的琴椅

從[消防局接報桌](../../knowledge-city.html?place=fire-station&goal=fire-intake)選「體驗消防接報」→「值班故事　空著的琴椅」。可在填了第一格後試玩，按「回接報桌」接續原本的交接。從故事直接按「回局內」或 Esc 則關掉整張桌，回島上原位置。進桌和玩故事均不會代做原關卡、增發護照章或啟動駕駛。

故事練習分開來電地點、目擊位置和未確認的人員消息。選甲展館東門 → 聽同伴 → 記為還沒確認抵達 → 核對老師只認出一人。回上一步試著把結論擴大到全館。再玩一次改聽點名員，試著分辨同名觀眾。三條路的交班說明各不相同。地名、角色、對話和點名方式是本島虛構情境。安全提醒沿用接報桌的消防署報案要領與 USFA 資料，真實狀況須依當地消防人員指示。

#### 程式與資料

- 作者只編輯 `city/careers/empty-chair.json` 裡的故事。開頭指定起點、變數初值和標籤。角色的每段話放在 `nodes`。每個選項可以用 `set` 改變已宣告的變數，再沿 `to` 到下一個節點。遇到 `routes`，依序比對 `when` 內所有欄位，最後保留無條件去向。帶 `end` 的節點給交班回饋。純文字和穩定代號分開，資料不執行程式。
- 每次選擇保留一份當時的變數，回上一步也撤銷該次更新。重玩從原始狀態開始，進度只在這次開啟期間有效。關閉或離開會取消讀取，晚到的檔案不會重開面板。
- 接報桌建置時只擷取故事題名，重建將同步按鈕。點進故事才讀取執行模組、四幅原創向量插圖和獨立 JSON。更換故事檔後一併更新載入版號、重建並跑檢查。平面備援沿用同一張接報桌。
- 參考 [ink 的節點、選擇、分支合流與變數](https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md) 及 [inkjs 的故事狀態](https://github.com/y-lohse/inkjs#readme)。[inkjs 採 MIT](https://github.com/y-lohse/inkjs/blob/master/LICENSE.md)。本島只借用互動機制，使用自寫的 JSON 格式和程式，沒有引入第三方引擎、範例故事或程式碼。

```sh
node checks/island/career-assets.mjs --check
node checks/island/call-story.mjs
python checks/island/call_story.py --out /tmp/story --width 390 320 1280
python checks/island/call_recovery.py --out /tmp/story-interruption --width 390
python checks/island/learner_intake.py --out /tmp/desk --width 320
```

`call_story.py` 接受線上入口 `--url` 和頁尾程式提交 `--source`。以實際輸入抽驗三種結局，檢查按需載入、回接報桌、原關卡與回廣場。其餘分支以小型節點測試查核。故障注入只在本機做。
