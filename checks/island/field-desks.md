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

## 防空陣地短片

從軍營中庭的「刺針與愛國者」首張卡、「防空陣地指揮官」簡介，或「進營區值勤」第 5 站警戒棚，點同一張「30 秒先看懂」封面。起司供片，片長約 32.5 秒，使用者核准在原 R2 網址播放。封面是島上自繪的向量示意圖。影片不放進倉庫、不轉傳其他平台。

* [`data/island-videos.js`](../../data/island-videos.js) 的同一筆[影片資料](videos.md)關聯既有 `place`、`exhibit`、`stamp` 和選用的 `post`。另有標題、封面、作者、秒數、HTTPS 影片網址、逐段片上字幕與片尾題。更換同類展卡的影片或新增到既有展卡，只在影片資料區填一筆。`city/careers/field-films.js` 只負責轉成展桌所需格式。字幕時間採秒，第一句由 0 開始，最後一句是片尾題。新增前核對穩定 ID、來源及授權。沿用原遊戲的蓋章判準，避免增加重複的護照項目。
* `field-player.js` 在點封面後才建播放器並指定網址。片長由媒體決定，收到 `ended` 才顯示題目。顯示字幕稿時暫停，回片沿用剛才的播放狀態。關閉後釋放影片、恢復原按鈕焦點與底層進度。影片失敗可以讀稿、重試或關閉。島上展項與原遊戲各有自己的入口。
* 短片中數字沿用原片，依裝備型別會有差異。片尾題只問能否從單一熱點下結論，答錯有提示。答對能進既有三輪抽象棋盤。僅通過遊戲才由原判分程式寫入 `camp-command`。值勤燈號、`camp-day` 及對照圖解的 `camp-compare` 獨立記錄。
* 量測應分列 R2 的檔案大小、瀏覽器各次 Range 的實收本體和站內資源。沒有跨來源 Timing-Allow-Origin 時，Resource Timing 的 0 不代表沒下載。使用瀏覽器網路事件核對並剔除重看。24 MiB 指場景預算，不含解碼器及整機記憶體。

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
# 以下兩項需要能連到核准的雲端影片
python checks/island/field_film.py --out /tmp/field-film --width 390 320 1280 800
python checks/island/field_film_shift.py --out /tmp/field-film-shift --width 390
for item in day compare command heat hf3
do
  python checks/island/challenge_search.py /tmp/find-field --width 390 --kind "$item" --links
done
```

公測時把 `--url` 設成正式站的 `knowledge-city.html`，給實走腳本加 `--source` 後接頁尾所指的完整提交。故障注入僅在本地執行。量測需分開記首次進島、首次進展區、開圖解、選小遊戲和回廣場。比較各區冷啟動時，分別用新瀏覽器工作階段，避免把軍營已經讀過的共用圖解當成免費。
