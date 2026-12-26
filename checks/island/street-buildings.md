# 消防局、警察局與商場

這是知識島嶼自己的街道。三棟均為原創教學場景，沒有使用原建築的照片、模型、商標或平面圖。街道尺度、室內配置、工作人員、設備、可走範圍和試燈效果都是島上設計，不能用來判定現實建築開放範圍。場館名稱、資料庫鍵與既有展項相同。

| 島上入口 | 設計參照與轉化 | 從哪裡觀察 |
| --- | --- | --- |
| [消防局](../../knowledge-city.html?place=fire-station) | [Zaha Hadid Architects 的 Vitra Fire Station](https://www.zha.com/projects/architecture/vitra-fire-station) 和 [Vitra 園區說明](https://www.vitra.com/en-us/campus/architecture/architecture-fire-station) 描述線性、分層的牆與準備出動的姿態。島上把傾斜的牆、長車庫開口與地面引線轉成兩片反向挑簷、三道可開的捲門和輪跡。三層訓練露台、晾帶塔和斜向救援梯取自島上的消防訓練需求。 | 從對街同時辨認三車庫與行人入口。跟著「進消防局看接報」到裝備、水箱車、供水接頭、捲門。門柱內側有控制盒，可關門再開，繼續走上街。 |
| [警察局](../../knowledge-city.html?place=police-station) | [Nordic 的挪威國家警察應變中心](https://nordicarch.com/projects/national-police-emergency-response-unit)兼顧開放與快速出勤。[AHMM 的新蘇格蘭場](https://www.ahmm.co.uk/projects/office/refurbishment/new-scotland-yard/)用接街的玻璃接待空間、條紋入口及夜間透藍光的頂樓亭閣傳達全天服務。島上將這些做法放進分開的洽公入口和派車側門。 | 由西看服務車道與收分塔柱，從消防局回看接待廳的盾形玻璃和藍白轉角。 |
| [購物中心](../../knowledge-city.html?place=shopping-centre) | [義大利國家旅遊網介紹的米蘭艾曼紐二世迴廊](https://www.italia.it/en/lombardy/milan/vittorio-emanuele-ii-gallery) 用拱廊連通街道，在交會處設穹頂。島上以放射肋玻璃穹頂標出中庭，兩側的拱頂沿通道延伸，書店櫥窗轉向十字路口。 | 從中庭看吊環上方的天窗，掃書、搭電梯上二樓，再沿共用迴廊到放映室。另可從[影城](../../knowledge-city.html?place=cinema)走到售票及爆米花機，或從[服飾店](../../knowledge-city.html?place=clothing-shop)到裁縫與咖啡設備。影廳保留封閉屋頂。 |

## 看輪廓與光線

在「地圖 → 顯示設定」可暫時收起建築標示或開啟街景試燈。浮標與街面招牌可收，地圖、指引與室內設備文字仍在。試燈只影響街景，三棟以燈帶和局部照明提示入口。無 WebGL 的軟體繪圖只顯示明暗和既有標牌，不繪地面光暈。重新整理恢復日景，不會改動觀月台或太空實驗的時間。

## 消防局的街道輪廓

從西側街角看，通風槽和露台逐層上升，練習梯落在低側的瞭望亭。走到對街，三組輪跡通往雲梯車、救護車和水箱車。低簷側的人行入口通往防災教育室。從這裡跟隨「下一步」可抵達開放車庫。試開關捲門前，先看控制盒旁的門柱與車道。

- 平面沿用約 14.06 × 8.54 公尺的原地塊。最高點含燈光幾何約 19.80 公尺，屬島上示意尺度。梯架兩端與上方飛行淨空在 `sites.js` 共用定位，遠近景共用輪廓。塔上露台和屋頂練習梯供觀察，沒有屋頂降落或攀爬操作。車庫的三輛車和捲門仍為獨立物件。
- 以「收起建築標示」檢查街景時，車頭字樣和從街上看得到的室內文字也會一起收起。走進室內，櫃台與設備標示恢復。平常參觀不受影響。跨出消防局到購物中心的導覽交界仍保留原高度的提示列，避免前進鍵跟著移位。
- `street_view.py` 的 `left`、`tip` 是兩側定點。使用同寬度、同一組位置、朝向和俯仰角重拍。`arrival` 用來看入口，包含本批為涵蓋三車道而放寬的視角。附設定畫面、街景、收起標示後的畫面及直接由場景畫布取得的 PNG。畫布不含地名或小地圖。靜態圖與模型不能證明可走，移動另外以 `fire_walk.py` 從廣場進站，徒步穿門往返，再操作設備。
- `frame_samples.py` 在 Chromium 以最多每秒 8 幀抽取實際畫布，縮到 32 × 18，記錄路段、毫秒、最高與平均亮度。若某幀最高亮度不超過 26／255 就中止，另外檢查定位、每步位移、方向、畫面截圖和模組釋放順序。只涵蓋走過的路段與採到的影格。

## 警察局的接待廳、側門與通訊塔

- 沿用 `police-station` 及 9.70 × 8.99 公尺地塊。將塔心移到派車棚和後勤室上方，地面保留車身、乘坐點和人行通道。塔頂含天線約 15.63 公尺。翼柱、折角窗、琺瑯格紋和塔形為島上原創。守望層與頂棚是外觀，沒有提供登塔或屋頂降落。
- 遠近模型沿用相同塔頂、弧面玻璃、格紋、出勤棚柱與前門。升空碰撞由 `sites.js` 同一塔心與高度計算。門、玻璃和取號機不挪位，車棚柱心取自 `civic-plan.js` 的碰撞資料。警消交界用同一座標，讓方向鍵不會在約 11 公分的窄縫忽然移位。
- 用 `forecourt`、`patrol`、`watch` 在兩端和正面同角度比對。收起建築標示時也隱藏車身文字和從戶外透過玻璃看得到的操作牌。走進市民資訊廳可讀到設備資訊。固定視角只用於對照，不算步行。
- `civic_walk.py` 從地圖到警察局前，一路走過市民資訊廳與防災教育室再折返，測窗邊視差與阻擋。沿原本 16 站通過派勤桌與後勤側門，操作服務車燈，從正門回街再回廣場。只記錄前三段出入和跨街區的畫布抽幀，後續設備另留照片與讀值。資產峰值包含建置暫存，手機硬體及整個瀏覽器記憶體仍需分開實測。

## 商場的拱廊、穹頂與櫥窗

- 取米蘭迴廊的高拱入口、金屬與玻璃的採光結構、八角中庭這三個手法。島上平面跟著約 27.7 × 8.4 公尺的街廓，沿街商店共用後方走廊。主拱偏在書店一側，沒有按原型重建十字平面。從街角能對照扇窗、室內地面的八角拼花與屋頂。天窗尖頂約 15.37 公尺，兩個較低的採光拱分別在支路上方，影廳與放映室上方不開天窗。
- 書籍展示留在櫃台背側，服裝人臺留在兩排衣架末端。遮棚和吊燈不用人行道立柱。收起標示時保留玻璃後方的地磚與商品，進門後依然能讀設備。影城圖集將兩幅較高的海報和地板排在一起，保留圖像與文字的原始解析度，減少未使用的貼圖空間。
- 從廣場選購物中心後，用鍵盤或觸控步行進門，往返消防局防災教育室。記錄每段位移與畫布影格，向側窗前進直到受阻。走書店、電梯、二樓迴廊、放映室、影廳和樓梯，回共用走廊查聲音。東側另從服飾店實走，經咖啡吧至售票與爆米花機。商品不新增任務，仍以原有設備學習。
- 每一次交接分開檢查兩個數字。時間序列的峰值含基礎、共用、遠近景和建置暫存。另從近景安裝前的總量，加上即將啟用的近景，驗算保守上界。兩項皆須在 24 MiB 以內，沒有將瀏覽器的程序或手機整機記憶體計入。

## 接手與測試

- 在 `city/architecture/sites.js` 調整街區或單棟的水平擺位、朝向和比例。入口、學習停靠點、模型、玻璃開口與碰撞共用原圖座標。塔樓中心、天窗和飛行限高共用定位。室內家具細部、折面、拱肋、路緣和外部交通銜接仍有局部定值。移動整區後需要重新驗證與鄰街的接點。
- `street-forms.js` 繪製遠景與近景共有輪廓。遠景只用 `shell.js` 的幾何、燈光與共用材質。走近才載入 `studio.js` 的圖集與各棟設備。車輛仍有自己的模型與掛點。三棟屋頂可飛越，沒有開放屋頂降落。
- 使用 Node 22 以上，從專案根目錄執行下列抽測。瀏覽器測試使用 Python Playwright、Pillow、Chromium。檢查生成檔需要 esbuild 0.25.12。

```sh
node checks/island/street-assets.mjs --check
node checks/island/fronts.mjs
node checks/island/landmark-sight.mjs
node checks/island/routes.mjs
node checks/island/placement.mjs
node checks/island/ownership.mjs
python checks/island/arcade.py --width 390 --out /tmp/fronts
python checks/island/arcade.py --width 320 --brief --out /tmp/fronts
python checks/island/arcade.py --width 1440 --brief --out /tmp/fronts
python checks/island/civic_walk.py --width 390 1280 --out /tmp/civic-walk
python checks/island/mall_walk.py --width 390 1280 --out /tmp/mall-walk
python checks/island/mall_east.py --width 390 --out /tmp/mall-east
python checks/island/street_view.py --width 390 --out /tmp/mall-views dome avenue arcade boutique oculus
python checks/island/street_view.py --width 390 --out /tmp/civic-views forecourt patrol watch
python checks/island/fire_walk.py --width 390 1280 --out /tmp/fire
python checks/island/street_view.py --width 390 --out /tmp/facades left arrival tip
python checks/island/street_view.py --width 1280 --out /tmp/facades --restore left arrival tip tower
python checks/island/street_view.py --width 390 --out /tmp/facades watch crews shopfront
python checks/island/street_view.py --width 1440 --out /tmp/facades back-police back-fire back-mall
python checks/island/crossings.py --route civic --cycles 1 --width 390 --dpr 2 --output /tmp/civic.json
```

`arcade.py` 從廣場用地圖進站並操作設備。`street_view.py` 從原站支援的離頁快照復原指定街角，使用實際飛行與顯示控制重拍，方便比對。後兩種視角用於構圖檢查，與從廣場實走的證據分開。兩項腳本都可加 `--url` 指定正式站網址。跨區計量包含底圖、遠近景、暫存與施工峰值，與瀏覽器程序或手機實體記憶體分列。

## 街口導向與電梯

- 第一個「下一步」帶有所在建築的名稱。站在消防局門外轉頭看警察局時，下一步仍指向消防局接報台。實際站點與到達後的解說不變。
- 從中庭找電梯，朝外站在轎廂內。樓層牌固定在各層門楣內側，抵達才看得到該樓層。商場的外牆圖示和招牌向外避開拱肋，內側的影城路牌下降至二樓迴廊下方。可用 `python checks/island/arcade.py --width 390 --signs --out /tmp/labels` 驗三個門口、上樓、轉橫屏、再回一樓。
- 消防局清消台和警察局反光背心櫃上方開了高窗。窗框、外牆與視野裁切都讀取 `sites.js` 的 `fireLight`、`civicLight`。原本防穿越的整道牆保留。晾曬架下的支撐、通訊塔下的遮陽格柵及清消區排風口是島上設計。
- 編輯未壓縮的來源。使用 `node checks/island/street-assets.mjs` 一次更新對應的發布檔，連同 `knowledge-city.html` 內有改動的 importmap 版本一起提交。
