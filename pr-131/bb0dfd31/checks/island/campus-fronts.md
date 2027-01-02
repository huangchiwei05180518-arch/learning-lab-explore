# 校園步道的兩座建築

從[校園站](../../knowledge-city.html?place=metro-campus)先到紅磚雙塔下量水，再沿步道往圖書館的木拱與六角窗格。圖書館入口在面向建築時的右手邊，正前方的 A、B 書架屬戶外閱讀角。可在「地圖 → 顯示 → 收起建築標示」隱藏建築名牌和浮動標籤。室內儀器、書架標號與方向提示保留。

## 從街道到設備

- [學校](../../knowledge-city.html?place=school)參照 [Kéré Architecture 的甘多小學](https://www.kerearchitecture.com/work/building/gando-primary-school-3)。金屬屋頂架高，下面留有開孔的天花。島上保留既有雙塔、山牆和鐘面，讓人能從正面看見外簷下的桁架。進教室翻黑板、秤水，到量測桌旁開啟氣流示意，抬頭看通風口。箭頭只說明路徑，鐘面為固定示意。
- [圖書館](../../knowledge-city.html?place=library)入口的層疊木拱和窗外六角框參照 [Snøhetta 的卡加利中央圖書館](https://www.snohetta.com/projects/calgary-central-library)。早期設計參照 [赫爾辛基中央圖書館 Oodi 的建築說明](https://oodihelsinki.fi/en/what-is-oodi/architecture/)，取木立面、鋼構和高處的玻璃採光。原來的書頁形雙翼改為由門口向閱覽區延伸的木肋。深遮陽與窗邊格柵延續[臺北市立圖書館北投分館](https://tpml.gov.taipei/News_Content.aspx?n=4F66F55F388033A7&s=8D29886CA91B88A4&sms=CFFFC938B352678A)的教學參照。進門查架號，在館內借還 C03。窗邊轉動木格柵，能從同一個座位對照外面的街景。桌面光影是角度示意。

早期參照查閱於 2026 年 12 月 25 日，木拱參照於 12 月 27 日補核。兩座都是虛構的島上教學場所，尺度與格局按遊覽空間配置。所有外觀由程式建立，未使用上述網站的照片、文字貼圖或建築模型。

## 尺度、動線與調整

| 地點 | 位置 x、z | 室內占地 | 入口淨寬 | 飛行避讓上界 |
| --- | --- | --- | --- | --- |
| 學校 | −7.62、21.88 | 12 × 6.84 | 2.18 | 5.08 |
| 圖書館 | 8、16.68 | 12.38 × 5.76 | 2.18 | 5.82 |

數字為島內繪圖單位。入口、樓層與區域碰撞根據 `city/architecture/sites.js` 的原有校園基地設定。兩館屋頂只供全貌觀察，非降落區。屋頂增高時要同步調高飛行界線與 `city/landmarks.js` 的浮標高度。設備位置和可走範圍仍由原有 `learning-plan.js`、室內路徑及基地決定。此批沒有移動書桌、書架、樹、地點或改變教學。

遠景與近景共用 `city/architecture/campus-forms.js` 的屋簷曲線、時鐘、通風塔和入口支架。各棟細部長度是局部設計值。近景另有鋼架、燈具、玻璃與活動零件，離開卸載。門面招牌統一從 `landmarks.js` 與 `waymarks.js` 畫入原有共用字圖。沒有新增整棟外觀貼圖。發行時在專案根目錄以 esbuild 0.25.12 執行 `node checks/island/street-assets.mjs`，再用 `--check` 比對。

驗收時用地圖與步道兩種入口。從「觀察」看全貌、揭開屋頂、旋轉後回到同一設備。用學校的氣流與圖書館的百葉檢查狀態。再比對原入口鏡位與從相反方向步行回來的鏡位。建築外形與路線可依 [校園檢查方式](README.md) 再驗。

## 分開載入教室和館內設備

- 站在校門或館外時只載入街區外殼。學校保留入口的立面圖、桌面與黑板底板。圖書館保留窗邊閱覽桌、格柵、書架與遠看的書列。沿基地的入口通道往門內走時，最後一段會準備 `school-interior.js` 或 `library-interior.js`。揭頂也可從原位看室內。室外關閉揭頂、走出門或離開街區時釋放。關閉揭頂後仍在室內時沿用原本的設備。
- 原本的水量、查詢、借閱和格柵狀態仍由這次造訪的 `equipment.js` 保存。重進館後，重建的模型顯示既有的狀態。重新整理頁面不保證保留這些操作。平面圖和學習目錄不另存設備紀錄。
- `campus-wing.js` 從地塊取得門檻與預備通道，沿建築本地正 Z 入內。兩館預備距離取入口通道的 78%。室內位置名稱依 `learning-plan.js` 的分區判定。學校的教室上方隨揭頂打開，通風模型側保留一部分板條。圖書館的燈具隨屋頂收起。
- 想裝薄型展件時，先在 `schoolPlan` 或 `libraryPlan` 找一個空的安裝位置。`class-wall`、`lab-wall` 在學校，`returns-wall`、`entry-wall` 在圖書館。位置四個值依序為本地 X、高度、Z、朝向。把既有的 `fitInterior` 模組放入第二個參數，以安裝位置為鍵。模型採設備本地座標，正 Z 朝向使用者。給出占地、可操作區、觀看點、控制、掛點、路線文字、到站提示與 `load`。系統把它接到離館前一站、近身操作、觸控選取與碰撞，模型只在需要時載入。既有的查詢機和借還狀態仍用原來的程式。新增特別的實驗、設備狀態或通行門還要接入對應的教學與控制邏輯。
- `node checks/island/campus-bays.mjs` 驗證空位、測試裝入、設備、揭頂後的視線與原有站數。`node checks/island/door-approach.mjs` 抽查門前折返與重入。`python checks/island/campus_motion.py --out /tmp/wing-walk --width 390 320 1280` 從原本的按鈕操作，390px 模擬另外步行跨街。`python checks/island/campus_reentry.py --out /tmp/wing-door --width 390` 只在自己的測試瀏覽器延遲學校的設備請求和中斷圖書館的一次請求，驗證退回、原地重試及借書後離開再進入。
