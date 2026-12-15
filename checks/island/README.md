# 知識島嶼街區驗收

沿用 `knowledge-city.html`、全島共用地圖和原地點 ID。下列站房、商店和室內均為虛構教學場景。建築模型是可編輯的 Three.js 模組，標示與景物由程式繪製，商場保留原有的本機 KayKit 桌子。授權沿用原專案說明。未另建文章、知識卡、地點目錄或進度資料。

## 第 1 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=fire-station` | 接報、裝備、車庫、街邊、清消補給、防火、訓練塔、備勤與寢室、防災模型、回街 | 水箱車旁展開供水示意，車頭前開關捲門 |
| `?exhibit=fire-station` | 原望火樓解說和人行道示意牌 | 關閉觀察後繼續走 |
| `?place=shopping-centre` | 中庭、書店、電梯、二樓迴廊、放映室、影廳 | 掃書、升降、切換放映、試聽 |
| `?place=clothing-shop` | 衣架、縫紉機、咖啡吧、共用廊道、影城 | 車縫、沖煮、取走杯子 |
| `?place=cinema` | 共用廊道、售票廳、海報與爆米花、二樓影廳與放映室、回商場 | 印票、裝爆米花、關掉再打開放映機、試聽、走出影廳確認音樂停止 |

畫面左下按鈕會依距離更換。點畫面讓鍵盤聚焦後，F 走到下一站，再按 F 或使用方向鍵可中斷。E 操作身旁設備。可直接用方向鍵、WASD、拖曳或觸控自由走。觀察選單保留鏡頭和設備狀態。回到入口或回廣場可離開。室內不啟用飛行，室外連按兩下空白鍵起飛。

## 第 2 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=police-station` | 由正門進原市民資訊廳，取號、等候、詢問台、失物、路口模型。穿過後側門進社區服務室，從另一扇門到車棚，再沿人行道回正門。 | 取 A09 觀察三處叫號、將雨傘登記至 C03、切換模型行人燈、預覽派勤路線、對照背心與用品清點、開關車頂燈 |
| `?place=clothing-shop` →「沿街去市場」或 `?place=market` | 從服飾店橘白雨棚循街角六角牌，經兩個攤位和收貨推車到後小院，再循原箭頭回同一條街。兩種方式都留在原島。 | 取還提籃、裝袋青菜、將一顆橘子放上秤、點收兩籃水果、找植栽槽進水口。站在六角圖案轉身可切換兩攤操作。 |

- `market` 是服飾店旁原有市場的視角捷徑，使用原店的地點資料、後院剖面和觀察內容。原有路線可照舊從服飾店進。A09、C03、秤重與點收數值只供模型操作時辨認。
- `community-duty` 組提供取號、失物、路口、電話、派勤、背心、用品和出勤八個位置。社區服務車的 `root.rig` 與三台消防車共用控制器，另有駕駛門與車內地圖。轉彎測試從棚內開到公共車道，車體與後視鏡納入掃掠，路面的陰影不作障礙。派勤板可預覽路線，尚未啟動任務與實際駕車。
- `market-duty` 組提供訂單、收貨、青菜、秤、取貨、送貨六個位置。離區釋放設備與導覽的綁定，局部按鍵狀態保留於本次造訪。資料庫、課文與卡片不存模擬狀態。
- [第二批實走畫面](proof/02.webp) 和 [四區三趟紀錄](proof/02-memory.json)。高像素比觸控裝置採用單次取樣與基本陰影，靜止時還原原本的像素比。室內先繪製近處牆面，保留開口和窗外視野。這些調整不能替代實機幀率。

## 第 3 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=aviation-terminal` | 沿舊青綠線到等候框，進玻璃航廈，從座位看窗外。回到前庭看車位、走進客艙剖面，經民航機、拖車再回原入口。 | 取得 IS 17／3A 示範票，送走皮箱時看秤和滾筒，對照看板，在剖面把座位上的手提行李放進上櫃，查看拖車連接。 |
| `?place=passenger-pier` | 回看候船棚，經售票台、動線圖、岸上模擬駕駛台和靠椅，沿同一條坡道走到觀海點，從棧橋回岸。 | 取 A12、在圖上找候船位置、轉舵輪看舵片、從棧橋看右舷位置燈。兩個操作區重疊時轉身換設備。 |

