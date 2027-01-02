# 知識島嶼街區驗收

沿用 `knowledge-city.html`、全島共用地圖和原地點 ID。下列站房、商店和室內均為虛構教學場景。建築模型是可編輯的 Three.js 模組，標示與景物由程式繪製，商場保留原有的本機 KayKit 桌子。授權沿用原專案說明。未另建文章、知識卡、地點目錄或進度資料。

## 第 1 批

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| `?place=fire-station` | 接報、裝備、車庫、街邊、清消補給、防火、訓練塔、備勤與寢室、防災模型、回街 | 水箱車旁展開供水示意，車頭前開關捲門 |
| `?exhibit=fire-station` | 原望火樓解說和人行道示意牌 | 關閉觀察後繼續走 |
| `?place=shopping-centre` | 中庭、書店、電梯、二樓迴廊、放映室、影廳 | 選書放進提袋、到櫃台結帳、升降、切換放映、試聽 |
| `?place=clothing-shop` | 衣架、縫紉機、咖啡吧、共用廊道、影城 | 車縫、沖煮、取走杯子 |
| `?place=cinema` | 共用廊道、售票廳、海報與爆米花、二樓影廳與放映室、回商場 | 在售票台選片、選廳和座位、印票，裝爆米花、關掉再打開放映機、試聽、走出影廳確認音樂停止 |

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
| `?place=hospital` | 沿青綠線進衛教大廳，經報到、候診、輪椅到診間。走到觀片台、洗手台和人體展示兩側，沿金黃箭頭走出正門。 | 取 B11 對照兩處叫號、展開腳踏板、查看監視器、點亮觀片燈箱、操作洗手乳。從人體模型啟動原有血液與消化導覽，原地開文章與知識卡。 |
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

## 第 6 批複驗與五項修正

- [首屏、地圖與觸控實走](proof/06r-visitor.webp) · [入口與室內取景](proof/06r.webp) · [大小與載入預算](proof/06r-budget.json)
- 選地點後，等街區就緒再標「已訪」。同分頁的首頁、島上新手路線、精選場館與地圖共用原有進度。市場保留自己的入口 ID，走進服飾店後才記錄該店。導覽途中、搭車或飛行時經過的地點、未載入成功的街區均不計入。
- 取 B11 後可比對報到櫃台和候診叫號。消防車庫與車身沿用同一組車名，水箱車、救護車和雲梯車分別標出分工。番茄田、中庭、棧橋以較大的視野呈現全貌，靠近設備再平順恢復。棧橋水面按岸線接到外海，橋上無水下提示。航廈前方車輛停在格內，可從入口、候機窗和客艙走道看到同一架飛機。
- 桌機 F 跟著走，E 操作設備。觸控版用「下一步」和「互動」，下方保留具體動作。到站才出現一句觀察，移開後收起。兩個捷運站也能直接點擊面前設備，拖曳轉向不會觸發。
- `sites.js` 的入口與取景點同時供停點及鏡頭使用，搬動主建築時跟著平移和旋轉。取景寬度、視角、地形岸線、室內支柱和標示仍是繪景參數，跨地形搬遷時須重新檢查。未變更文章、資料庫或搜尋結構。

### 複驗結果

Chromium 390 × 844 CSS px、DPR 2、軟體 WebGL。首次進站無捲動，地圖鍵在首屏內，可按範圍 50.5 × 44 px。320、390、1280 px 各從空白紀錄點選 41 個地圖入口，重整並回首頁核對。刻意延遲 6 區載入時，場景、提示列及下方目錄的位置保持相同，三寬累積版面位移均為 0。這些是雲端瀏覽器測試，手機實機未測。

下表每條路線各往返三趟。各欄的峰值可能出現在不同時間，範圍也有重疊，不能相加。24 MiB 限額僅適用場景資產欄。

| 逐次紀錄 | 事件數 | 場景資產 B | 場景資產 MiB | JS 堆 MiB | 渲染程序 RSS MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| [消防局 ⇄ 商場](proof/06r-fire-memory.json) | 97 | 21,074,184 | 20.10 | 59.80 | 197.73 |
| [警察局 ⇄ 消防局 ⇄ 商場 ⇄ 市場](proof/06r-civic-memory.json) | 312 | 21,083,000 | 20.11 | 45.66 | 185.93 |
| [航廈 ⇄ 商場 ⇄ 捷運 ⇄ 棧橋](proof/06r-memory.json) | 361 | 21,091,436 | 20.11 | 43.51 | 181.94 |
| [教學醫院 ⇄ 番茄田](proof/06r-health-memory.json) | 160 | 16,450,728 | 15.69 | 45.20 | 184.33 |
| [電力教學站 ⇄ 晶圓學習館](proof/06r-gallery-memory.json) | 136 | 9,977,716 | 9.52 | 36.98 | 175.29 |
| [電力教學站 ⇄ 捷運兩站](proof/06r-metro-memory.json) | 167 | 14,986,386 | 14.29 | 44.19 | 186.26 |

- 消防局與商場的 6 次交接皆先釋放，0.2 至 0.9 ms 後才請求新區。棧橋路線的最高點包含基礎場景 5,491,356 B、周邊 208,008 B、遠景 154,584 B 和單一近景 15,237,488 B。
- 市場路線有 6 次途經捷運範圍後取消準備，未同時保留兩個近景。捷運與棧橋相距較遠，步行途中約 15 至 20 秒沒有街區近景，時間差包含行走時間。
- 讀取紀錄時依每個檔案的 `columns` 對應 `samples`。按時間檢查 `release`、`cancel`、`request`，切換時舊圖集、人體展示及施工暫存均須歸零。

## 第 7 批｜知識島嶼站與島內接駁

| 從網址進入 | 實走方向 | 可試操作 |
| --- | --- | --- |
| [知識島嶼站](../../knowledge-city.html?place=island-station) | 站前循黃線，進服務臺、取票、等候、驗票。分辨車門上方的目的地和月台牌，走到白框上車。在西側月台可搭回程，也可沿遮雨通廊走回。 | 用「下一步」或 F 走八個停點，用「互動」或 E 查月台、印票、刷票。到月台後可叫車、上車、發車和下車。票機與驗票是獨立的示範，不擋搭車。 |
| 從站前選「往接駁站」 | 循橘色指引走到有頂棚的站牌。可進休息棚、核對行車單，從車站前經中央廣場到商圈，下車後循指引走進購物中心。 | 值班臺和三座站牌共七個操作點。乘車後可按 V 或點按鈕切換車內外視角。途中維持同一座島和同一張畫布。 |
| [直接看站前觀察](../../knowledge-city.html?exhibit=island-station) | 關閉觀察回原視角。舊入口和先前的已訪標記會對應到新站。 | 網路載入失敗可重試。圖形環境失效時顯示本站平面圖與圖文說明。 |

- 海浪站徽、弧形屋頂和通廊由程式建模，沒有套用現實車站外形。軌道只連接島內兩座月台，接駁只有島內三站，舊跨城路線已移除。原本的史料、年代、問答與圖片保留在[臺灣總圖](../../knowledge-island/world.html?county=B)的歷史地標觀察，沒有加入島上模型或冷啟動下載。
- `rail-duty` 和 `shuttle-duty` 對應設備、派遣、候車及停靠位置。`island-coach` 和 `teaching-shuttle` 各自保留車體、乘客和操作員視角、車門與控制接點。這一批可當乘客，未開放駕駛和任務。
- [載入及檔案紀錄](proof/07-budget.json) · [列車往返後步行轉乘](proof/07-station-memory.json) · [搭接駁到商圈後沿街往返](proof/07-memory.json)。接駁的 `district` 保守地含先進車站的流量，`transfer` 只含從站前往站牌增加的流量。兩者有重疊。


### 第 7 批量測

本機 Chromium，390 CSS px，DPR 2。每條路線走三趟。冷啟動 100 個同源請求，共 847,485 B。車站冷載 16,090 B，轉乘另加 9,926 B，合計 26,016 B。車站近景 4,669,644 B，接駁近景 5,731,292 B。兩者在切換時先釋放再載入。所有分區各進出三次，後兩次均無新增下載。

