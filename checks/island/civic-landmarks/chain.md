# 第 6 批 · 五棟連走與主線交接

[PR #63](https://github.com/huangchiwei05180518-arch/learning-lab-explore/pull/63) · [五棟參照和選型](README.md) · [整合前 55 站、舊版實測及試接](chain-history.md) · [消防版完整收據](proof/chain-joined.json) · [無字截圖與盲測](proof/chain-cameras.json) · [第二線衝突對照](proof/chain-compatibility.json)

**三寬連走**　[a8f2809](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/a8f2809e59b4f1849b9a1363df96175da40273df) 各寬對照原 55 站，另走花園和身體展廊 9 站。27 筆操作後狀態及八段跨區都核對完成。場景峰值 24,305,216 B，安裝上界 24,796,834 B，距 24 MiB 尚餘 368,990 B。390、320 均為瀏覽器觸控模擬，未驗手機實機。

## 分批正式站核對

**已上站**　醫院、學校、圖書館。主線 [4ad9ddc](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/4ad9ddc431e6d110c7c4e2bbef4874318b5c5434) 的正式頁尾為 [129cf9a](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/129cf9a6c24a16601d9027a096ae9b4571e81b4e)。入口與資源共 35 份逐檔核對相同，其中 13 份第三線專屬模組與本分支逐位元相同。

**待整合**　機場、港口。[bd4bb46](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/bd4bb46b1e186d4e8bc75ecd6b3bb0c32306f502) 保留主線已接入的程式與測試。相對 4ad9ddc，只需接入 6 份專屬模組和 3 份共用檔。`city/architecture/blocks.js` 掛載，`blocks.min.js` 重建，`knowledge-city.html` 只換 blocks 的版本。遊戲程式目錄與 f3d2f54 完全一致。

**兩線同時接入**　Git 試接 #62 [53b4ffa](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/53b4ffa23d8c015eee528409a62905581c49d244) 到 4ad9ddc、bd4bb46，兩組清單均為 16 份。`blocks.js` 可自動合併。`sites.js` 保留 −30.69 的左翼尖邊界、8.104 穹頂及展廊的 `reclaimWall` 和 `terminalPlan.wingRoof`。候船棚換新窗時要把救生圈移到窗台。第二線 156b783 依實際幾何和索引寬度量測商場，在三個副本均通過。

正式站 7761002 完成三寬正門延遲與退回測試，320 另做失敗後重試。各寬抽查 78 張，取樣無全黑，進出只載入室內一次，全程維持同一頁面。門檻短測場景峰值 18,379,704 B。

[公開資源、剩餘檔案與衝突清單](proof/chain-library-stage.json)

**圖書館與觀月台試接**　以上述主線 4ad9ddc、第三線 bd4bb46 與第二線 53b4ffa 的 Git 樹另建隔離副本。確認 `libraryCrossing` 和 `deckProfile` 各掛載一次。新版候船棚先重現舊救生圈遮窗，再移到窗台。重建、產物核對和 18 項檢查通過，含觀月台、圖書館、機場、港口、商場與展廊。機場 18 站與港口 12 站及入口保留，飛行展廊另接 4 站。此為 Node 試接，不計入瀏覽器或正式站預算。[逐項結果與衝突選擇](proof/chain-observatory.json)

**主線整合**　請用本分支最新狀態。只有同時接入第二線新客船，才需按[候船棚試接](ferry-integration.md)調整窗前救生圈。兩條工程線各版本的試接、交接圖與原始數字分列如下。

消防版複驗以 main [6da95b7](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/6da95b7bcd20895c09474e7850c7564c79502394) 為基準，後續已依序同步體育館、機場穹頂和翼尖淨空。請整合 `codex/line3-civic-landmarks-20261226` 最新提交。[e6c81bd](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/e6c81bd77e087c9e2cff453616442471cac66287) 已解開三份醫院檔案的衝突，[ad3a8a9](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/ad3a8a9024a7cbb35d11b78aa400559aa978e987) 保留主線新增的消防訓練橋、上層展廊恢復與續走。這兩筆只進第三線。沒有寫入 main、#62 或部署。主線毋須再套先前交付的 patch。

正式站先前顯示 `d06c22f`，對應 `8a8597f`。在 2026-12-27 00:03 UTC 重查，[正式入口](https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html) 顯示 [d23d4aa](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/d23d4aa5a39cb21e1b5d0ddc932f42800578826c)。入口及 17 份載入資源與 `6da95b7` 逐位元相同。此處記錄早期正式站的唯讀資源比對。下方五棟連走使用封存提交，各正式站單棟走訪另列。

## 主線接入醫院與門口實走 · [af904ea](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/af904ea20265dc09f806ffeb9f6514c56939e9f2)

**主線已接入醫院**　[7761002](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/7761002249aac2d2f1ff75c6a511d3ae2e17967f) 已上正式站。入口與 29 份資源均與主線 ec501f2 相同，含 8 份醫院專屬模組。主線的正門、後門、13 站、花園展廊、3 份驗收程式改動都已保留。

**當時剩餘四棟**　這一輪只採相對 ec501f2 的差異。遊戲部分為 11 份專屬模組與 3 個共用觸點。`city/architecture/blocks.js` 掛學校、圖書館、機場、港口並保留圖書館轉角步長，`blocks.min.js` 由建置工具產生，`knowledge-city.html` 只更新 blocks 一個版本。程式目錄與 7e3e10f 完全相同。勿覆寫主線醫院的五個其他映射或頁尾。

#62 再前進至 `6000e57`。試接 ec501f2 和 af904ea 各有相同 16 個衝突，`blocks.js` 已能自動合併。`sites.js` 保留 −30.69 的左翼尖邊界、8.104 穹頂及展廊的 `reclaimWall` 與 `terminalPlan.wingRoof`。同時採用新版客船時仍須把救生圈移到窗台。商場 `mall-corners.mjs` 在 d2c6caa 加上第二線商場、以及兩線試接都量到節省 530,790 B，低於要求的 655,360 B。第二線 156b783 改按各層實際索引寬度及頂點數驗證，在第二線、主線加商場和兩線副本都已通過。試接衝突仍是同一組 16 檔。第二線再到 76b11de 也只驗了衝突清單，結果相同。

正式站 7761002 完成三寬正門延遲與退回測試，320 另做失敗後重試。各寬抽查 78 張，取樣無全黑，進出只載入室內一次，全程維持同一頁面。門檻短測場景峰值 18,379,704 B。

|寬度|退回／進門／出門抽樣|最低抽圖均亮度／255|最大步距|門檻事件峰值 B|餘量 B|
|---|---|---|---|---|---|
|1280|21 ／ 34 ／ 23|128.158|0.4992|18,379,704|6,786,120|
|390|22 ／ 34 ／ 22|134.675|0.4992|18,379,704|6,786,120|
|320|22 ／ 34 ／ 22|136.304|0.4992|18,379,704|6,786,120|

正門短測在當時的正式站執行，走到外側步道即停。只在測試分頁刻意延遲請求，320 另中止一次室內請求，再按重試。三寬均由同一頁面完成，抽樣未見全黑。未驗手機實機。完整導覽的原入口回位、55 站、追加 9 站與跨區另看各版連走。可用這一版的 [門檻測試](hospital-door.py) 以 --url 及 --source 指定版本，正式站換版後需相應更新預期的頁尾提交。

[公開資源、單頁進出與保留檔案](proof/chain-public-hospital.json) · [第二線 6000e57 及 156b783 分層複驗](proof/chain-two-lines.json)

### 客機翼尖更新後的航廈實走

本次使用第三線 [f3d2f54](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/f3d2f5419cd9dd9897fa51b10629751da260f3ee)，同步主線 [d2c6caa](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/d2c6caa4a3ced3c09cc03e59591b1e91b174d0a6)。實測入口沿用主線的版本連結。從廣場冷啟動，以地圖到機場入口，走完原 18 站，操作 8 組控制，回廣場後再訪並返回。此處只測機場，五棟連走與跨區實測另按提交記錄。

使用 Chromium 156.0.8078.79，WebGL 經 SwiftShader 繪製。1280 × 900 使用鍵鼠。390 × 844 和 320 × 568 使用 DPR 2 觸控模擬，未驗手機實機。收據中的 software 為是否強制關閉 WebGL，physical 為是否使用實體手機。

|寬度|首載 B|抵達 B|進館 B|操作 B|回程 B|再訪往返 B|場景峰值 B|安裝上界 B|餘量 B|
|---|---|---|---|---|---|---|---|---|---|
|1280|810,352|19,110|11,520|0|0|0|24,656,840|24,656,840|508,984|
|390|810,352|19,110|11,520|0|0|0|24,656,840|24,656,840|508,984|
|320|810,352|19,110|11,520|0|0|0|24,656,840|24,656,840|508,984|

|寬度|原站|原操作|軌跡樣點|畫面抽樣|最低抽圖均亮度／255|最大步距|最大轉角 rad|
|---|---|---|---|---|---|---|---|
|1280|18|8|518|166|76.461|0.4352|0.3436|
|390|18|8|560|173|99.016|0.4352|0.3436|
|320|18|8|551|171|98.24|0.4352|0.3436|

下載為 gzip 本文。24 MiB 是 25,165,824 B。按 base、near、far、local、build 五項加總，另驗安裝前加新增資產上界。若刻意重算一份仍在的遠區背景，上界為 24,725,176 B，仍在限制內。

依第 0 批逐站對照位置、操作後狀態及下一步。畫面查核採抽樣，未見全黑樣本。各寬的操作後快照、移動影格與幾何檢查另存。

[三寬新客機專項收據](proof/chain-jet-walk.json)

## 停機坪展示與機翼淨空 · [f3d2f54](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/f3d2f5419cd9dd9897fa51b10629751da260f3ee)

同步主線 [d2c6caa](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/d2c6caa4a3ced3c09cc03e59591b1e91b174d0a6)，保留新版客機、客艙剖面、斜向預載判斷及起飛時覆蓋完整翼尖的飛行邊界。站點原始碼自動合併，重建 `sites.min.js`，以主線入口為準，保留 `aircraft.js` 新映射和頁尾，六個第三線版本中僅再次更新 `sites.js`。第三線 19 份模型與路徑模組逐一核對不變。

在 2026-12-27 01:30 UTC，正式站頁尾為 `e0dd5af`。入口及另 25 份實際資源均與主線 `d2c6caa` 相同。客艙剖面 372 條射線、362 個走位，展示機和客艙合計 434 條射線。穹頂、機場內外視線、門與醫院亦通過。上述為專項檢查，以下完整連走數據分版本列出。[變更檔、雜湊、正式站及預演收據](proof/chain-aircraft.json)

當時的機翼版本再以第二線 `03d224f` 預演，套至 `d2c6caa` 有 16 處衝突，套至 `f3d2f54` 有 17 處。兩邊皆較前一版多出 `checks/island/air-craft.mjs`，請保留主線翼尖淨空檢查。新增一處仍在 `blocks.js` 的匯入列。以下新客船的隔離模型驗收以 `f3c49ee` 和 `a8f2809` 為基準。

## 主線機場穹頂和前庭 · [a8f2809](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/a8f2809e59b4f1849b9a1363df96175da40273df)

[主線 f3c49ee](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/f3c49eec321d6be739d4b65e98b853a52838c12f) 進入本分支時，兩份自動產生的壓縮檔與網頁入口衝突。保留主線穹頂高度 8.104、連續雨水和機場專用的進門投影判斷。從合併完整的 `blocks.js`、`sites.js` 重建壓縮檔，沿用主線 HTML 和頁尾。六個第三線模組映射中只再更新這兩項。其餘 27 份執行期或既有測試，包含五棟 19 份模組，與 `5c5ba30` 逐位元相同。

在 2026-12-27 01:13 UTC 讀取[正式站](https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html)，頁尾 `d487492` 對應主線 `f3c49ee`。用網頁實際映射核對入口和 24 份資源，25 份均相同。這是主線比對，第三線未部署。[合併檔案、版本和測試紀錄](proof/chain-forecourt.json) 含檔案摘要。

穹頂邊緣 128 次、通道 172 個位置，航廈遠近景視線各 995 條、室內 1,323 條，醫院 22 站、6,865 個走位與 14,355 條射線均通過。合計 34 項檢查中 32 項通過，`door-sweep` 和 `terminal` 在 `f3c49ee` 及 `a8f2809` 都失敗，分別為影城樓梯與列車站雨棚，與下方歷次試驗相同。

### 機場穹頂版三寬複驗

以下數字來自 `a8f2809`。各寬用一頁連走五棟，核對原 55 站、身體展廊與花園 9 站、27 筆操作後狀態及 8 段跨區。390 和 320 是觸控模擬，手機實機未驗。各寬核對移動畫面和眼位，抽樣未見黑畫面、穿牆、卡住或跨頁跳切。[三寬數字與逐站核對](proof/chain-dome.json)

|寬度|站點|路程樣點|抽圖|最低均亮度／255|最大步距|最大轉角 rad|跨區總長|回院誤差|
|---|---|---|---|---|---|---|---|---|
|1280 × 900|64|4,253|1,188|76.626|0.5008|0.4677|564.382|0.01826|
|390 × 844|64|4,425|1,210|97.539|0.5008|0.4677|567.481|0.049|
|320 × 568|64|4,597|1,257|98.933|0.5008|0.4677|571.302|0.08388|

|跨區長度 ／ 距地圖落點|1280|390|320|
|---|---|---|---|
|醫院 → 學校|24.907 ／ 0.22424|24.905 ／ 0.02257|24.406 ／ 0.09360|
|學校 → 圖書館|19.734 ／ 0.00000|19.670 ／ 0.00000|19.677 ／ 0.00000|
|圖書館 → 機場|81.919 ／ 0.15857|81.698 ／ 0.15371|83.497 ／ 0.08572|
|機場 → 港口|155.995 ／ 0.13101|157.071 ／ 0.14454|157.801 ／ 0.06723|
|港口 → 機場|155.432 ／ 0.14304|157.067 ／ 0.20816|159.103 ／ 0.21309|
|機場 → 圖書館|81.891 ／ 0.11711|82.112 ／ 0.05669|82.002 ／ 0.00879|
|圖書館 → 學校|20.061 ／ 0.07304|20.035 ／ 0.07414|20.061 ／ 0.24684|
|學校 → 醫院|24.443 ／ 0.01826|24.923 ／ 0.04900|24.755 ／ 0.08388|

下載表為 gzip 本文，單位 B。每棟依序列沿途抵達 ／ 進入後追加，另開教材獨立列出。預算 24 MiB 即 25,165,824 B，依場景總量與安裝上界較高者計算餘量。

|寬|冷首載|醫院|學校|圖書館|機場|港口|教材|四段回程|回廣場|
|---|---|---|---|---|---|---|---|---|---|
|1,280|809,922|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|53,054 ／ 9,545|73,714 ／ 0|2,020,840|0|0|
|390|809,922|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|53,054 ／ 9,545|73,714 ／ 0|2,020,840|0|0|
|320|809,922|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|53,054 ／ 9,545|73,714 ／ 0|2,020,840|7,351|0|

|寬|廣場起始 B|回廣場 B|峰值時近景|場景峰值 B|安裝上界 B|餘量 B|
|---|---|---|---|---|---|---|
|1,280|9,390,084|9,656,620|air|24,305,216|24,796,834|368,990|
|390|9,390,084|9,656,620|air|24,305,216|24,796,834|368,990|
|320|9,390,084|9,656,620|air|24,305,216|24,796,834|368,990|

港口走回機場的額外下載也計入表格。320 寬 7,351 B（market.js 3,569、market-hall.js 3,782）。這些來自沿路的資源載入，回廣場另列。

### #62 新客船和候船棚 · 限同時整合時

第二線 [03d224f](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/03d224fe890381fdd94ecb1c2275fcf5954453aa) 整條分支試接 `f3c49ee` 和 `a8f2809` 各有 15、16 處衝突。新增一處在 `blocks.js`，保留 `airportStreet` 同時引入 `ferryProfile`，保留遠景 `portStreet` 及 `harbourFront`。

新客船版沿用第二線自己的雙層測試。兩線接到一起時，在隔離副本把救生圈移到實體窗台就能保持新窗視線，折頂與拱頂最小抽樣間距 0.095793 公尺，原橫樑及檢查均不必改。10 項驗證通過。雙線試接只跑 Node，沒有更動遊戲分支。單獨接入 #63 不需修改港口。

[新客船只調整一個專屬模組](ferry-integration.md) · [失敗對照與重驗](proof/chain-ferry.json) · [較早的拱頂版預演，限 69249da](port-integration.md)

## 與主線同步到體育館版

在 [5c5ba30](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/5c5ba30bef46bcddfe25b31690f36f380c848216) 已同步 main [173f050](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/173f05089098c1c99a4d13bba22b35533f5eb6cf)。正式站頁尾為 `eeb21dc`，入口及 17 份檔案與此版主線相符。此同步保留體育館波浪屋頂、兩側看台與多個投影重疊時取最高點的飛行計算。壓縮檔重建後才更新步行模組版本。更新只寫入第三線，未合併 PR 或部署。

相對上一個第三線驗證版本 `ad3a8a9`，主線更新了 10 個檔案，當中只有 `city/walk.js`、`city/walk.min.js`、`knowledge-city.html` 也在第三線的修改清單內。其餘 29 份第三線程式和核心測試逐位元相同。體育館另跑 2,390 個觀眾席位置與 240 條視線，醫院 22 站、14,355 條射線與 6,865 個走位都通過。[分支差異、重建後檔案與核對數字](proof/chain-compatibility.json)

### 體育館版三寬複驗

在 `5c5ba30` 匯出副本，三寬各用一頁走完原 55 站和展廊步道 9 站。原 27 筆操作後狀態、八段跨區和出入口核對完成。沒有用版號推算或沿用前版載入數字。[體育館版原始數字和位置核對](proof/chain-arena.json) 留下各寬行程、實際長度、到門誤差、下載和記憶體峰值。390 和 320 為 DPR 2 觸控模擬，未驗實機。

|寬度|站點|路程樣點|影格抽樣|最低均亮度／255|最大步距|最大轉角 rad|跨區總長|回院誤差|
|---|---|---|---|---|---|---|---|---|
|1280 × 900|64|4,033|1,217|76.618|0.5008|0.4677|565.391|0.01749|
|390 × 844|64|4,612|1,219|96.013|0.5008|0.4677|569.825|0.00718|
|320 × 568|64|4,616|1,223|97.679|0.5008|0.4677|569.998|0.047|

|跨區長度 ／ 距地圖落點|1280|390|320|
|---|---|---|---|
|醫院 → 學校|24.581 ／ 0.03925|25.399 ／ 0.04627|24.276 ／ 0.25580|
|學校 → 圖書館|19.736 ／ 0.00000|19.616 ／ 0.00000|19.696 ／ 0.00000|
|圖書館 → 機場|81.490 ／ 0.27148|81.642 ／ 0.00861|82.370 ／ 0.15509|
|機場 → 港口|156.239 ／ 0.17904|158.780 ／ 0.03103|159.573 ／ 0.03587|
|港口 → 機場|156.266 ／ 0.16090|157.725 ／ 0.00978|157.670 ／ 0.27218|
|機場 → 圖書館|82.202 ／ 0.05785|81.443 ／ 0.10172|81.452 ／ 0.00013|
|圖書館 → 學校|20.060 ／ 0.05607|19.580 ／ 0.02979|20.535 ／ 0.03493|
|學校 → 醫院|24.815 ／ 0.01749|25.639 ／ 0.00718|24.424 ／ 0.04700|

下表為本機 gzip 回應本文，單位 B。各館依序列出沿途至抵達 ／ 入內後追加，教材為五棟另開內容的合計。

|寬|冷首載|醫院|學校|圖書館|機場|港口|教材|四段回程合計|回廣場|
|---|---|---|---|---|---|---|---|---|---|
|1,280|809,572|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|52,959 ／ 9,230|73,714 ／ 0|2,020,840|0|0|
|390|809,572|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|52,959 ／ 9,230|73,714 ／ 0|2,020,840|0|0|
|320|809,572|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|52,959 ／ 9,230|73,714 ／ 0|2,020,840|0|0|

|寬|廣場起始 B|回廣場 B|峰值時近景|場景峰值 B|安裝上界 B|24 MiB 餘量 B|
|---|---|---|---|---|---|---|
|1,280|9,390,084|9,656,620|air|23,492,108|24,757,822|408,002|
|390|9,390,084|9,656,620|air|23,492,108|24,757,822|408,002|
|320|9,390,084|9,656,620|air|23,492,108|24,757,822|408,002|

畫面與眼位抽樣未發現黑畫面、穿牆或卡住。護照、出入與跨區規則沿用下方逐站表。體育館版共用及專屬檢查通過 31／33，未過的影城樓梯與列車站雨棚也在未套第三線的 `173f050` 重現。擴建矩陣和無字對照使用 `ad3a8a9`，19 份第三線模組逐一核對相同。

## 消防導覽版三寬實走 · ad3a8a9

**每個寬度均走完 64 站、27 筆操作後狀態和 8 段跨區。** 原 55 站與開線基準 `d42bac4` 的攝影機位置及朝向無差異。場景最高 23,474,036 B，安裝前加待裝項目最高 24,739,534 B，較緊的餘量 426,290 B。**390、320 為 Chromium 觸控模擬，未驗手機實機。** 主線影城樓梯與列車站雨棚各有一項既存失敗，見文末。

## 批次、辨識與檔案

表中提交連到該批差異和變更檔案。盲測分母是分批驗收的獨立模型讀圖次數，沒有提供候選類別。原圖和每次回覆依據見各批紀錄。基準為 [2e231b0](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/2e231b0f43fe6413bd55c84155b16bf639836ba0) 和 [2cb0fa3](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/2cb0fa32f7dc0dd62802a8e1cc10fa43b7c85d2d)。

|建築與紀錄|提交|實走|盲測首選正確|辨識依據與加嚴條件|
|---|---|---|---|---|
|[醫院](clinic.md)|[456096e](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/456096e8c39e03dd9d2c25ef68ad9220c631315b)|原 13 站、6 項，另接 9 站|4／4|雨棚、救護車和輪式推床。去掉十字仍認出醫院急診入口|
|[學校](school.md)|[a352888](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/a352888a2a0a7106c50760450fb15de6529b2f2c)|6 站、3 項|3／3|校鐘、教室桌椅與跳房子|
|[圖書館](library.md)|[390bdec](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/390bdec0a901b26fe35a50beb635ee1dc0ee7f95)|6 站、5 項|6／6|書廊、目錄櫃與借還書閘門。另測遮掉書形簷口|
|[機場](air.md)|[1eb3b0c](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/1eb3b0ccfb7ed1740d09a58c6598a57eda1bb359)|18 站、8 項|7／7|大跨屋頂、塔台、地勤和機坪。另測遮掉展示機|
|[港口](port.md)|[ce45668](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/ce45668e02627730df0ea0f1eb67f81526be1fcd)|12 站、4 項|7／7|客運棧橋、分道、救生圈與繫船墩。另測遮掉客船|

另在 `8a8597f` 加第三線後，五張 320 寬入口照由五個相互獨立的模型各看一張。排除一筆可能從識別名看出碼頭的回覆，改用中性代碼複驗。這輪首選為醫院急診入口、小學、圖書館、航廈、渡輪碼頭（依序 5、4、5、5、5 分，滿分 5）。其中一筆將醫院門的外觀描述為「玻璃雙門」，遊戲實際為不透明門板，正反面遮擋另驗。

本次重拍 `ad3a8a9` 的五張 320 入口照與上述送測圖逐位元相同，故沿用這五筆，不重複計數。三寬各有五組 `6da95b7` 改前與 `ad3a8a9` 改後，兩側均從原始地圖落點拍攝，核對位姿，關建築標籤、藏 HUD、招牌和畫布文字。圖書館另遮閱讀角板面，碼頭移除招牌基座。

|同鏡位無字圖|1280|390|320|
|---|---|---|---|
|醫院|[改前](proof/chain-e6-clinic-1280-before.png) ／ [改後](proof/clinic-after.png)|[改前](proof/chain-e6-clinic-390-before.png) ／ [改後](proof/clinic-390.png)|[改前](proof/chain-e6-clinic-320-before.png) ／ [改後](proof/clinic-320.png)|
|學校|[改前](proof/chain-e6-school-1280-before.png) ／ [改後](proof/chain-e6-school-1280-final.png)|[改前](proof/chain-e6-school-390-before.png) ／ [改後](proof/chain-e6-school-390-final.png)|[改前](proof/chain-e6-school-320-before.png) ／ [改後](proof/chain-e6-school-320-final.png)|
|圖書館|[改前](proof/chain-e6-library-1280-before.png) ／ [改後](proof/chain-e6-library-1280-final.png)|[改前](proof/chain-e6-library-390-before.png) ／ [改後](proof/chain-e6-library-390-final.png)|[改前](proof/chain-e6-library-320-before.png) ／ [改後](proof/library-together.png)|
|機場|[改前](proof/chain-e6-air-1280-before.png) ／ [改後](proof/chain-e6-air-1280-final.png)|[改前](proof/chain-e6-air-390-before.png) ／ [改後](proof/chain-e6-air-390-final.png)|[改前](proof/chain-e6-air-320-before.png) ／ [改後](proof/chain-e6-air-320-final.png)|
|港口|[改前](proof/port-bare-before-1280.png) ／ [改後](proof/port-bare-after-1280.png)|[改前](proof/chain-before-port-390.png) ／ [改後](proof/port-bare-after-390.png)|[改前](proof/chain-before-port-320.png) ／ [改後](proof/port-bare-after-320.png)|

## 醫院正門、展廊和擴建

原 1–11 站依序經正門、報到、候診、輪椅、病床、監視器、觀片、洗手與人體模型。第 12–20 站經獨立後門及花園往返身體展廊，回原大廳後走原 12、13 站，現編為 21、22。前後門都保留遮擋，朝花園及返院兩面方向牌分開。室內按需載入並在離開後釋放，外部看不到站點。

第 20 站朝向後門時距門檻約 1.025，進入預載距離 3.947。此刻位置仍為花園，未越過門檻。第 21 站回到衛教大廳，22 站回到原入口。同頁繼續向學校時，起步可能短暫觸發正門預載。每輪載入、准入、可用和釋放依序檢核。對照這一版主線的 22 站，第 12、20 站的 Z 座標換算誤差均小於 10⁻¹⁴，其餘相同。

|後門外|身體展廊|花園回程|原大廳|院前出口|
|---|---|---|---|---|
|![12 站](proof/chain-joined-clinic-12.png)|![17 站](proof/chain-joined-clinic-17.png)|![20 站](proof/chain-joined-clinic-20.png)|![21 站](proof/chain-joined-clinic-21.png)|![22 站](proof/chain-joined-clinic-22.png)|

### 一筆資料改變一個單元

在 [hospital-areas.js](../../../city/architecture/civic-landmarks/hospital-areas.js) 的既有西翼前、後兩個位置，各啟用一列 `ward` 或 `theatre`。同一份規劃資料驅動室內範圍、開口、可走區、碰撞、設備、站點、外牆量體、窗帶及屋頂。預設兩處空白。截圖在獨立副本只改這張表，以相同模型檢視相機拍攝。移除兩列後，外觀、前翼和後翼三機位與未擴建版本逐位元相同。

|機位|未加單元|加病房|加手術室|
|---|---|---|---|
|外觀|![zero west](proof/chain-ward-zero-west.png)|![ward west](proof/chain-ward-ward-west.png)|![theatre west](proof/chain-ward-theatre-west.png)|
|同角度門洞|![zero front](proof/chain-ward-zero-front.png) ![zero rear](proof/chain-ward-zero-rear.png)|![ward front](proof/chain-ward-ward-front.png)|![theatre rear](proof/chain-ward-theatre-rear.png)|

[兩個單元同時啟用](proof/chain-ward-both-west.png) · [原第 1 批三寬擴建實走、進入病房和手術室的截圖](clinic.md) · [原始數字](proof/clinic-growth.json)

九種前後翼組合搭配空白、標準、加長展廊，檢查 27 組、548,628 個行走位置、260,892 條射線。每組含 12,003 個西側鋪面接縫樣點。兩個單元都啟用時三種清單依序共 15、24、39 站。第 1 批擴建及全部教材三寬峰值為 20,064,716 B，該數字屬加入展廊以前的 15 站版。底下的整合實走用目前標準 22 站院區。

## 一頁連走、操作和回程

廣場只點一次醫院。醫院 → 學校 → 圖書館 → 機場 → 港口 → 機場 → 圖書館 → 學校 → 醫院 → 回廣場。第一次校園到圖書館按原步行鍵，其餘七段跨區以鍵鼠或觸控轉向、步行。從圖書館到機場沿同條人行道走到 Z 52 再轉。每一段都核對前段終點等於下段起點。

26 個有操作的站點中，圖書館試借後再讀 C03，故核對 27 筆操作後狀態。對照原始位姿、操作文字、控制項與獲得的紀錄，僅排除分載狀態、後接展廊的提示、編號及出院不透明提示的預期差異。地圖到訪與護照沿用原規則。五棟直接對應的任務章是港口「海岸換檔」，[第 5 批三寬另驗](port.md)失敗 0 章、重試成功 1 章與護照顯示。

|視窗|全程樣點|JPEG 抽樣|最低均亮度／255|最大步距|最大轉角 rad|平順警示|跨區總長|回院誤差|
|---|---|---|---|---|---|---|---|---|
|1280 × 900|4,048|1,215|77.747|0.5008|0.4677|0|564.743|0.17523|
|390 × 844|4,463|1,197|98.695|0.5008|0.4677|0|566.142|0.03257|
|320 × 568|4,620|1,215|97.766|0.5008|0.4677|0|567.976|0.18047|

|實走長度 ／ 距地圖落點|1280|390|320|
|---|---|---|---|
|醫院 → 學校|24.102 ／ 0.25412|24.446 ／ 0.12490|25.311 ／ 0.25570|
|學校 → 圖書館|19.753 ／ 0.00000|19.719 ／ 0.00000|19.611 ／ 0.00000|
|圖書館 → 機場|81.748 ／ 0.07604|81.845 ／ 0.09655|82.938 ／ 0.03145|
|機場 → 港口|156.709 ／ 0.08633|156.703 ／ 0.19784|156.312 ／ 0.21386|
|港口 → 機場|156.957 ／ 0.27327|157.269 ／ 0.16251|156.222 ／ 0.07456|
|機場 → 圖書館|81.203 ／ 0.18380|81.692 ／ 0.07664|82.711 ／ 0.01506|
|圖書館 → 學校|19.561 ／ 0.24999|20.038 ／ 0.07452|19.579 ／ 0.16937|
|學校 → 醫院|24.710 ／ 0.17523|24.430 ／ 0.03257|25.290 ／ 0.18047|

|寬|街道區間|後門內扇／外扇檢查|醫院|學校|圖書館|機場|港口|
|---|---|---|---|---|---|---|---|
|1,280|23,595|38 ／ 33|4,111|1,301|1,615|4,470|2,843|
|390|23,971|37 ／ 33|4,138|1,296|1,624|4,477|2,853|
|320|24,160|37 ／ 34|4,137|1,299|1,619|4,491|2,839|

末表的五棟數字為眼位對新增實體的取樣次數，街道分段另核對可走面。未見黑畫面、穿牆、卡死或跨頁跳切。畫面是間隔抽樣，無法排除未取樣幀。亮度門檻 4／255，單幀步距超過 0.56 或轉角達 0.53 弧度列警示。手動抵達距原入口須小於 0.30，朝向差小於 0.022 弧度。原導覽站位逐一核對未四捨五入值。

## 消防導覽版下載與常駐預算

全部單位為 B。以專案本機伺服器 gzip 等級 6 與瀏覽器 Resource Timing 計實際新增回應本文。每棟為抵達前沿途下載 ／ 入內後追加。讀取教材獨立列出，回程四段及回廣場另列。每區兩段合計的傳輸上限 98,304 B，解碼上限 327,680 B。

|寬|冷首載|醫院|學校|圖書館|機場|港口|另開教材|四段回程合計|回廣場|
|---|---|---|---|---|---|---|---|---|---|
|1,280|808,865|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|52,959 ／ 9,230|73,714 ／ 0|2,020,840|0|0|
|390|808,865|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|52,959 ／ 9,230|73,714 ／ 0|2,020,840|0|0|
|320|808,865|19,221 ／ 8,033|22,414 ／ 2,213|7,471 ／ 2,929|52,959 ／ 9,230|73,714 ／ 0|2,020,840|0|0|

|寬|廣場起始|回廣場|峰值時近景|場景峰值|安裝上界|最小餘量|
|---|---|---|---|---|---|---|
|1,280|9,372,012|9,638,332|air|23,474,036|24,739,534|426,290|
|390|9,372,012|9,638,332|air|23,474,036|24,739,534|426,290|
|320|9,372,012|9,638,332|air|23,474,036|24,739,534|426,290|

24 MiB 即 25,165,824 B，口徑為 `base + near + far + local + build` 的場景事件總量，另驗安裝前總量加待裝模型。這項預算不代表瀏覽器、JS heap 或顯示卡全部記憶體。回程每筆有傳輸的 URL 都與前段比對，未重抓已暖機模組。[第 0 至 5 批各館單測](proof/chain-assets.json)與[前版 55 站資產帳](chain-history.md)分列。

**驗證環境**　Chromium 156.0.8078.79、SwiftShader。1280 × 900 鍵鼠，390 × 844 及 320 × 568 為 DPR 2 觸控模擬。未驗手機實機、實機 GPU、行動網路或真人盲測。未在正式站部署第三線。

## 合併範圍

新增的 19 份執行期原始檔均在 [city/architecture/civic-landmarks](../../../city/architecture/civic-landmarks/hospital-areas.js) 下。每棟的組裝和區域資料分開，沒有跨棟的可變狀態。原有展品、學習進度和護照仍由島上的既有模組管理。

|建築|專屬檔案|掛接目的|
|---|---|---|
|醫院|`clinic.js`、`clinic-bay.js`、`hospital-areas.js`、`hospital-plan.js`、`hospital-threshold.js`、`hospital-exterior.js`、`hospital-inside.js`、`hospital-units.js`|衛教室內獨立載入，門廊等待，區域表產生基地、牆、門、實牆窗帶、屋頂、可走面、碰撞、設備與導覽站|
|學校|`school-entry.js`、`school.js`|在原校舍和既有室內上組裝教室、時鐘、庭院與遊戲場|
|圖書館|`library-entry.js`、`library.js`、`library-crossing.js`|保留原書籍、格柵與櫃檯，組裝書廊，限制通往觀月台的慢幀步距|
|機場|`air-entry.js`、`air-front.js`、`air.js`|原航廈四區、正門預載與閘門保持原功能，補遠近景和入境線索|
|港口|`port-entry.js`、`port-front.js`、`port.js`|保留坡道、碼頭、客船、單車與操作，依原岸線加上候船設施|

以下列出五棟開發全程的共用差異。實際合併時以頁首快照為準，保留主線已吸收的第二線和第三線內容。第三線專屬目錄以外的執行期和測試檔共 13 份。每份檔名及 SHA-256 均列在各版收據的 `sourceFiles` 欄。

1. [city/architecture/clinic.js](../../../city/architecture/clinic.js) 保留 `clinicRoute`、`gardenWalk` 和 13 站，接專屬外殼、室內和前後門。保留 [city/hospital-lobby.js](../../../city/hospital-lobby.js) 的七個設備點，用同一區域表掛牆門碰撞、花園和展廊通行。
2. [city/architecture/sites.js](../../../city/architecture/sites.js) 只換醫院基地與鋪面座標換算。[city/architecture/health-plan.js](../../../city/architecture/health-plan.js) 接受主廳後緣參數，未傳時沿用原值。院區平移或旋轉時，側向步道要同時考慮健康街和醫院相對位置。方向牌須保留在兩側門楣。
3. [city/architecture/blocks.js](../../../city/architecture/blocks.js) 掛醫院遠近景、雙門、室內生命週期及步距，學校和圖書館接原 `load`，保留圖書館往觀月台的步距控制。機場接 `preview` 和 `load`，港口在 `portSilhouette` 補 `portStreet` 並接原 `load`。保留消防上層與車站、港岸基座。
4. [city/walk.js](../../../city/walk.js) 只加三行，分別在手動計時、碰撞嘗試和導覽計時接門檻或步距。勿回捲主線的樓梯、轉乘、預載或導覽恢復。
5. [knowledge-city.html](../../../knowledge-city.html) 的 import map 只更新 `clinic.js`、`health-plan.js`、`hospital-lobby.js`、`sites.js`、`blocks.js`、`walk.js` 六項。保留主線頁尾、地圖及其他映射。
6. `city/architecture/blocks.min.js`、`city/architecture/sites.min.js`、`city/walk.min.js` 由 esbuild 0.25.12 依合併完成的原始碼重建。不要從兩側任選舊壓縮檔。
7. [checks/island/clinic-growth.mjs](../clinic-growth.mjs)、[gardens.mjs](../gardens.mjs)、[ownership.mjs](../ownership.mjs) 分別核對展廊增減與後門、實牆和遮擋、分載和釋放。其他測試、收據、圖均在 `checks/island/civic-landmarks/`。

`visits.js`、`garden-forms.js`、`campus-forms.js`、`teaching-wing.js`、`health-collection.js`、`terminal.js`、`harbour.js` 和護照相對整合基準沒有第三線差異。透明醫院 `fe494b1` 已由不透明版 `456096e` 取代，請勿重放中間提交。

## 合併順序與已知風險

1. 先保留主線既有花園、展廊、消防訓練橋和自由參觀續走，整合 #63 的最新頭端，再由主線挑選 #62 尚未吸收的改動。若先接 #62，請保留醫院資料驅動的前後門與 `sites.js` 內獨立的機場屋頂變動。最後一起重建壓縮檔，核對映射、再跑三寬。

2. 以 #62 [bf67510](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/bf675107a011f4e399b773df1a511fae3b140bea) 另做 Git 預演，共同祖先 [8dac5fb](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/8dac5fb55d8c940b35fbf61e0638727e7ac7f5f3)。它接到 `6da95b7` 與接到 `ad3a8a9` 都是四處相同衝突。唯一原始碼衝突為 `city/architecture/cloud-garden.js` 舊 `water(s)` 函式。主線 `397d6ac` 已把瀑布接到連續街景，預演沿用主線水景、保留第二線其他花園變更。`air-rim.min.js`、`sites.min.js`、`street-forms.min.js` 從原始碼再生成。此次只在臨時副本預演，#63 沒有引入這些待整合功能。

3. #62 再前進到 [b7d24f1](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/b7d24f1bd4cc72219495d5e19a4de428313f07b1)，新增飛行展廊。在原主線和 #63 上都新增三個衝突，共七個。除上列四處，另有 `city/architecture/air-rim.js`、`city/architecture/terminal.js`、`checks/island/air-garden.md`。預演保留展廊後方綠籬開口、主線的正門預載和新增的 `displays` 載入，說明檔分列兩側紀錄。原 18 站和預載參數完全相同，另有 4 站的飛行展廊。全島 286 站、7 段離場及空白／標準／加長展廊檢查通過。這輪為臨時副本的程式及模型預演，沒有合入分支或用它代替 #63 三寬實走。實際接入後應重驗機場 18 站、展廊折返、載入和 24 MiB 餘量。

4. 主線既有檢查另列。`door-sweep` 在影城第 7 站「下樓回商場」的 (−4, 2.319, 33.853) 量到 0.1676977467，低於 0.19。補跑的 `terminal.mjs` 驗的是列車站雨棚，`canopyEdge(4.7) − canopyEdge(−4.7)` 是 0.945，要求大於 1.9。兩處在原主線與第三線均重現。未改影城、列車站或放寬門檻。

|檢查|通過|未通過|
|---|---|---|
|第三線通用|22／23|影城樓梯|
|第三線另驗|8／9|列車站雨棚|
|#62 b7d24f1 展廊預演|15／15|無|
|#62 bf67510 隔離預演|17／18|terminal|

### 第二線飛行展廊、地勤與體育館的交接

第二線 `bf7e0e6` 加上地勤車組後，沿用 `6da95b7` 加第三線的隔離副本另跑 16 項，含飛行展廊、機場裝備、門與視線、全島 286 站及七段離場，均通過。地勤測試共 45 條射線、528 個步行點。這輪與 #63 的三寬實走分列。

主線先接入體育館之後，以 `173f050` 與 `5c5ba30` 各自預演整條 #62 的 `bf7e0e6`，同樣有 11 處衝突。後續 `d200b21` 只有檢查與文件差異，兩邊再多一處 `checks/island/line2/foot.py`。這些結果是 #62 整條分支的預演，當時 #63 直接對 main 沒有衝突。

- 3 份來源檔為 `city/architecture/air-rim.js`、`cloud-garden.js`、`terminal.js`。保留主線連續水景、正門預載與第二線飛行展廊載入，保留後方綠籬的條件開口。
- 3 份壓縮檔為 `air-rim.min.js`、`sites.min.js`、`street-forms.min.js`。依主線最後採用的原始碼重建。整合時核對主線的 import map 與載入版本，讓舊快取取得正確資源。
- 6 份測試及文件為 `checks/island/air-garden.md`、`arena-wave.mjs`、`line2-references.md`、`line2/foot.py`、`line2/gym-turn.py`、`line2/structures.mjs`。體育館部分請保留主線調整過的雙側看台路徑，逐項帶入尚未吸收的驗收。

### 航廈模型早期預演 · `be3b041`

在主線 `173f050` 與第三線 `5c5ba30` 上，各自用 `git merge-tree` 預演第二線 `be3b041`（含機翼展示與航廈模型壓縮），兩邊仍為同樣 12 處衝突。僅在匯出副本保留上列三處來源選擇，沿用主線側測試和文件、重建壓縮檔。第三線 19 個專屬模組逐一核對不變。第二線的 `terminalBatches` 應留在 `terminal.js` 建造流程內，`air-entry.js` 在原航廈完成後才增加第三線構件。

[隔離預演及檔案明細](proof/chain-aviation.json) 共 18 項通過，含展廊 3 種長度、航廈、地勤、體育館、花園與醫院。原航廈 18 站及入口逐值相同，新展廊另有 4 站。該版模型測試在相同三角形和材質下，航廈室外和室內分別減少 923,640 與 398,640 B，軟體繪圖為 831,276 與 358,776 B。這是第二線的 Node 比對，沒有把節省量扣入第三線的 24 MiB 實測。該預演沒有合入本線或線上部署。

歷史限制也留在個別批次。320 非全螢幕人體教材再次打開時，基準和當批都曾超過畫面差異門檻。比較同一階段的畫面則相同。320／390 長按靠近車架可能啟動單車模組，額外載入 13,155 B。這些測試與上表固定路線分開。

## 在乾淨的第三線工作目錄重跑

使用 Node 24、esbuild 0.25.12、Python 3、Playwright、Chromium 以及專案現有檢查依賴。下面的臨時目錄存放原始證據。`--compare` 指向第 0 批原始紀錄中的 `before`，也可用 `--tree` 指向開線時 `d42bac4` 的匯出目錄重產。

```sh
set -e
d=checks/island/civic-landmarks
out=$(mktemp -d)
node checks/island/street-assets.mjs --check
node checks/island/clinic-growth.mjs
node checks/island/clinic-growth.mjs --empty
node checks/island/clinic-growth.mjs --deep
python "$d/garden-variants.py" > "$out/variants.json"
python "$d/hospital-growth.py" --layouts-only --out "$out/growth"
python "$d/hospital-growth.py" --out "$out/growth" --width
python "$d/walk.py" --chain --out "$out" --width 1280 390 320
python "$d/receipt.py" "$out" --areas chain --out "$out/verified.json"
for area in clinic school library air port
do
  node "$d/clearance.mjs" "$area" "$out/chain" 1280 390 320
done
python "$d/replay.py" "$out/chain" "$out/route.html" --standalone
```

`walk.py` 讀到主線花園資料時預設加九站。`receipt.py` 在當版預設加九站，核對舊版 55 站加 `--extra-clinic-stops 0`。`hospital-growth.py --width` 不帶寬度時只做相機和還原檢查。如需真的走進擴建單元可傳 `--width 1280 390 320`。