- 原有航空交通區和客運棧橋仍是靜態交通展示，不提供航班、載客或駕車。客艙剖面在前庭，可從兩端走入。舵輪示範在岸上，棧橋末端仍有欄杆。班號和號碼牌是辨認示範的道具。保留原讀物、圖文備援、地圖及地面引導，沒有新增學習紀錄。
- `air-duty` 含報到、呼叫、看板、秤重、送帶、上櫃、路邊等候、交接和停機位九個位置。`port-duty` 含取號、聯絡、動線、舵輪、台面、集合、上坡和泊位八個位置。地勤拖車和行李車的連接點會重合。汽車、機車、牽引車和行李車各有可轉向車輪。民航機與客船各保留獨立位置及視角、服務接點。
- [第三批實走畫面](proof/03.webp) 和 [航廈經商場到棧橋三趟紀錄](proof/03-memory.json)。每趟從公共等候室經正門走到商場前方，橫越街區到候船棚，走上棧橋並回到同一間等候室。

## 第 4 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=hospital` | 沿青綠線進衛教大廳，經報到、候診、輪椅到診間。走到觀片台、洗手台和人體展示兩側，沿金黃箭頭走出正門。 | 取 B12 對照兩處叫號、展開腳踏板、查看監視器、點亮觀片燈箱、操作洗手乳。從人體模型啟動原有血液與消化導覽，原地開文章與知識卡。 |
| `?place=garden` | 由原三排番茄架之間進入棚下，到育苗與滴灌臺。沿架間看葉片、放大鏡、採收籃和滴頭，再到清洗、裝箱、搬運車，回到正面入口。 | 取苗、看閥門與出水同步、採收、清洗、分選、開車燈。從葉片、放大鏡與清洗臺圖卡分別看原文章、天敵卡與清洗段落。 |

- 叫號、監視器曲線及肋骨圖都是繪製的示意。人體模型沿用主站 GLB，抵達大廳不抓模型。第一次主動開啟全身展示另計 2,018,931 B，含模組及原三個 GLB。返回會取消未完成的讀取、釋放展示用 WebGL 和幾何，再次開啟還原系統、器官、導覽步驟與鏡頭。未能顯示模型時可讀既有平面圖及解說。
- 三張番茄田照片縮圖共 63,318 B，點圖才讀原圖。可用 ImageMagick 以 `magick assets/pesticide-NAME.jpg -filter Lanczos -resize 512x -strip -quality 72 -define webp:method=6 city/pesticide-NAME.webp` 重建，NAME 為 garden、parasitoid 或 tomatoes。原圖和署名仍在原文。
- `clinic-duty` 預留報到、派遣、叫號、人體、監視器、移床、觀片、洗手、候診、輪椅與門前兩處共十二個位置。`farm-duty` 有苗盤、灌溉、水槽、圖卡、裝箱、訂單、放大鏡、採收、裝載及出口十處。搬運車有獨立車身、轉向、視角與車燈。未啟動駕駛與任務。
- [實走畫面](proof/04.webp) · [檔案與載入](proof/04-budget.json) · [醫院與番茄田三趟記憶體](proof/04-memory.json)。起點和每次回醫院都開關人體模型，共四次。模型讀入暫存、解碼後幾何和暫停中的街區一併計算。`study` 已含在 `local`，`glStudy` 已含在 `glBuffer`。關閉、交接時兩欄必須歸零。

## 第 5 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=power-hall` | 商場對街的燈泡招牌下進門。循燈形標記到風機、塔架、展示臺、變壓器、街屋和桌燈，沿金黃箭頭回街。 | 站在模型前按 E 或點操作鍵。原展示的「下一站」會帶人走到對應的模型。中途關閉會停下，按 F 可續走。展示臺可拿起、放回交接單。 |
| `?place=wafer-hall` | 青綠線進館。從左側進料，走過 8 臺機器到右側交接臺，回正門。 | 進料後沿用同一片工件。操作區可走到當前需要的機臺。調整對準、看量測、在原表格選晶粒，經切割與封裝到成品終測。可故意偏移，觀察退件後再走一次。 |

- 原有站名、燈形標記、晶圓落點、單獨實驗、電力與晶圓狀態邏輯沿用同一份來源。展櫃、裝置與工作人員均是教學模型。桌機在景物旁操作，窄螢幕保留上方視野。讀卡、關閉再看，或離館再進，保留本次狀態。3D 中斷時保留平面操作與重試入口。
- `grid-duty` 包括五座模型、交接及派工、燈形標記與入口九處。`wafer-duty` 包括八臺機器、交接及派工、入口與上方輸送十二處。任務尚未啟用。
- [實走畫面](proof/05.webp) · [檔案與載入](proof/05-budget.json) · [雙館三趟記憶體](proof/05-memory.json)。起點開啟電力展示，走到晶圓機上進料，回到燈形標記，再進館看同一片晶圓。`display-build` 計入舊工件、建造新工件與暫存重疊，`release` 需在下一館請求之前。

