# 警察局的路口棋盤

從[警察局](../../knowledge-city.html?place=police-station)取號開始，經失物登記到路口模型。第 5 站的行人燈仍可切換。第 6 站在同桌靠近三色棋子的地方，選「體驗路口棋盤」。[搜尋直達](../../knowledge-city.html?place=police-station&goal=civic-crossing)也可到桌前，抵達不蓋章。離開棋盤回到同一位置與角度，下一站是社區服務室。

五個回合練習兩件事，一次只用一個共用格，棋子只能從等待列移到已離開區。先看當回合新增的棋子，再選一列或全等。第 2、3 回合的事故卡封住 B 格，仍會新增棋子。第 4 回合開放。棋盤資料不對應真實道路、秒數、流量或現場安全。真實道路依標誌、標線、號誌與現場交通人員指示，駕車應停讓穿越中的行人。

## 維護

- 位置、碰撞與桌邊兩站使用 civic-plan.js 的 crossingTable。警方服務空間維持原 15 站，增加 1 站。桌邊鏡頭、控制區和棋子在 civic.js。建築跟著地塊旋轉，互動視線以相同局部座標判斷。
- city/challenge-labels.js 同時供島上、資料庫搜尋和護照使用。完成才更新既有瀏覽器紀錄，換解法不重複蓋章。不增加原推薦清單的分母。
- city/careers/traffic-model.js 管理棋子、每回合預覽和單次提交。動畫結束或略過才提交。關閉丟棄未完成局。該區與消防局共用任務視窗，選互動才載入任務模組與樣式。離開時取消動畫，並移除視窗。
- JavaScript 關閉時可讀靜態例子。3D 故障時可在「觀察」選平面備援。失敗下載可重試或取消。

## 驗收

安裝專案既有 Playwright 測試環境與 esbuild 0.25.12 後，從專案根目錄執行。要測正式站，在 Python 測試加入 --url 和 knowledge-city.html 完整網址。寬度是瀏覽器模擬，實機另記。

```sh
node checks/island/career-assets.mjs --check
node checks/island/street-assets.mjs --check
node checks/island/traffic-model.mjs
node checks/island/routes.mjs
python checks/island/career.py /tmp/civic-phone --role traffic --width 390 --mode full
python checks/island/career.py /tmp/civic-small --role traffic --width 320 --mode fault
python checks/island/career.py /tmp/civic-keyboard --role traffic --width 1280 --mode short
python checks/island/career_access.py /tmp/civic-fallback --role traffic
python checks/island/challenge_search.py /tmp/civic-search --kind civic --width 390 --links
```

完整路線檢查拒絕閉格不進位、失敗後重試、兩種解法、第 4 回合已清空仍未過關、護照重整、WebGL 中斷、派勤桌與服務車。模型測試選用固定例子與邊界，不做全組合掃描。

## 第二關「事故分流」

[回到警察局路口模型](../../knowledge-city.html?place=police-station&goal=civic-diversion)。先完成五回合的路口棋盤，再在結算頁進第二關。已過第一關的人可以從桌面直接進入。原本的「紀錄」、「課堂」與「依據」仍在第一關。

四批車棋數量依序為 2、1、2、2。A、B 支線各有 3 格及 4 格，整批一起移動。第三批到達時，3 格的支線暫封一次。勝利後可以對調兩邊再試。等待與已放入的數量合計永遠是七。可能因為暫封而沒有地方放，也可能兩邊各餘一格卻不能放一對。重試使用同一個盤面，不重複給章。玩家可以在未得分時查看依據、關閉或取消。

容量、車棋及事故卡只用於遊戲。道路安全相關的連結在第一關。這個拼圖不能用來推斷任何實際管制措施。

```sh
node checks/island/diversion.mjs
python checks/island/diversion_walk.py --width 320 390 1280 --out /tmp/diversion
python checks/island/challenge_search.py /tmp/diversion-search --kind diversion --width 390 --links
```

## 第三關「巡邏路線」

[從搜尋回到路口模型](../../knowledge-city.html?place=police-station&goal=civic-patrol)。前兩關走完才開放。由警察局出發，點地圖上的白框移動，經過圖書館、學校、市場與公園，再回警察局。以七步為限，重訪同一地點仍要花步數。若已無可走的路就結算，按重試時保留同一張圖。過關後可換一張有封路的圖。

這是島上的圖論拼圖，地點、路段花費和封路都屬遊戲設定。關鍵是把每段的步數加起來，並替回程留下足夠步數。模型和視圖共用 patrol-model.js 的節點與路段。印章 civic-patrol 與前兩關分開，重玩不多發。棋盤上的位置不影響島上的實際道路。

- 普通盤的一條解是警察局 → 圖書館 → 學校 → 公園 → 市場 → 警察局，一共 1 + 2 + 1 + 1 + 2 步。
- 普通盤反例是市場 → 學校 → 圖書館 → 公園。用了 2 + 2 + 2 + 1 步，還沒回局。
- 改道盤經圖書館 → 公園 → 市場 → 學校，剩一步卻沒有可用的出口。重試時應保留封路。

```sh
node checks/island/patrol.mjs
python checks/island/patrol_walk.py --width 320 390 1280 --out /tmp/island-patrol
python checks/island/challenge_search.py /tmp/patrol-search --kind patrol --width 390 --links
```