| 路線 | 事件 | 換區 | 釋放至請求 ms | 場景峰值 B | 場景 MiB | JS 堆 MiB | 繪圖程序 RSS MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [島內線來回，步行到接駁站再返回](proof/07-station-memory.json) | 167 | 6 | 0.2～9.9 | 11,240,954 | 10.72 | 39.41 | 171.19 |
| [車站搭接駁到商圈，步行往返車站前](proof/07-memory.json) | 279 | 20 | 0.0～7.9 | 21,177,830 | 20.20 | 48.64 | 175.77 |
| [消防局與商場](proof/07-fire-memory.json) | 99 | 6 | 0.0～1.7 | 21,168,582 | 20.19 | 52.75 | 186.64 |
| [警察局、市場及沿街房間](proof/07-civic-memory.json) | 256 | 18 | 0.1～9.6 | 21,170,026 | 20.19 | 54.53 | 192.14 |
| [航廈、商場、市中心站及棧橋](proof/07-transport-memory.json) | 368 | 18 | 0.1～18447.4 | 21,185,834 | 20.20 | 62.73 | 201.53 |
| [電力教學站與捷運兩站](proof/07-metro-memory.json) | 168 | 6 | 0.1～22.7 | 15,056,592 | 14.36 | 45.11 | 182.93 |

場景數字含基礎、共用及施工中的暫存資產。換區時先歸還舊區，才請求下一區。時間粒度不足時兩個事件會落在同一個時間戳。棧橋到市中心站之間經過一段沒有建築近景的步道，最長 18.45 秒包含走路時間。JS 堆及程序記憶體屬不同口徑。

單獨執行現場測試頁，車站三趟含六次搭車，列車行進期間 32 fps、中位數 33.3 ms、第 95 百分位 50.1 ms。接駁轉商場再步行三趟，乘車與手動步行期間 22.4 fps、中位數 33.4 ms、第 95 百分位 83.3 ms。幀率取樣不含自動導覽走路，資產峰值則覆蓋全程。測試使用 Linux Chromium 軟體 WebGL，屬視窗模擬，實體手機未測。

### 後續接點

- `city/architecture/blocks.js` 按實際建築群登記範圍、原地點 ID、遠景輪廓和近景模組。共用走廊的房間只登記一組。近景建造函式可在房間之間 yield。遠景不要匯入近景模型。
- `studio.js` 提供共用幾何模板、頂點色、玻璃及分區圖集。圖集裁掉空白後使用 RGB5_A1、mipmap 和線性取樣。遠景只用共用色，離開釋放建築私有的幾何、材質、貼圖和設備綁定。瀏覽器仍會快取載入過的 JS。原有輕量街區逐區回收模型，廣場及共用道路常駐。
- `visits.js` 只設定相機、停靠點和可轉彎處。每一步使用自由漫步的碰撞與樓層判定。`equipment.js` 管理局部操作，不寫入學習資料。
- `fire-plan.js` 集中門、街側水源、車身、轉向路徑、派遣與裝備座標、三個備用任務點。`turnout` 群組能依名稱取出派遣、警鈴、換裝、呼吸器和消防栓位置。水箱車的接點跟著車身移動。
- 三車各自保有 `root.rig`。後續控制器可接 `setPose`、`steering`、`roll`、`seat`、`eye`、`lights` 和 `sound`。警笛預留事件。可行駛範圍目前驗到車庫外雙向轉彎。尚未啟用駕車、任務或滅火玩法。

## 第 8 批｜地下捷運、地面火車、路邊公車和廣場三館

[正式入口](../../knowledge-city.html)的交通和展館共用一個場景、地圖和已訪紀錄。站名、站距、路線和車輛是島內教學設計。原有車站、實驗和展項連結保留。

| 從地圖或連結出發 | 可走通的動線 |
| --- | --- |
| [市中心站](../../knowledge-city.html?place=metro-centre) ↔ [校園站](../../knowledge-city.html?place=metro-campus) | M1、M2 都從地面進站。循樓梯下到 B1，沿青綠地標到候車框。可以自由走，或用 F 依序看站務、售票、讀卡與路線。候車、上車、發車、下車後循出口上樓。原本的 `?exhibit=metro-centre` 也從地面開始。 |
| [知識島嶼站](../../knowledge-city.html?place=island-station) ↔ [體育館站](../../knowledge-city.html?place=island-sports) | 地面火車由車站大廳沿彎道跨區，從體育館站月台可走到西側體育館。大廳月台上車後仍可改往原西側月台，沿有頂通廊步行回大廳。 |
| [車站前](../../knowledge-city.html?place=shuttle-old) ↔ [中央廣場](../../knowledge-city.html?place=shuttle-plaza) ↔ [商圈](../../knowledge-city.html?place=shuttle-shops) | 路邊橘色站牌雙向接駁。按候車時只有公車移動，停靠後再上車。中途站能選方向。車站前可按「步行轉火車」，商圈可按「步行轉捷運」。兩端也可按 E 步行轉乘，途中可按 F 停下。回車站的六個站務停點仍可用 F 依序造訪。 |
| [物理實驗樓](../../knowledge-city.html?place=physics-lab) | 開始漫步後直走。穿門到量子實驗室，試單縫或雙縫、發射、查看落點、原地閱讀和截圖。出館只保留實驗狀態，釋放器材模型。 |
| [美術館](../../knowledge-city.html?place=art-gallery) | 廣場中央的彩扇門通往光影展廳。改變皮影距離後關閉操作窗，展廳內影偶和影子同步改變。與博物館門廊共用同一個皮影實驗、讀值和搜尋入口。 |
| [博物館](../../knowledge-city.html?place=museum) | [三廳環線](museum-loop.md)從《迴帶》到光影廳，繞回雕塑背面，進製糖工藝廳試壓甘蔗。右側門廊入口和 `?exhibit=museum-shadow` 仍可使用。 |

三館都可以從外面走過門檻、在門前按進入，或直接點地圖。室內轉身穿過出口可回街上，也可按「出館」回到該門前。「回廣場總覽」維持隨時可用。沒有新增知識庫條目或改動文章、卡片、實驗的資料結構。

### 本批範圍與驗收

- 只先固定站點、軌道、步行範圍、上下層與轉乘。車站設備和登車沿用既有控制。沒有擴張到島外或增加真實路網。
- 廣場總覽只畫三個門面與淺門廊。徒步接近門口或直接入館才請求 `campus-room.js`，每次只建一館。廣場、室內和設備共用批次繪製與釋放流程。兩張 WebP 由本版場景擷取，供起始預覽和美術館備援。
- 舊區釋放與下一區請求分開記錄。彎道用十二段範圍取代外接矩形，從警察局走去車站前站牌不會誤載火車站。走商圈轉乘指引只看沿街外觀，主動停下來才恢復一般探索。
- [檔案與冷載入量](proof/08-budget.json) · [捷運](proof/08-memory.json) · [跨區列車和轉乘](proof/08-station-memory.json) · [接駁、商場與市政街](proof/08-shuttle-memory.json) · [航廈到棧橋](proof/08-transport-memory.json)

### 第 8 批量測