## 第 6 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?exhibit=metro-centre` | 原有教學路線。由市中心站沿綠色地標直走到月台，候車、上車、發車，在校園站下車。 | 站務臺與售票機均可略過。在車內用手指拖曳，或讓畫布取得焦點後用方向鍵看窗外。由月台循藍箭頭去實驗樓，橘箭頭帶回車站。 |
| `?place=metro-centre` 或 `?place=metro-campus` | 可從任一站進站、試設備、看下一站、搭車。校園站由藍色校門進站，市中心站旁為原有的棧橋步道。 | 按 F 或點左下角依序走。面對站務臺、售票機、讀卡機和路線圖，按 E 或點操作鍵確認交接、取示範票、刷卡或標示下一站。車門與月台門依原有旅程狀態一同動作。 |

- 兩站與一列車共用一個近景，使用既有的假想教學線、站名和時間。列車移動時門保持關閉，到站再開。車內把視野留給車窗，移動結束還原解析度。`metro-duty` 每站 9 個接點，包含站務交接、派遣、設備、候車和門檻。`metro-coach.rig` 保留乘客視角、乘務座位、車頭視角、門與目的地板接點，未開啟駕駛或派遣玩法。
- [實走畫面](proof/06.webp) · [檔案與載入](proof/06-budget.json) · [三趟往返](proof/06-memory.json)。從電力教學站走到市中心站，搭車往返校園站，再步行回館。量測包括 `ride-board`、`ride-depart`、`ride-arrive`、`ride-exit` 和建造及釋放事件。
- 地形依 16 × 16 格切分，平移過的街景依實際矩陣分組。遠離視野時可以略過整組。驗收逐一比對地形三角形、高度、法線及顏色。沿用靜態校園陰影，避免每格重畫。
- 廣場圖上的入口按鈕和 3D 鏡頭共用視角。延遲載入 `walk.js` 時，比對桌機和兩款手機尺寸在前後的按鈕位置、大小與中心可點性。窄螢幕為飛行按鈕保留一格，避免地圖移位。
- 本次 Chromium 390 CSS px、DPR 2 跑 3 趟，6 次換區，舊區清空後 0.1～0.7 ms 才請求下一區。169 筆事件的資產峰值 14,986,386 B，JS 堆取樣高點 45,140,819 B，Linux 繪圖程序高水位 192,344,064 B。另以現場量測頁單獨重跑，移動時平均 29.5 fps，1,370 個間隔的中位數為 33.3 ms，第 95 百分位為 66.7 ms。此為軟體 WebGL 模擬，實機手機尚未取得。

### 後續接點

- `city/architecture/blocks.js` 按實際建築群登記範圍、原地點 ID、遠景輪廓和近景模組。共用走廊的房間只登記一組。近景建造函式可在房間之間 yield。遠景不要匯入近景模型。
- `studio.js` 提供共用幾何模板、頂點色、玻璃及分區圖集。圖集裁掉空白後使用 RGB5_A1、mipmap 和線性取樣。遠景只用共用色，離開釋放建築私有的幾何、材質、貼圖和設備綁定。瀏覽器仍會快取載入過的 JS。原有輕量街區逐區回收模型，廣場及共用道路常駐。
- `visits.js` 只設定相機、停靠點和可轉彎處。每一步使用自由漫步的碰撞與樓層判定。`equipment.js` 管理局部操作，不寫入學習資料。
- `fire-plan.js` 集中門、街側水源、車身、轉向路徑、派遣與裝備座標、三個備用任務點。`turnout` 群組能依名稱取出派遣、警鈴、換裝、呼吸器和消防栓位置。水箱車的接點跟著車身移動。
- 三車各自保有 `root.rig`。後續控制器可接 `setPose`、`steering`、`roll`、`seat`、`eye`、`lights` 和 `sound`。警笛預留事件。可行駛範圍目前驗到車庫外雙向轉彎。尚未啟用駕車、任務或滅火玩法。

## 搬動與擴建

