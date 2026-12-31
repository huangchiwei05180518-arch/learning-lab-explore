# 軍營、航空交通區及客運棧橋的原理展

三個展區都用原來的入口、地圖與候車動線。站在入口按 E 或點互動鍵，在「觀察」也能打開。沿原路往內走就回到舊展室、報到桌與候船取號處。看圖文備援時可從「觀察」進入。

|地點|護照項目|蓋章條件|
|---|---|---|
|`camp-visitor`|入營第一天 `camp-day`|核對識別證，選對兩件防護用品的用途，跟腳印完成四步。可慢速或分解練習。|
|同上|刺針與愛國者 `camp-compare`|對調水杯並看接球前後，判斷哪一次用到預測。|
|同上|防空陣地指揮官 `camp-command`|在虛構棋盤三輪配對成功。限量棋子和曝光格是遊戲規則。敗局會說明判斷錯在哪裡，重試保留題組。|
|`aviation-terminal`|響尾蛇 `air-sidewinder`|切換直行和蛇行的熱點，判讀圖上的軌跡。|
|`passenger-pier`|雄風三型 `port-hf3`|改變海床，辨別離水高度和水深。臺灣研發的個案。|

`city/challenge-labels.js` 的 `fieldDesks` 共用名稱、別名和地點。搜尋、學習護照和地圖亮燈都讀這份目錄。原本已亮的兩處交通設施不會因為新增原理展而熄滅。造訪、載入、讀資料或失敗都不會蓋章。

## 圖解與來源

每張卡的「資料」可查 `city/careers/field-sources.js` 中的公開依據和簡化範圍。熱杯、球、熱點和海床都是原創示意圖，輪廓未按比例。入營與跟拍沒有現實資格判定用途。圖形遊戲只使用符號和點數，沒有真實偵測、武器或交戰模型。

`field-prints.js` 的 `[data-clip="camp-compare"]` 留給起司的 30 秒短片。交片前只顯示製作狀態，不建立影音元件或請求。收片後要另外檢查授權、字幕、點擊才下載、關閉後回原頁及不靠播放自動蓋章。

## 維護與抽查

先按 `city/careers/field.js` 的分工調整原始碼。選展項載入共用圖解，入營與指揮官分別載入 `cadet` 與 `tokens`。擴充時保留關閉、切題或資料頁暫停時取消舊請求結果和計時的保護。更新原始碼後用 `ESBUILD` 指向 esbuild 0.25.12 重建相關套件，並更新被改動檔案的入口版號。

```sh
node checks/island/career-assets.mjs --check
node checks/island/street-assets.mjs --check
node checks/island/field-desks.mjs
node checks/island/learning-lights.mjs
node checks/island/camp-growth.mjs
node checks/island/plan/build.mjs --check
python checks/island/field_walk.py --out /tmp/field-walk --width 390 320 1280 800 844
python checks/island/field_access.py --out /tmp/field-fallback
for item in day compare command heat hf3
do
  python checks/island/challenge_search.py /tmp/find-field --width 390 --kind "$item" --links
done
```

公測時把 `--url` 設成正式站的 `knowledge-city.html`，給實走腳本加 `--source` 後接頁尾所指的完整提交。故障注入僅在本地執行。量測需分開記首次進島、首次進展區、開圖解、選小遊戲和回廣場。比較各區冷啟動時，分別用新瀏覽器工作階段，避免把軍營已經讀過的共用圖解當成免費。