[正式站 a53dc92](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/a53dc92923c957638eab5687d436b53bbfdea700) 的 [Pages 部署](https://github.com/huangchiwei05180518-arch/learning-lab-explore/actions/runs/49574366241) 完成後逐檔比對，63 個檔案的 927,335 B 均吻合，其中 29 檔用於測試與交接。以下區分正式站回應大小與本機固定壓縮量，兩者都只算回應本文。

[正式站 17 組測試](proof/08-pages.json) 首次為 860,857 B。捷運追加 17,787 B，火車 17,517 B，公車 16,926 B。先搭火車再轉公車共 27,554 B，後段只取 10,037 B。三館共用 7,943 B。單區最大仍是商場，24,862 B。390 px 觸控模擬從地圖逐一進入 46 個地點再重新載入，已訪標記保留。

[正式站八段乘車](proof/08-pages-interchange.json) 從火車站出發，循站前步道到公車站，轉捷運到校園站再原路回到火車站。390 px、DPR 2 的瀏覽器模擬記下 147 個事件。四次換區皆先釋放舊近景與私有圖集，再請求新區，最後回廣場釋放第五次。場景峰值 15,494,040 B（14.78 MiB），與本機相同。

以 805b559 為基準，網站變更 34 個檔案，變更後合計 507,328 B，淨增 100,048 B。最大的單檔是 city/walk.js，58,941 B。兩張 WebP 分別為 44,652 B、13,204 B。測試和證據另計，不會隨島嶼載入。

本機 Chromium，390 CSS px、DPR 2，統一使用 gzip 第 6 級。冷啟動 101 個同源請求，850,153 B，低於 896 KiB。單區上限為 96 KiB 傳輸與 320 KiB 解碼。17 組入口各進出三次，後兩次無新增傳輸。下表列出本次主線和最大單區。

| 路線 | 進入增加 B | 解碼 B | 近景資產 B |
| --- | ---: | ---: | ---: |
| 地下捷運 | 17,707 | 42,471 | 9,323,860 |
| 地面火車 | 17,429 | 41,878 | 6,112,918 |
| 路邊公車 | 16,882 | 38,933 | 6,151,322 |
| 火車再轉公車 | 27,438 | 64,122 | 到站後保留公車，轉乘追加 10,009 B |
| 三館共用室內模組 | 7,921 | 18,922 | 實驗室 678,100，博物館 398,724，美術館 292,782 |
| 商場 | 24,776 | 61,022 | 15,237,488 |

八段連續轉乘只從地圖選過一次起點。先搭火車到體育館站往返，步行轉公車，經廣場到商圈，步行到市中心站，下樓搭到校園站後回地面。再下樓搭回市中心站，步行轉公車，經廣場回車站前，按「步行轉火車」回到相同站前位置與朝向。這條走完一次完整往返，其餘六條各三趟。舊版沿途六站的教學動線仍可用 F 走完。

| 路線 | 事件 | 換區 | 釋放至請求 ms | 場景峰值 B | 場景 MiB | JS 堆 MiB | 繪圖程序 RSS MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [八段連續轉乘，含回程](proof/08-interchange-memory.json) | 149 | 4 | 0.1～6328.4 | 15,494,040 | 14.78 | 38.11 | 176.89 |
| [捷運兩站與電力教學站](proof/08-memory.json) | 185 | 6 | 0.1～1.4 | 15,357,672 | 14.65 | 45.67 | 189.19 |
| [地面火車往返與公車步道](proof/08-station-memory.json) | 180 | 6 | 0.1～18.0 | 11,931,054 | 11.38 | 40.76 | 175.46 |
| [三站接駁與商場、消防局、市政街](proof/08-shuttle-memory.json) | 281 | 20 | 0.1～6.1 | 21,427,052 | 20.43 | 44.49 | 176.40 |
| [航廈、商場、捷運與棧橋](proof/08-transport-memory.json) | 369 | 18 | 0.1～20935.4 | 21,432,040 | 20.44 | 61.47 | 205.78 |
| [消防局與商場](proof/08-fire-memory.json) | 97 | 6 | 0.2～0.9 | 21,414,788 | 20.42 | 53.76 | 191.33 |
| [警察局與市場沿街各館](proof/08-civic-memory.json) | 260 | 18 | 0.0～7.2 | 21,416,232 | 20.42 | 54.43 | 195.32 |

本機八段往返中，火車站到車站前的交接相隔 0.1 ms，回程 10.3 ms。商圈到市中心站中間有一段露天步道，去程先釋放公車站，走了 6.10 秒才進入捷運口的範圍。回程先釋放捷運，6.33 秒後才請求公車站。這段可自由走動，時間計入步行，沒有等候畫面。

場景資產含基礎、共用、遠景、當前近景及建置暫存，合計上限 24 MiB。每次請求新區前，上一區的近景、暫存和私有圖集都已歸零。間隔含在戶外步行的時間，零值代表時間戳落在同一取樣精度。JS 堆、Linux 繪圖程序 RSS 各自列出，計量範圍彼此重疊，不能相加。

本機從同一頁逐一進出三館、操作和重訪。1280、390、320 px 的三館流程資產峰值皆為 6,021,700 B。三個寬度都另測了延遲載入，頁首、預覽和導覽列沒有位移（CLS 0）。完全阻擋 3D 模組時，七個交通入口與三館仍可開圖文並回廣場。

另將 [實機量測頁](phone.html?route=metro) 在雲端 Linux Chromium 單獨執行，使用 SwiftShader 軟體 WebGL，每條各跑三趟。幀間隔統計只採乘車與手動移動，不含 F 自動導覽、靜止及進場讀取。數字為螢幕更新回呼取樣，未量測手機 GPU。

| 路線 | 乘車段數 | 取樣間隔數 | 平均 fps | 中位數 ms | 第 95 百分位 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 捷運與電力教學站 | 6 | 1,955 | 34.2 | 33.2 | 50.1 |
| 地面火車與車站前步道 | 6 | 1,134 | 29.8 | 33.3 | 66.6 |
| 路邊接駁與商場街區 | 2 | 1,746 | 22.9 | 33.4 | 83.2 |

以瀏覽器模擬 320、390 和桌面視窗。未接實機手機，不能據此確認手機幀率、耗電、溫度或系統記憶體上限。


### 第 8 批上線後複驗與修正

正式站 390 px 觸控模擬時發現，進入醫院的人體模型後，街道的「下一步」與「互動」仍會蓋住模型。調整樣式的優先順序，進入展項就收起街道按鈕，離開後恢復。原來的教學、站點、走路控制和學習資料均未變更。

桌機另有一次在血流播放後報錯。測試讓第一幀的時間戳早於點擊 12 毫秒，重現了負進度導致曲線取樣失敗。現在起始進度至少為零，暫停後繼續也不會倒退。以 `health.py --early-frame` 模擬較早的一幀，常規測試仍用瀏覽器實際時間。

- [觸控樣式修正](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/1ed8056f519458199070bb7cbdfc73bc5f3ef5a8) 相較 a53dc92 的兩個網站檔案為 69,231 B，淨增 7 B。接續的血流修正更新按需載入的控制程式與入口版本，兩檔共 36,689 B，淨增 164 B。[d699c97](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/d699c97e4119e1373566db6941ea8a52c0424dcf) 相較 805b559，網站共 35 個變更檔，515,552 B，淨增 100,219 B。
- 修正後本機冷啟動 850,177 B，醫院大廳追加 17,075 B。第一次主動操作人體模型時，既有模型與程式另載 2,018,982 B，未計入路過或進入醫院的載入量。詳見[本機載入量](proof/08-study-budget.json)。
- 1280、390、320 px 驗證血液循環與消化各四站、原地閱讀、離開與重開、知識卡與返回大廳。390 px 三次關閉模型後，197 個 WebGL 緩衝物件皆已回收。測試也涵蓋停用 WebGL、延遲與中斷載入、圖文備援及重試。
- [醫院與番茄田三趟往返](proof/08-health-memory.json) 含四次開關人體模型，記錄 165 個事件。換區 6 次，都先釋放舊區。全程場景資產峰值 16,455,564 B（15.69 MiB），前次測試為 16,784,420 B（16.01 MiB）。

### 第 8 批｜地圖與車站前的複驗

- 開啟地圖，廣場下方依序為地面火車、地下捷運和路邊公車。保留 46 個入口，每處只有一個已訪標記。首次開圖時，兩個火車站都能直接選取。除了 1280、390、320 px 寬且高 844 px，還驗了 1280×720、390×664、320×568。390 px 逐一開啟全部地點，桌機與 320 px 各抽八處。四個方向鍵改用向量圖，保留原按鈕、語音標籤和長按行為。
- [車站前](../../knowledge-city.html?place=shuttle-old)的橘色地標退到人行道。地圖、步行轉乘、公車下車和導覽共用 `busLine` 的候車位置與朝向。調整整段線路時仍可改 `position` 和 `heading`。改個別候車點則調整 `stops`，並核對相鄰家具與行人淨空。驗收用 `frontage.json` 仍明列折返座標，`shuttle.mjs` 會核對它和實際站點。
- 相較 d699c97，7 個網站檔案共 169,074 B，淨增 1,163 B。相較 805b559，36 個網站檔案共 519,674 B，淨增 101,382 B。最後版[本機量測](proof/08-curb-budget.json)冷啟動 850,463 B，捷運追加 17,707 B，火車 17,438 B，公車 16,888 B。火車轉公車合計 27,453 B，當中轉乘再載 10,015 B。三館仍共用 7,921 B，單區最大為商場 24,776 B。
- [390 px 模擬的八段轉乘](proof/08-curb-interchange.json)記錄 149 個事件。火車與公車交接，釋放後到下一區請求相隔 0.6 ms 和 1.2 ms。商圈站牌與捷運口中間的步行路段分別相隔 6.19 秒和 6.13 秒。四次換區都先釋放舊區，第五次釋放發生在回廣場時。含基礎及遠近景的資產峰值 15,494,040 B（14.78 MiB）。桌機與 320 px 也走完整八段，皆只有一次頁面導航，回到相同位置和視角，峰值相同。
- [從火車站搭公車、沿商場和市政街步行往返三趟](proof/08-curb-shuttle.json)記錄 280 個事件。20 次換區都先釋放，間隔 0.1～6.1 ms，峰值 21,427,052 B（20.43 MiB）。兩份記錄均為 Chromium 模擬，實機待驗。
- [手機測試頁](phone.html?route=shuttle)也走完兩段乘車和三趟步行。以 390×844、DPR 2 的 Chromium 和 SwiftShader 單獨測量，移動期間 1,682 個幀間隔，平均每秒 20.9 幀，中位數 49.9 ms，第 95 百分位 83.4 ms。與另一組測試並行時降到每秒 11.7 幀。兩次都還原測試前的位置，均有卡頓，沒有實機手機幀率。

## 第 9 批｜從學校走到圖書館和體育館

[校園站](../../knowledge-city.html?place=metro-campus) → [學校](../../knowledge-city.html?place=school) → [圖書館](../../knowledge-city.html?place=library) → [體育館](../../knowledge-city.html?place=sports) → [體育館站](../../knowledge-city.html?place=island-sports)。每棟可單獨到達。入口的步行按鈕或 E 走到下一棟，地圖頂端可循原路回上一棟。室內按 F 或「下一步」跟著走，按 E 或「互動」操作。任何一站都能回廣場。

### 一個問題，三個場景

- 學校有 6 站。在教室先猜喝水後體脂也會增加嗎，到量測桌把容器歸零，再加水讀秤。水量取自既有 `biaScenarios` 的兩筆體重差。
- 圖書館有 6 站。查詢機標出 C03，依架號拿書、試借、讀卡、歸還、放回書車。戶外書架和 B02 都開原本的森林文章。A01 連溪流，C03 連既有 `bioelectrical-impedance`。在「觀察」可按主題查原有文章和知識卡。
- 體育館有 14 站。在服務臺領卡、刷卡過閘門後進健身房，比較體重讀值和體脂推估。原地打開知識卡，返回保留選過的情境。再經羽球網、籃球架、看台、記分臺、更衣區到泳池。保留原入口、快捷移動、投籃和游泳，沿用運動場館工作坊的場地及物理運算。
- 「觀察」→「看建築全貌」可拖曳或用方向鍵看四面。「揭開屋頂」或 E 隱藏外層屋面，「回原處」或 Esc 恢復原來的視角與器材。沿用當前模型，沒有第二個畫布。當鏡頭繞到鄰棟後方，只暫時隱去遮住目標的遠景外殼。這三棟沒有開放屋頂降落。

### 建築參考

三棟都是為島內教學設計的虛構空間。尺寸、位置、外觀、設備與通行範圍都是示意。原站沒有載入下列案例的照片或模型。

| 島內觀察點 | 對照來源 | 能從模型看出的事 |
| --- | --- | --- |
| 學校，量測桌旁通風圖 | [甘多小學，Kéré Architecture](https://www.kerearchitecture.com/work/building/gando-primary-school-3) | 比較金屬外頂和下方天花的高度。打開氣流示意，再抬頭找開口。箭頭表示通風路徑，未模擬風速。 |
| 圖書館，窗邊閱覽席 | [北投分館，臺北市立圖書館](https://tpml.gov.taipei/News_Content.aspx?n=4F66F55F388033A7&s=8D29886CA91B88A4&sms=CFFFC938B352678A) | 從街道看深遮陽，進館轉動直立木格柵，對照同一條街。桌面投影用來比較角度。 |
| 體育館，屋頂和泳池 | [倫敦水上運動中心，Zaha Hadid Architects](https://www.zha.com/projects/architecture/london-aquatics-centre) | 先從看台看跨越場地的起伏屋頂，再從水邊找支點。三角桁架是島上的教學構造。 |

### 搬動與載入

- `city/architecture/sites.js` 管三塊基地的位置、占地、朝向、尺度、入口、屋簷、樹和飛行高度。外殼、室內、門前鋪面、碰撞、導覽停點及站位使用同一座標轉換。`learning-plan.js` 中的設備位置也用於點選、靠近和預留操作點。體育館將原工作坊的座標對齊同一基地，投籃、上下樓、下水和分析儀沿用共同位置。
- 仍須手調的有各館內家具和構件的局部尺寸、原工作坊場地及球架比例、戶外書架、廣場到西側道路的轉角、體育館外側地坪與區域邊界。大幅換地或轉向時，先重接 `visits.js` 的轉彎點、`sports-integration.mjs` 的廣場路段與車站前步道，再跑平移旋轉與雙向步行測試。
- 遠景使用 `blocks.js` 的簡化屋面與門廊，靠近才匯入單一館舍。共用幾何和材質，招牌由程式繪製成裁切的 RGB5_A1 圖集。換區先解除舊館的設備與私有資源。失敗時仍能開示意圖、讀文章、操作身體組成示例和重試。未更動文章、卡片、實驗資料或共享資料庫格式。

### 第 9 批量測

相較 `ae95431`，25 個網站檔案合計 422,709 B，淨增 81,219 B。最大檔 `city/walk.js` 為 60,789 B。驗收用程式與紀錄另計。[本機 gzip-6 測量](proof/09-budget.json)涵蓋 20 組載入與轉乘，均為 Chromium 390 × 844、DPR 2 的視窗模擬。每組回廣場再入場，重訪新增的模型傳輸均為 0 B。

| 入口 | 請求數 | 傳輸 | 解壓後 | 單區近景資源 |
| --- | ---: | ---: | ---: | ---: |
| 首次進廣場 | 100 | 857,029 B | 3,151,887 B | 初始不載入三館近景 |
| 學校 | 6 | 16,335 B | 36,831 B | 4,250,216 B |
| 圖書館 | 6 | 16,196 B | 36,687 B | 3,816,038 B |
| 體育館 | 8 | 22,629 B | 51,249 B | 5,642,250 B |

- [往返紀錄](proof/09-campus-memory.json)共 201 筆。從校園站進入三館，走完 23 站及 8 段街道，到體育館站後循路返回校園站，再回廣場。場景峰值 13,984,012 B（13.34 MiB）出現在返回校園站，由基礎資源 4,389,960 B、周邊 23,304 B、遠景 246,888 B、捷運 9,323,860 B 構成。釋放 9 次，8 次換區全在下一區請求前清空近景、建造暫存與專用圖集。相鄰的體育館和火車站交接間隔往返各為 1.0 ms、0.1 ms，其他路段步行經過 3.31～21.10 秒再載入下一區。
- 同次 JS 堆取樣峰值 42.06 MiB，Linux 最大單一渲染程序 RSS 高水位 181.31 MiB。它們採樣範圍不同，不能直接相加。24 MiB 預算只適用於上述場景資源。
- 1280 px 鍵盤及 320、390 px 觸控模擬各走完整條路。對照屋頂開關前後的位置、樓層、導覽文字、設備與圖集，另在 667 × 320、844 × 390 全螢幕轉向檢查操作。48 個地圖入口在 390 px 逐一開啟，舊展項連結、三館開門、8 段交通轉乘、番茄田及軟體繪圖另驗。整個繪圖程式未載入和個別街區載入失敗分開測。
- 單獨跑 [390 px 驗收工具](phone.html?route=campus)，以雲端 Chromium 與 SwiftShader 在五個入口之間來回三趟，沿路看 9 次屋頂，換區釋放 24 次，峰值同為 13,984,012 B。移動期間記錄 10,000 次動畫幀間隔，平均每秒 34.2 次，間隔中位數 33.2 ms、P95 為 50.1 ms。這是含量測開銷的模擬結果，實機手機仍待測。
- Node 模擬移動與旋轉基地，檢查 200 個導覽站位及 86 個設備區。校園步行另取樣 32,983 步與 156 條沿線視線，檢查窗、前後牆、入口和商場遮擋。裝置型號、瀏覽器及散熱對實機的影響待驗。

## 第 10 批　觀月台和校園回訪

[從步道進入](../../knowledge-city.html?place=observatory) · [直接用知識島星空望遠鏡](../../knowledge-city.html?exhibit=observatory-sky&view=experiment) · [廣場](../../knowledge-city.html) · [實驗搜尋](../../articles.html?content=experiment&q=北極星)

### 怎麼走

1. 廣場藍色的「M2 校園站」指向東南側，不用先開地圖。從校園站步行到學校，借還 C03 後去體育館。圖書館門口也可開「觀察」沿步道到觀月台，原路可走回來。
2. 觀月台是島上原創的戶外教學場景。由西側入場，切換觀測桌照明、沿黃銅線朝北和朝南、找物鏡和光軸、到目鏡觀星，再走回入口。可自由走或按 F 跟著走，E 操作設備。「看建築全貌」可轉到側背面，俯看時北方在上。
3. 固定同一 UTC，在赤道按「記下此地」，切換到格林威治與雪梨，比較北天極和北極星。緯度滑桿保留經度，鍵盤左右每次 1°，Shift 加方向鍵每次 10°。星圖可拖動，方向鍵轉向，N／S 轉向北／南。時間列可手動改時間、逐日播放或回到現在。
4. 找月亮時，若在地平線下，可尋找七天內可能看到的時段。這項操作取樣半小時，沒有計算精確的月升月落。原地開月相卡或操作原有地月模型，關閉後保留觀測地點、時間及視角。模型用教學比例，與目鏡的天文方向分開。
5. 首頁、清單、站內搜尋和島上都使用原實驗 ID `city-observatory-sky`。原來的 `?exhibit=observatory-sky` 仍到目鏡前，加上 `&view=experiment` 直接開實驗。舊搜尋詞只保留在別名，沒有新增第二個實驗。

### 依據和範圍

- 地上的觀測線取材自[格林威治皇家天文台](https://www.rmg.co.uk/royal-observatory/attractions/stand-on-prime-meridian-line)。島上的銅弧與平台是原創示意，並非實地復原。各地南北子午線都經過天頂。格林威治是其中經度 0° 的例子。島上 −Z 為北，+X 為東。鏡筒預設仰角 36°，可在目鏡中自由轉向。建築的天空為日間場景，時間及地點調整作用在目鏡，未加入全島晝夜或天氣。
- 首次開鏡選赤道、經度 0°、當日 UTC 21 時。使用海平面地平座標，支援 2000 到 2099 年。冰島採雷克雅維克。兩極以選定經線的極限方向顯示。不請求裝置定位。方位從北往東量。幾何星位未計大氣折射、山脈、天氣和光害。白天天色與星圖可切換。
- [Astronomy Engine、HYG、NASA 與 Gaia 來源及授權](../../vendor/ASTRONOMY-SOURCES.txt)。太陽、月球和五顆肉眼行星按經緯度與 UTC 計算，月相亮面依月球與太陽的相對方向旋轉。小相位圖採右側月盈的慣例。HYG 4.1 恆星依自行與日期旋轉到當地天空，廣角 1,839 顆，放大補到 5,070 顆。88 個天區由 IAU 界線判別，另有 24 組星座辨識連線。北極星不在北天極正中央，赤道偶爾也看不到它。
- 基地、入口、地面占地和步道定在 `city/architecture/sites.js`。儀器、南北端點和碰撞使用 `sky-plan.js`，造型和七個停點在 `sky-studio.js`。經過圖書館的轉折與道路銜接仍是 `visits.js` 及 `district-world.js` 的人工設定。調整基地後須重驗路口、鋪面、高程、視線與碰撞。
- 第 9 批回訪加上廣場校園入口，將 E／F 移出文字範圍，調整觀察面板和下一步的相對位置，分離站點提示的色條與正文。圖書館戶外閱覽角改用獨立木平台、遮棚和標示。到站等待時顯示地名和載入提示，連續步行時保留街景。博物館離場回到外部前庭，畫面標明門口外與回廣場方向。

### 維護及驗收

可編輯的目鏡程式在 `city/taiwan-sky.js`、`taiwan-sky-view.js`、`sky-figures.js`、`sky-painter.js`、`sky-frame.js` 與 `space-study.js`。舊模組路徑保留。改完執行 `node checks/island/sky-assets.mjs` 重建目鏡模組與星表。可用環境變數 ESBUILD 指向 esbuild 0.25.12。顯示模型共用一個球體，僅在進入既有教學時載入所需 WebP 表面，離開釋放材質。使用 `node checks/island/solar-assets.mjs` 從完整 NASA GLB 重新投影，需 ImageMagick。兩個資產命令加 `--check` 可驗再現性。

```sh
node checks/island/sky.mjs
node checks/island/campus.mjs
# 選用的獨立比對需 PyEphem 4.2
python checks/island/sky_ephemeris.py
# Chromium 和 Playwright。可加 --url 指向正式站的完整 knowledge-city.html
python checks/island/campus_recheck.py --width 390 --captures /tmp/island-campus
python checks/island/observatory.py --width 390 --out /tmp/island-sky
python checks/island/observatory.py --width 320 --only rotate --out /tmp/island-rotate
python checks/island/observatory.py --width 1920 --only links --out /tmp/island-desktop
```

[本機往返事件](proof/10-meridian-memory.json)和[本機量測摘要](proof/10-budget.json)是 Chromium 390 × 844、DPR 2 模擬。瀏覽器 Resource Timing 的 encodedBodySize 計回應主體，不含標頭，不把快取重讀重複列入傳輸。觀月台入場、目鏡及放大合計也以單區 96 KiB 為限。另列主動切換的既有教學。記憶體檢查包含共用底景、遠景、近景、目鏡星表與畫布、教學模型、分段建造及解碼的估計暫存。此估算與 JS 堆、作業系統 RSS 可能重疊，不能相加。沒有實體手機讀值。

靜態頁頁尾指向程式版本。先提交測過的程式，再用 `python checks/island/stamp.py --write` 在乾淨工作樹產生版本連結，另提交只含頁尾的部署版。同版重驗後才發布。執行 `python checks/island/stamp.py` 可比對目前網站與連結的版本是否只相差頁尾。

## 第 11 批　從島嶼走到發射場，升到太空站

從 [太空中心](../../knowledge-city.html?place=spaceport) 入場。在地圖找「航太探索」，或在觀月台打開「觀察」選「步行到太空中心」。入口的「前往登艙」會沿現場走道經過大廳，再到登艙塔。用「下一步」或 F 可改走七站導覽。用「互動」或 E 試試設備。

| 位置 | 動作 | 可觀察的變化 |
| --- | --- | --- |
| 任務控制室 | 比對兩個高度 | 先找離地 100 公里的卡門線，再找約 400 公里的軌道 |
| 太空衣架 | 檢查通話 | 看地面端文字回覆和耳機訊號 |
| 返回艙剖面 | 試看舷窗 | 比較座椅、艙壁和弧形地平線的位置 |
| 發射場 | 抬頭看橘塔 | 比對登艙橋與上方的乘員艙 |
| 第一節模型 | 展開、收起支腳 | 找到另行回收的部位 |
| 登艙電梯 | 上樓、開始倒數 | 經過棧橋，從舷窗認出大廳。升空後可拖動視角 |
| 回到塔下 | 走回太空中心門口 | 接回原本的步行路線，或直接從塔下開「觀察」步行回觀月台 |

升空途中可暫停、加速、切換舷窗、快轉到下一站或返航。到站後請按「停靠太空站」與「到觀景窗」。在視野中央開關水平直線，看地球邊緣如何往左右兩側彎下。拖曳後按「對準地平線」，可直接回正並顯示直線。途中可按「跟隨」復原視角。Esc 離開任務，左上角可直接回廣場。3D 失效時顯示有標記的平面圖，星表無法下載時保留實際缺星狀態。

### 比例、參考與位置

- 原創模型「潮汐一號」採用[阿波羅任務](https://www.nasa.gov/mission/apollo-11/)的分節、載人與返回架構。可對照 NASA 的[登艙塔](https://images.nasa.gov/details/S69-27915)、[任務控制室](https://images.nasa.gov/details/KSC-20170606-PH_SWW01_0002)和[回收第一節](https://images.nasa.gov/details/KSC-20240130-PH-KLS01_0111)。站體參考 ESA [軌道高度](https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/International_Space_Station/Where_is_the_International_Space_Station)與[觀景窗](https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/International_Space_Station/Cupola)。照片僅供比對。島上的位置、外觀、內裝和通行範圍都是教學設計。
- [卡門線和大氣層](https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/)、[為什麼天空是藍色的](https://spaceplace.nasa.gov/blue-sky/en/)與[衛星軌道](https://spaceplace.nasa.gov/orbits/en/)可在手冊查閱。飛行時間、動線、模型比例與天氣經過簡化，第一節的獨立回收只展示分離與地面支腳操作。高度表使用公里，地球平均半徑採 6,371 公里。地平線俯角由球面相切關係求出。400 公里處約 19.8°。
- 觀月台上次的 UTC 和經緯度只留在本頁記憶體。兩處使用相同的 Astronomy Engine 和 HYG 4.1。飛行時以出發地上空作垂直比較，依時間及高度更新日月和恆星方向。圖面採白天曝光，星點加亮，雲層與光照為示意。地球貼圖來自站上既有的 `assets/space/orbit/earth.webp`。
- `architecture/sites.js` 的 `spaceCentre` 依附觀月台，管理腹地、入口、屋頂、塔座、展示位置及著陸點。`port-plan.js` 提供現場設備、碰撞、操作範圍與步行節點。`visits.js` 以觀月台的區域座標避開望遠鏡，再串接兩端的步行節點。地下捷運與地面街區分層判定。調整相對方位時須連同地勢和兩地之間的轉折點複驗。塔內高度、艙體造型、門洞細節、鏡頭偏移、站體和飛行分鏡仍由模型及程式決定。
- 廣場不下載任務模組。太空中心近景按街區載入，登艙才取用飛行程式、樣式、地球圖和星表。使用同一個 WebGL 畫布，借用發射場幾何。離開任務會歸還模型、還原渲染設定，釋放目標緩衝、貼圖和軌道物件。離開街區才卸載地面設備。靜態模組與瀏覽器 HTTP 快取不計入 24 MiB 活躍場景上限。
- 量測分開記錄回應本文、場景資產估計值、WebGL 配置、JS 堆與 Linux 繪圖程序 RSS。場景上限含基礎場景、遠近模型、建造暫存、星表及飛行離屏緩衝。瀏覽器基礎開銷、驅動與螢幕合成不在這個上限內。390 × 844 是 Chromium 觸控模擬，實體手機另驗。

### 重跑

```sh
# ESBUILD 指向 esbuild 0.25.12。要重建時省略 --check
node checks/island/sky-assets.mjs --check
node checks/island/flight-assets.mjs --check
node checks/island/spaceport.mjs
node checks/island/journey.mjs
python checks/island/flight.py --width 390 --out /tmp/island-flight
python checks/island/flight.py --width 320 --only tour --out /tmp/island-flight
# 逐幀檢查落地後切回塔下時，有沒有出現只有按鈕和黑底的畫面
python checks/island/flight.py --width 390 --only handoff --out /tmp/island-flight
python checks/island/flight.py --width 1920 --only tour --out /tmp/island-flight
# 加 --url 和完整 knowledge-city.html 網址可測正式站
```


[本機預算紀錄](proof/11-budget.json)與[三趟往返事件](proof/11-flight-memory.json)取自 390 × 844 模擬。正式站部署後重新開啟冷快取量測，兩組數字分開保留。

### 第 11 批回訪　看清月台方向與步行進度

- 在廣場按「M2 校園站」。地面走到學校與下樓往月台仍是兩條路。「下樓進月台 1/2」穿過藍色校門，「下樓進月台 2/2」沿原樓梯到 B1。各站原有回饋保留。
- 自動步行時，路線名稱、進度條和百分比取代路過地點的提示。百分比以這一段在地面的折線長度為分母，只計入通過碰撞檢查的位移。最後轉身時最多顯示 99%，到站換成觀察回饋。可按 F 或「停下來」中止。下次從當下位置重新計算。螢幕閱讀器接收地點和提示，不會逐幀朗讀百分比。
- 在校門、地下月台、博物館內外，同時讀現況和下一步。列車停靠時，第二句從候車更新為上車。窄螢幕可以換行。橫放後退出全螢幕會檢查視野和提示是否都在畫面內。從舊連結進站時也會檢查。
- 在觀月台目鏡展開「怎麼讀星圖與資料來源」，查看方位角、高度角、赤緯的用法。觸控模擬先滑到說明標題再點開，確認第一個詞條在固定標題下方，繼續往下讀完三則，過程不必反向滑動。天文計算、原實驗 ID 和資料庫不變。
- 東窗碰撞複測改從內外各長按三次，取樣每一幀和放鍵後的站位，距玻璃中心應至少 0.26 個場景單位。幀間隔會改變最後一步長度，無須把人吸附到固定座標。門洞仍能雙向通過。

```sh
node checks/island/footsteps.mjs
python checks/island/wayfinding.py --out /tmp/island-walk
python checks/island/wayfinding.py --direct --out /tmp/island-door --sizes 320x568 568x320 390x844 844x390 1366x768 1920x959
python checks/island/flight.py --only perimeter --width 390 --out /tmp/island-glass
```

兩個瀏覽器測試都可加 `--url` 和完整的 `knowledge-city.html` 網址。紀錄使用 Chromium 視窗和觸控模擬，不代替實機。

## 第 12 批　太空站到月球

[完整路線、比例與重跑方式](lunar.md)涵蓋觀景窗換乘、地月通話、遮蔽失聯、登月回望、原路返航及三趟資源量測。

## 第 13 批　觀月台的太陽系模型

從觀月台入口靠左走到黃銅桌，點桌面或按 E。也可以從「觀察」選「操作太陽系模型」。[模型比例、天文比對、走法與量測](orrery.md)涵蓋八大行星、土星環、自轉軸、同頁閱讀和觀測時間接到太空旅程。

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
| `metroLine` → `metro-plan.js`、`openings.js`、`metro-studio.js` | 兩組入口、軸向、步數、樓層高度、天井切口、碰撞、地圖、導覽與月台使用同一組站點。車廂、車門和候車框在 B1 | 站內設備、轉角和欄杆按現有月台配置。大幅移站需重接外部步道並檢查地面交界 |
| `stationSite` → `station-line.js`、`island-station.js`、`station-studio.js` | 站房和線路共用位置、朝向、縮放。直線、彎道中心、半徑和軌道里程決定車身、車門、駕駛視角、近景範圍和體育館站位置 | 頂棚曲線、柱距、票口和通廊依站房設計。改半徑或站距須重驗掃過範圍、體育館步道和車身淨空 |
| `busLine`、`shopTransfer` → `shuttle-plan.js`、`shuttle.js`、`visits.js` | 三站的站牌、候車點、停靠、車身、座位、地圖和支線隨整線移動。步行轉乘端點和紫箭頭讀取兩端入口，車站前各抵達方式共用同一組座標與朝向 | 車道轉彎、站亭裝置、街口與人行道寬度依現有街廓配置。移路後要重驗直通路徑 |
| `places.js` 的 `doors` → `world.js`、`campus-room.js` | 門的位置、占地、朝向、可走寬度、拾取和進出座標共用。館內用獨立座標，實驗桌、展臺及相機無須跟著搬 | 廣場鋪面、長椅、門面造型、室內尺寸及展品配置仍按館設計。入口移位後須檢查外部動線與視角 |

`placement.mjs` 在載入時改街段、十三組建築和交通設施、書店櫃台、取號機、模型桌、派勤桌、提籃架、水果攤、航空報到台、舵輪、醫院、農圃、兩座教學館和兩站設備的設定，再用原圖的地圖入口、位置、樓梯、車輛和每一個停靠點驗證。交通部分會獨立移動三條線，在兩端分別檢查轉乘步道，全程使用新入口及同一套通行規則。導覽用可達性搜尋選路，每個線段都走一般碰撞判定。沒有以瞬移跳過牆面。

## 預算與量測

| 項目 | 上限 | 計法 |
| --- | ---: | --- |
| 冷啟動廣場 | 896 KiB | 同源 HTML 及首次請求的回應主體，文字使用 gzip 等級 6 |
| 單區冷載入 | 96 KiB | 從廣場進區後新增的全部回應，含尚未快取的共用模組 |
| 單區解壓大小 | 320 KiB | 同批請求的 decodedBodySize |
| 單區模型及跨區全程的場景合計 | 24 MiB | 共用基礎模型、模板、周邊舊景、遠景、唯一近景及建造暫存。任一超過就驗收失敗 |

1. 使用玩家到實際占地的距離。在兩個建築間，下一棟比目前這棟近超過 0.78 個島上單位才交接。無接手建築時，一般建築在 8.4 內載入，走到 10.45 外就釋放。市場深巷距離較短，為 4.35 與 6.40。兩座教學館為 4.12 與 6.17。捷運為 3.36 與 5.41。知識島嶼站為 5.6 與 7.65，接駁為 0.31 與 2.36，走到站牌優先接手。市場入口通道、商場和教學館的門前有優先切換區，避免走到門口仍載入對面建築。回廣場也直接回收。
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
node checks/island/station.mjs
node checks/island/rooms.mjs
node checks/island/shuttle.mjs
python checks/island/station.py --width 390
python checks/island/station.py --width 390 --software --only tour
python checks/island/shuttle.py --width 390
python checks/island/shuttle.py --width 390 --recovery
python checks/island/shuttle.py --width 390 --reverse
python checks/island/atlas.py --width 390
python checks/island/atlas.py --width 390 --software
python checks/island/visitor.py --width 390 --captures /tmp/island-visits
python checks/island/visitor.py --width 320
python checks/island/visitor.py --width 1280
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
python checks/island/crossings.py --route station --cycles 3 --width 390 --dpr 2 --proof /tmp/station.json
python checks/island/crossings.py --route shuttle --cycles 3 --width 390 --dpr 2 --proof /tmp/shuttle.json
python checks/island/metro.py --width 390
python checks/island/metro.py --width 320 --recovery
python checks/island/metro.py --width 390 --software
python checks/island/gallery.py --width 390 --extra
python checks/island/gallery.py --width 320 --recovery
python checks/island/entry.py
python checks/island/rooms.py --width 390
python checks/island/rooms.py --width 390 --street
python checks/island/rooms.py --width 390 --links
python checks/island/rooms.py --width 390 --software
python checks/island/rooms.py --width 390 --recovery
python checks/island/rooms.py --width 390 --flat
python checks/island/interchange.py --width 390
python checks/island/interchange.py --width 390 --bookmarks
python checks/island/interchange.py --width 390 --through --proof /tmp/interchange.json
python checks/island/health.py --width 390
python checks/island/health.py --width 1280 --early-frame
python checks/island/health.py --width 390 --extra
python checks/island/field.py --smoke --width 320 --dpr 1
python checks/island/field.py --route transport
python checks/island/field.py --route gallery
python checks/island/field.py --route metro
python checks/island/field.py --route station
python checks/island/field.py --route shuttle
node checks/island/campus.mjs
python checks/island/campus.py --width 390 --captures /tmp/island-campus --proof /tmp/campus.json
python checks/island/campus.py --width 320
python checks/island/campus.py --width 1280
python checks/island/campus_access.py --width 390 --captures /tmp/island-access
python checks/island/campus_access.py --width 320
python checks/island/campus_access.py --width 1280
python checks/island/field.py --route campus
python checks/island/report.py HEAD^ HEAD --budget /tmp/island-budget.log --proof /tmp/health.json
```

- `report.py` 從 Git 的共同祖先比較已提交檔案，將網站和驗收用檔案分開計算。總大小是該批變動檔案在分支上的大小，另列淨增量。更換批次時換成該批基底和送驗版提交。送出前可用 `python checks/island/report.py HEAD --staged --budget /tmp/island-budget.log --proof /tmp/health.json --record /tmp/04-budget.json` 從暫存區輸出。量測須和送驗程式同版，單獨存的紀錄只算網站檔案，不把驗收檔案算進自己。
- 靜態路線測試逐段加密取樣，另測牆、樓梯、電梯、捲門、車身、三車左右轉與資源處置。另測匯入及興建途中來回切換、交界往返與拒絕超額模型。
- 各區各用全新瀏覽器環境，往返廣場三次。記錄傳輸、模型記憶體、畫面位移和 WebGL 資源的配置與刪除。重訪不應重新抓模型，回廣場後緩衝數應穩定。跨區測試從消防局室內出發，走過實際街道路面進入商場，再走回消防局室內。第二批從市民資訊廳走進消防局、購物中心、鄰里市場後循原路返回。中途不開地圖。
- 雲端瀏覽器使用 Chromium 軟體 WebGL。桌機鍵盤、窄屏觸控均為視窗模擬。另停用 WebGL 測 CPU 繪圖。故障測試包含匯入失敗、重試、快速離開、WebGL 中斷與圖文觀察、原入口、觀察後回位、橫向窄高和飛行。

### 390 px 實機

`field.py` 用 Chromium 模擬視窗複驗現場驗收工具，會測試取消與還原，輸出保持 `physicalDevice: null`。

開啟同一版本的 [消防局與商場](phone.html)、[警察局到市場](phone.html?route=civic)、[航廈到棧橋](phone.html?route=transport)、[醫院到番茄田](phone.html?route=health)、[電力教學站到晶圓學習館](phone.html?route=gallery)、[走到車站搭捷運往返](phone.html?route=metro)、[島內線與接駁站](phone.html?route=station)、[接駁到商場再步行](phone.html?route=shuttle) 或 [校園站經三館到體育館站](phone.html?route=campus)，保持直向，點「開始實走」。測試使用原島的畫布、鍵盤事件與碰撞，量三次往返及移動期的動畫幀間隔。紀錄只留在當前頁面，可複製。幀間隔會包含取樣開銷，無法取得的資料保留 null。另以手指實際操作設備與導覽，記下型號、系統、瀏覽器、觸控遮擋或頓挫。尺寸和像素比無法證明裝置類型。此測試頁不會被島嶼首頁載入。

### 第 11 批回訪　從廣場搭火箭

- 首屏「M2 校園站」旁有「太空中心」。保持原三站新手路線、地圖和舊網址。點「前往登艙」可從門口直接進電梯，也可按原有教學動線走進任務控制室。
- 高度下方的細條顯示當前一段經過的時間比例，右側是按播放速度估算的剩餘秒數。跳站從當下重新計算。暫停時秒數不變，抵達時收起。這是教學動畫的播放秒數。飛行手冊另說明哪些高度有依據，哪些尺寸採示意比例。
- 在「說明」展開飛行用語，能讀到卡門線、棧橋、乘員艙、對接口、返回艙、回收支腳。關閉仍在同一段。按跳站抵達 100 km 可停下看卡門線，之後繼續升空、停靠、返航，回登艙塔再走回大廳。
- 首屏與操作測試可傳完整 `--url` 到正式頁。其餘載入、全程與往返採用上方第 11 批的 `flight.py`。

```sh
node checks/island/flight-assets.mjs --check
node checks/island/journey.mjs
python checks/island/flight_brief.py --out /tmp/island-clock
python checks/island/flight_brief.py --entry-only --sizes 360x740 366x713 375x667 844x390 1366x768 --out /tmp/island-first
```

## 太空站外觀與艙內參觀

從[太空中心](../../knowledge-city.html?place=spaceport)選「前往登艙」。要看對接過程，可由「跳站」到「400 km」，切至「艙內第一人稱」再按「停靠太空站」。也可以直接跳至「停靠」。

- 按「進入太空站參觀」。沿青綠線直走到觀景艙，沿黃線右轉到微重力實驗艙。使用 WASD／方向鍵、Q／E 轉身、拖曳視線或按住螢幕方向鍵。H 或取景框按鈕可收起下方導覽。
- 「看向設備」和「看向地球」只改取景。兩項實驗沿用 `station-experiments.js`。操作時從原地看向相應設備，關閉便恢復視線。本趟重開實驗保留滑桿，重新釋放小球可歸零。觀測窗外是停靠時的 400 km 景象，觀測實驗的高度與時間滑桿只控制原圖解。
- Esc 依序關閉實驗、退出參觀。停靠時還能走原本的「到觀景窗」、對照地平線、飛向月球或返航。3D 無法繪製時，文字備援仍可操作兩項實驗。

### 場景與生命週期

這是知識島嶼的原創教學模型。外觀以 [NASA 太空站結構](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/)的桁架、供電與散熱分工為參考。實驗架與七面窗分別參考 [Destiny](https://www.nasa.gov/international-space-station/destiny-laboratory-module/) 及 [ESA Cupola](https://www.esa.int/articles/cupola)。艙內為步行放大，與外部航行使用不同示意比例，步行僅為操作方式。未匯入太空機構照片或模型。

- `city/flight/orbital-station.js` 產生外部構件。登艙時隨任務載入，廣場與太空中心門口都不需要。近地街景的暫存畫面在高空釋放，返航才重建。
- `station-interior.js` 的 `deckPlan` 集中眼高、入口、可走範圍、實驗觸發界線與取景目標。調整牆、窗、設備實體造型時也應查驗通行範圍。模型、導引與局部樣式由 `station-tour.js` 打包，點參觀才載入。實驗模組在首次操作時取用。
- 重用飛行畫布、天空、星表與太陽能翼的幾何和材質。參觀時暫停飛行時鐘，只有輸入、重排或實驗更新時繪製。退艙先分離借用的翼，再釋放本艙的網格、標牌圖集、事件與排程，還原停靠視角。
- 預算分別檢查廣場冷載 896 KiB、太空中心加登艙 96 KiB、入艙加實驗 96 KiB，單區解碼上限 320 KiB。24 MiB 是含場景基底、街區、建造暫存與圖形資產的島內估算上限。瀏覽器總用量與實機幀率需另測。

### 驗收

```sh
# 重建時移除 --check，使用 esbuild 0.25.12
node checks/island/flight-assets.mjs --check
node checks/island/orbital-station.mjs
node checks/island/journey.mjs
node checks/island/lunar.mjs
node checks/island/spaceport.mjs

# Chromium 觸控模擬和桌面鍵盤。加 --url <knowledge-city.html 完整網址> 可複驗部署
python checks/island/station_deck.py --width 390 --out /tmp/island-station-touch
python checks/island/station_deck.py --width 320 --out /tmp/island-station-close
python checks/island/station_deck.py --width 1440 --out /tmp/island-station-keys
python checks/island/station_deck.py --width 390 --only memory --cycles 3 --out /tmp/island-station-budget

# 本機模擬載入失敗、取消、重試、繪圖環境失效和文字備援
python checks/island/station_deck.py --width 390 --only resilience --out /tmp/island-station-recovery
```

另以 [既有三寬驗收](station-visitor-qa.mjs) 獨立檢查升空、視角、停靠、實驗、月球航段與回島。傳輸採新瀏覽器環境的 `encodedBodySize`，以 `transferSize` 辨識快取命中。請把正式站與本機伺服器的數值分開記錄。

### 島嶼顯示與首屏載入

從頁首或地圖的「顯示」開啟設定。瀏覽器只在按下時取得 `city/display-tools.js`。輕量與省電共用較小的繪圖緩衝區，省電另限制連續場景更新上限。各場景保留自己的時鐘，不覆寫全站的動畫函式。視角切換與尺寸改變需要立即補繪，靜止時則停止循環。FPS 是場景繪製頻率，無法推算螢幕更新率或硬體耗電量。

`knowledge-city.html` 的 import map 將原有匯入指向縮小檔。改動街區繪製、太空中心、顯示設定或島嶼樣式後，使用 esbuild 0.25.12 執行對應的建置指令，重建時移除 `--check`。保留可讀原始檔與產物，並更新島頁對應的版本參數。人體共用檢視器只在島嶼傳入繪製時鐘時啟用節流。

```sh
node checks/island/street-assets.mjs --check
node checks/island/flight-assets.mjs --check
node checks/island/sky-assets.mjs --check
node checks/island/frame-clock.mjs

# 可加入 --url 與正式頁完整網址。手機尺寸為 Chromium 觸控模擬。
python checks/island/display.py --width 390 --trip --studies --out /tmp/island-display
python checks/island/display.py --width 320 --trip --out /tmp/island-small
python checks/island/display.py --width 1280 --trip --out /tmp/island-desktop

# 單獨延遲街景模組，檢查暖身選項與視野位置。結果不計入正常載入數字。
python checks/island/display.py --width 390 --wait --out /tmp/island-slow
```

### 飛行暫停時的 WebKit 畫面

自動畫質遇到慢幀時，只縮小街景和天空的離屏緩衝，讓座艙、太空站、儀表沿用主畫布。抵達時釋放天空的暫存貼圖並再繪一次停下的讀值。輕量、省電模式進入航程時就使用較小畫布。手動切模式和改變視窗大小仍可改變主畫布尺寸。

`python checks/island/flight_paint.py --plaza --out /tmp/island-hold` 使用 WebKit 觸控模擬，可加 `--url` 指向正式頁。先試字幕和跳站，再從卡門線以兩倍速飛到 400 公里並停靠。每個停點同時檢查剛到站與畫面穩定後的截圖中央像素。用 `--width 390` 改跑 Chromium 觸控模擬。實機須另驗。

月球回程的記憶體測試比對飛行中增加的 WebGL 貼圖位元組與 `weatherBytes`。再按暫停，檢查飛行資產和貼圖已回到登月前靜止時的用量，最後按繼續完成返航。所有暫存都計入既有 24 MiB 上限。

### 街道辨識與兩種地圖

- 從警消街口面向消防局。屋頂上方遠看是火焰，接近到 15 公尺內顯示全名，退到 17 公尺才縮回圖示。浮標會避開較近的屋頂、路線標記與控制鈕。手機最多四個、桌面最多七個。若空間不足，先保留圖示，再讓位給操作。
- 點右上角小地圖可查看附近建築。白箭頭是行走方向，北方朝上，黃色是目前對照的建築。低於 416 px 的短視窗先顯示名稱。進入室內時收起。新手導覽沿用原本的路線圖和距離，圖內附目的地名稱。
- 在 `city/landmarks.js` 用既有 place ID 登記色碼、24 單位線條圖示和建築局部座標。立面安裝點按 x、高度、z、朝向、招牌寬度、屋頂錨點高度排列。名稱取自場館或地區，市場沿用地圖捷徑。移街區仍只改 `architecture/sites.js`。影城留在商場平面內。公車站只加地圖圖示。
- `city/architecture/waymarks.js` 的圖集在瀏覽器產生。24 塊門面招牌共用一張 816 × 308 的 R8 字形遮罩，CPU 251,328 B，WebGL 含各層縮圖 335,003 B。只在廣場基礎資源計一次。立面幾何隨街區釋放，室內 RGB5_A1 圖集仍在換區前釋放。保留近景原有招牌，部分門面加同色徽章。
- 街景從一般畫面切到全螢幕，或從移動回到靜止畫質時，WebGL 畫布尺寸可能改變。改變尺寸後補畫一幀再停。地圖抵達圖書館時，另查門口中央的光線與明暗變化，確認視野已從簡化門面換成開放入口。驗收需安裝 Pillow，檢查街景截圖中央亮度中位數與對比，避免只看到浮標就判定成功。WebKit 版另測停留一秒及退出全螢幕，按鈕以觸控操作，方向鍵用滑鼠按住。
- 高密度觸控 WebKit 保留最後一張繪圖結果，避免停下後仍見舊畫面。靜止時像素比上限從 1.65 調為 1.5，步行仍可降到 0.94。此處保留的是目前畫布，不保留已離開的模型。另從舊連結 `?place=library` 冷啟動，比對中央建築的像素，驗證轉頭時街景跟著轉、轉回時對正入口，並檢查小地圖開關。
- 比較截圖可使用驗收腳本開頭的街口存檔。以同一畫面尺寸、位置、視角和飛行高度重拍，不在正式頁增加測試控制。腳本以既有存檔進站，再用鍵盤或觸控按鈕走近、退後、開合地圖、進圖書館、回廣場。可加 `--url` 和完整網址。手機尺寸皆為瀏覽器觸控模擬。

```sh
node checks/island/street-assets.mjs --check
for width in 1440 390 320; do
  python checks/island/landmarks.py --width "$width" --out /tmp/wayfinding
done
python checks/island/landmarks.py --width 390 --software --out /tmp/wayfinding-software
python checks/island/landmarks.py --width 390 --webkit --out /tmp/wayfinding-webkit
python checks/island/landmarks.py --width 390 --webkit --library-link --out /tmp/wayfinding-link
python checks/island/crossings.py --width 390 --dpr 2 --cycles 1 --route fire --output /tmp/wayfinding-crossing.json
```