位置設定在 `city/architecture/`，只用於場景，沿用資料庫的地點 ID。完整移動街段可改 `sites.js` 的 `frontage`，移動其中一組建築可改 `fire`、`mall`、`civic`、`marketSite`、`gridHall` 或 `waferLab`。設計圖仍使用原有的座標，固定 `origin`，修改 `position: [x,z]`、`heading`（繞 Y 軸的弧度）和 `scale`（平面等比）。旋轉前先看正門方向，圖面正面向 +Z。改樓高須另配樓梯及樓板。新區域如有路網連接、上下層與舊設施重疊，要另外驗收。

| 位置來源 | 已跟著移動的項目 | 仍需手調的項目 |
| --- | --- | --- |
| `sites.js` → `civic-district.js`、`districts.js` | 街道範圍、路面與人行道、建築占地、朝向、地圖入口、門檻、屋頂、可視開口、遠近景、朝向與碰撞反算 | 島上其他街區尚有自己的地圖、地形和交通配置，接駁站及跨區接路不會自動改道 |
| `fire-plan.js`、`fire-lookout.js` | 車庫牆門、轉向與車身、樓梯、管線、水源、任務點、望火樓示意牌及其觀察位置 | 車道轉彎曲線、各層輪廓、示意牌往鄰棟的引導，仍依街道與室內配置設計 |
| `mall-layout.js`、`mall-stairs.js`、`mall-plan.js` | 各店寬深與出入口、牆面、走廊、樓板與樓梯、電梯、座位和放映區的通行判定 | 影廳座位排列、樓板開口、裝潢和招牌仍採店內尺寸。要改房間拓撲須一起調整 |
| `fixtures.js` → `equipment.js`、`visits.js` 和各區模型 | 接報、著裝、清消、補充、防火、救援、書架與書店結帳、售票與爆米花、咖啡、縫紉的個別位置、朝向、占地與對應停靠點、操作或預留接點 | 動線的中途轉折點、未獨立設點的展示桌、燈具等仍用建築內座標。移動整棟會跟著走，個別改排須重驗通道 |
| `civic-plan.js`、`civic-rooms.js`、`civic.js` | 正門牆面、後室門洞、取號機、櫃台、等候椅、路口模型、派勤桌、櫃架、用品桌與車位影響實物、碰撞及對應操作或預留點 | 門楣、棚頂、佈燈、街邊轉彎與牆面拆分仍需按棟設計。改設備平面占地不等於所有裝飾會自動縮放 |
| `marketSite` → `market-hall.js`、`market.js`、`neighborhood-market.js`、`rain-court.js` | 柱列、兩攤、提籃、推車的區域和操作點共用平面位置。相機與任務點依攤位方向換算。小院、標示和地圖入口隨整個市場一起移動 | 六角路線、外牆格柵、折板屋頂和小院盆地放在區內座標，改動巷寬或與服飾店分離須重排。QA 的 `frontage.json` 是獨立驗收路線，改道後也要核對 |
| `airfield` → `airport-landside.js`、`terminal.js` | 占地、入口、牆、門與屋頂、長椅、報到及託運台、看板、剖面、標柱和各載具位置。接點、鏡頭、大部分碰撞和標線隨地塊變換 | 彎頂斷面、座椅排距、停機坪油漆、部分導覽折點與聯外道路端點採固定尺寸。車輛以含突出件的外接範圍作保守判定，機翼下不穿行 |
| `harbour` → `passenger-service.js`、`passenger-pier.js`、`harbour.js` | 候船台、舵輪、圖板、椅柱、泊位、坡道起點、橋面與可走範圍。自由行走和導覽都使用逐點地形高差 | 棚架曲面、候船示意圖、船身剖面、吊燈和繫纜在區內固定。整區可搬，單移船隻要重調停泊聯接，搬到另一段岸線要重接原港灣標線和核對水位 |
| `healthLane` → `clinic`、`hospital-lobby.js` | 共用通道、牆、門廊、玻璃、屋頂、入口和七組設備的位置及其碰撞、停點和操作方向。報到與人體展示可各自調整 | 玻璃分格、木格柵、櫃台內物件、導覽轉角及通往校園的接縫需手調 |
| `healthLane` → `farm`、`farm-plan.js` | 田畦、藤架柱、服務棚、設備臺、搬運車。採收、放大鏡、滴頭視角與碰撞使用同一份畦心或設備資料 | 棚頂、配水管折點、植株節距和導覽轉角以目前三畦配置繪製。改畦數或前後方向需檢查 |
| `frontage` → `gridHall`、`waferLab`、`gallery-plan.js` | 街側入口、進場優先區、通行面積、屋頂、門和玻璃。兩館的設備位置、朝向、占地、停點、接點與操作範圍取自 `power-hall.js`、`wafer-plan.js` | 各機臺內部構件、隊列、頂部輸送軌與行走轉折仍按室內位置布置。改門寬需檢查整段街道與入口引導 |
| `metroLine` → `metro-plan.js`、`metro-studio.js` | 車站、軌道和校門共用平面位置、朝向與縮放。四塊範圍決定近景。設備、碰撞、停點、上下車、車廂視角、近站步道與第一段箭頭一起移動 | 長距離改線仍需重接外部步道。兩站的內部轉折、軌枕與電桿節距、站距、車門與月台間隙依這條直線配置 |

`placement.mjs` 在載入時改街段、十一組建築和交通設施、書店櫃台、取號機、模型桌、派勤桌、提籃架、水果攤、航空報到台、舵輪、醫院、農圃、兩座教學館和兩站設備的設定，再用原圖的地圖入口、位置、樓梯、車輛和每一個停靠點驗證。導覽用可達性搜尋選路，每個線段都走一般碰撞判定。沒有以瞬移跳過牆面。

## 預算與量測

| 項目 | 上限 | 計法 |
| --- | ---: | --- |
| 冷啟動廣場 | 896 KiB | 同源 HTML 及首次請求的回應主體，文字使用 gzip 等級 6 |
| 單區冷載入 | 96 KiB | 從廣場進區後新增的全部回應，含尚未快取的共用模組 |
| 單區解壓大小 | 320 KiB | 同批請求的 decodedBodySize |
| 單區模型及跨區全程的場景合計 | 24 MiB | 共用基礎模型、模板、周邊舊景、遠景、唯一近景及建造暫存。任一超過就驗收失敗 |

1. 使用玩家到實際占地的距離。在兩個建築間，下一棟比目前這棟近超過 0.78 個島上單位才交接。無接手建築時，一般建築在 8.4 內載入，走到 10.45 外就釋放。市場深巷距離較短，為 4.35 與 6.40。兩座教學館為 4.12 與 6.17。捷運為 3.36 與 5.41。市場入口通道、商場和教學館的門前有優先切換區，避免走到門口仍載入對面建築。回廣場也直接回收。
2. 在同一畫格先移除舊模型、解除設備綁定、處置專用幾何、圖集和材質，記下 `release`，再送下一個 `request`。下載中或只建了一部分就離開，以 `cancel` 中止，關閉產生器並釋放已建部分。已發出的模組請求可能完成，但不會安裝過期模型。共用材質和有限量幾何模板留用。
3. 每次分段建造後記下 `build`，保守合計目前模型陣列與施工期間最大的屬性寫入器、暫存畫布和像素緩衝。安裝前以 `admit` 檢查剩餘空間，超過預算就拒絕。完成後記下 `ready`。周邊場景變動記下 `scene`。
4. 以 1024 換算。常駐模型計底層緩衝、索引和圖集的 CPU 位元組，加上 GPU 副本與所有 mip 層估算。軟體繪圖模式改計投影與顏色暫存。共用模板只計 CPU。測試另外追蹤 WebGL buffer、RGB5_A1 圖集配置及刪除，並記錄 Chromium 的 JS 堆取樣與 Linux 單一 renderer 程序 RSS 高水位。逐幀取樣的 JS 堆高點是 `allocations.heap`，事件當下是每列的 `js`，取兩者最大。這些口徑有重疊，不可相加。
5. 24 MiB 僅限場景資產。JS 物件、模組快取、字型、音訊、畫面及陰影緩衝、圖形驅動、其他原生記憶體或系統尚未回收的空間均未包含。釋放時間指應用解除所有權及送出刪除指令的時刻，作業系統何時回收實體記憶體無法由網頁保證。

頁面只保留最新一筆 `performance.getEntriesByName('island:residency').at(-1).detail` 和 `island:memory`。測試工具在每一筆標記當下記錄，能分開同一畫格內先後發生的釋放與載入。第一批的 [390 px 三趟逐次紀錄](proof/01-memory.json) 欄名依 `columns`。時間為自載入起的毫秒數，資源單位為 B。

## 重跑

Node 22.15 以上、Python 3.10 以上、Playwright 和 Chromium。瀏覽器測試自行啟動本機 HTTP 伺服器。可用 CHROMIUM 指定執行檔。加上 `--captures /tmp/island` 可保留逐站畫面。用 `--only cinema` 可限制走訪地點。

```sh
node checks/island/routes.mjs
node checks/island/placement.mjs
node checks/island/ownership.mjs
node checks/island/spatial.mjs
node checks/island/metro.mjs
python checks/island/browser.py budget --width 390 --dpr 2 > /tmp/island-budget.log
python checks/island/browser.py walks --width 1280
python checks/island/browser.py walks --width 390 --dpr 2
python checks/island/browser.py walks --width 320
python checks/island/browser.py walks --width 390 --software
python checks/island/browser.py recovery --width 390
python checks/island/crossings.py --cycles 3 --width 390 --dpr 2 --proof /tmp/trace.json --output /tmp/full.json
python checks/island/crossings.py --route civic --cycles 3 --width 390 --dpr 2 --proof /tmp/civic.json
python checks/island/crossings.py --route transport --cycles 3 --width 390 --dpr 2 --proof /tmp/transport.json
python checks/island/crossings.py --route health --cycles 3 --width 390 --dpr 2 --proof /tmp/health.json
python checks/island/crossings.py --route gallery --cycles 3 --width 390 --dpr 2 --proof /tmp/gallery.json
python checks/island/crossings.py --route metro --cycles 3 --width 390 --dpr 2 --proof /tmp/metro.json
python checks/island/metro.py --width 390
python checks/island/metro.py --width 320 --recovery
python checks/island/metro.py --width 390 --software
python checks/island/gallery.py --width 390 --extra
python checks/island/gallery.py --width 320 --recovery
python checks/island/entry.py
python checks/island/health.py --width 390
python checks/island/health.py --width 390 --extra
python checks/island/field.py --smoke --width 320 --dpr 1
python checks/island/field.py --route transport
python checks/island/field.py --route gallery
python checks/island/field.py --route metro
python checks/island/report.py HEAD^ HEAD --budget /tmp/island-budget.log --proof /tmp/health.json
```

- `report.py` 從 Git 的共同祖先比較已提交檔案，將網站和驗收用檔案分開計算。總大小是該批變動檔案在分支上的大小，另列淨增量。更換批次時換成該批基底和送驗版提交。送出前可用 `python checks/island/report.py HEAD --staged --budget /tmp/island-budget.log --proof /tmp/health.json --record /tmp/04-budget.json` 從暫存區輸出。量測須和送驗程式同版，單獨存的紀錄只算網站檔案，不把驗收檔案算進自己。
- 靜態路線測試逐段加密取樣，另測牆、樓梯、電梯、捲門、車身、三車左右轉與資源處置。另測匯入及興建途中來回切換、交界往返與拒絕超額模型。
- 各區各用全新瀏覽器環境，往返廣場三次。記錄傳輸、模型記憶體、畫面位移和 WebGL 資源的配置與刪除。重訪不應重新抓模型，回廣場後緩衝數應穩定。跨區測試從消防局室內出發，走過實際街道路面進入商場，再走回消防局室內。第二批從市民資訊廳走進消防局、購物中心、鄰里市場後循原路返回。中途不開地圖。
- 雲端瀏覽器使用 Chromium 軟體 WebGL。桌機鍵盤、窄屏觸控均為視窗模擬。另停用 WebGL 測 CPU 繪圖。故障測試包含匯入失敗、重試、快速離開、WebGL 中斷與圖文觀察、原入口、觀察後回位、橫向窄高和飛行。

### 390 px 實機

`field.py` 用 Chromium 模擬視窗複驗現場驗收工具，會測試取消與還原，輸出保持 `physicalDevice: null`。

開啟同一版本的 [消防局與商場](phone.html)、[警察局到市場](phone.html?route=civic)、[航廈到棧橋](phone.html?route=transport)、[醫院到番茄田](phone.html?route=health)、[電力教學站到晶圓學習館](phone.html?route=gallery) 或 [走到車站搭捷運往返](phone.html?route=metro)，保持直向，點「開始實走」。測試使用原島的畫布、鍵盤事件與碰撞，量三次往返及移動期的動畫幀間隔。紀錄只留在當前頁面，可複製。幀間隔會包含取樣開銷，無法取得的資料保留 null。另以手指實際操作設備與導覽，記下型號、系統、瀏覽器、觸控遮擋或頓挫。尺寸和像素比無法證明裝置類型。此測試頁不會被島嶼首頁載入。
