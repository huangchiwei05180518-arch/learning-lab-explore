# 知識島嶼總平面與共同配置規則

[互動總平面](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html) · [施工 Skill 正本](../../../.agents/skills/knowledge-island-spatial-planning/SKILL.md) · [遊戲入口](https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html)

**要搬動場館，先查它的地點 ID，再改既有來源。** 圖面由原程式產生。地點索引可搜名稱、別名或 ID，點場館可看開口、占地分件、相鄰連線、近景歸屬與來源檔。手機點底部地名展開。遊戲不載入工程圖，下載單檔 `island-plan.html` 也能離線縮放和查詢。到島上實走或開啟來源需要連線。

[Z01 分段施工、圖面與驗收](z01.md) · [試走圖層](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#ground//z01)

## 從一條街讀起

| 在哪裡看 | 要核對什麼 |
| --- | --- |
| [服飾店](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#ground/clothing-shop/near) → [鄰里市場](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#ground/market/near) | 調整街角前先看沿街接近區與近景切換。兩處共用部分教材，各有自己的落點、辨識與近景。站在市場入口要讀到市場。 |
| [市中心站](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#basement/metro-centre) → [校園站](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#basement/metro-campus) | 由地面經樓梯到 B1，候車後進車廂。到站走回地面。相同 X、Z 之上的太空中心、觀月台與地下月台各自判定。 |
| [影城](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#upper/cinema) · [消防訓練塔](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#upper/fire-station) · [上層跑道](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#upper/sports) | 查樓梯、標高與上層可通行範圍。影城保留在商場。塔樓步道和跑道不重複計作地面占地。 |
| [屋頂](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#roof) → [空中抬升 12 公尺](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#air//12) | 看飛行避障上界與選定抬升量的判定。另驗起降、移動相機及車輛通道。 |
| [海面到深海](https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html#ground/ecosystem-ocean/network) | 生態地點以觀察落點與步道連接。到海床再折返，沒開「場景資料」就不該請求封面。 |

## 先在哪個檔案動手

相對於倉庫根目錄查找下表各檔案。入口、室內門檻、交通月台和導覽目的地可能位於不同位置。保留各自的功能，避免拿一個點代替整棟的幾何。

| 事項 | 已共用的資料與使用方式 |
| --- | --- |
| 位置與朝向 | [sites.js](../../../city/architecture/sites.js) 的 `defineSite`、`siteFor`、`entrances`、`footprint`、`zones`。以場館 `world`、`local`、`pose` 做正反轉換。子場館沿用街區的原點、旋轉、比例，不再手搬模型頂點。 |
| 廣場與三館 | [places.js](../../../city/places.js) 的 `plazaStart`、`doors`、`outsideDoor`、`roomStep`。街面只投影門樓與附翼。獨立室內有自己的座標與展廳，出館回到原門外。保留 `physics-lab` 舊網址映射。 |
| 地名、觀察、圖示 | [districts.js](../../../city/districts.js)、[landmarks.js](../../../city/landmarks.js)、[expansion.js](../../../city/expansion.js) 及 [neighborhood-market.js](../../../city/neighborhood-market.js)。地點名稱與觀察依原 ID 找共用內容。索引別名只幫助找地點，無新增教材或搜尋紀錄。 |
| 已訪與護照 | [first-route.js](../../../city/first-route.js)、[passport-targets.js](../../../city/passport-targets.js)、[passport.js](../../../city/passport.js)。保留實驗 ID 和完成條件。太空站使用 [艙內座標](../../../city/flight/deck-route.js)，從太空中心接入，不在地面另造站體。 |
| 道路、轉乘與鄰接 | [visits.js](../../../city/architecture/visits.js)、[transport-districts.js](../../../city/transport-districts.js)、[station-line.js](../../../city/station-line.js)、[metro-plan.js](../../../city/architecture/metro-plan.js)、[shuttle.js](../../../city/shuttle.js)。保留火車地面跨區、公車路邊接駁、捷運下樓搭乘。 |
| 樓層與分區 | [mall-stairs.js](../../../city/mall-stairs.js)、[fire-plan.js](../../../city/architecture/fire-plan.js)、[sports-integration.mjs](../../../city/sports-integration.mjs) 和 [體育館配置](../../../packages/sports-hall/v2/layout.mjs)。用實際高度、樓梯／電梯、可達面判定。 |
| 地形與水系 | [terrain.js](../../../city/terrain.js) 的地形、海岸、海底和棲地路徑，配合 [district-world.js](../../../city/district-world.js) 的河岸及低水位湖面。 |
| 碰撞與載入 | [walk.js](../../../city/walk.js) 的 `streetStep`、`roofAt`、`flightClear` 和 [blocks.js](../../../city/architecture/blocks.js) 的 `targetAt`、`approachRange` 都由遊戲與製圖共用。載入單位能容納多個地點。室內預載帶取自模組的 `interior.entries`。 |

## 配置與施工

1. **鎖定範圍。** 讀倉庫根目錄 [AGENTS.md](../../../AGENTS.md) 與 Skill。核對工作板、main、正式入口頁尾，記下負責人、檔名、候選前版本。截取現況、入口及至少兩條關鍵相鄰動線。清楚標出要改的區域、樓層、受影響街角和必要留白。其他人有同檔改動時先對齊責任範圍。
2. **轉換一次。** 模型公尺為單位。地面平面是 X、Z，向東 X 增，向南 Z 增，Y 向上。方位角從正北順時針，沿用 [sky-frame.js](../../../city/sky-frame.js)。場館朝向、訪客落點面向分列。地圖顯示世界座標軸上的外框寬深，精確輪廓看分件。核對本地入口轉到世界後可走，反轉可回到同一點。
3. **保留通路。** 分開建物實體、雨遮投影、站前空間、上下層與路側設施。共邊可接合。同場館相接的分件、港區水面上蓋和異層投影分開核對，不把整個前庭畫成實牆。不同場館的同層實體相交要查明原因。新增例外要有 ID、層別、理由和可重現測例。先走入口、轉角、回程，再查招牌視線和車輛轉彎。
4. **沿用構件。** 優先取用 [shell.js](../../../city/architecture/shell.js) 共用幾何、材質，[fixtures.js](../../../city/architecture/fixtures.js) 設備、視角與接點，以及同類場館的門窗、梯道、遮棚、招牌。保留地標輪廓。小型展項沿用既有插槽。室內詳細模型在接近門口時預載，離開釋放。
5. **重建與實走。** 在原來源調整，再產圖。局部工程走改動區、受影響鄰區及返回。動到碰撞、樓層、共用地圖或載入則補跨區、跨層及往返測試。取同角度與寬度的前後證據。進出要連續，不能穿牆、跳切或黑屏。請非作者在固定候選三寬複驗。確認部署、正式頁尾和檔案後才回填最新一行。

## 圖面能證明什麼

- 地面檢查可切換 **步行碰撞、近景載入、留白初篩、步行連線**。網格是格心取樣。地表、屋頂、近景及飛行間隔 0.5 m，捷運和展廊 0.1 m，跑道 0.25 m，地形 1 m。狹縫、邊界和門後動線仍以原判斷和實走為準。
- 步行網保留既有導覽折點。補充路段用地面取樣找轉折，再以每步不超過 0.08 m 雙向驗證。標示距離為平面折線長，未計可動公車、等車時間和各館的室內動線。選「看中央廣場步行連線」顯示這張網上的最短連線，沒有改動遊戲導航。
- 載入圖是無前區、無車、地面向北時的首次選擇。點落點可另查原始面向下的首選。已載入區保留、導覽、室內與交通中的優先順序由原引擎決定。個別接近範圍與預載入口可能重疊。
- 屋頂圖為飛行避障判定上界，向上取至 0.1 m。空中圖依五個抬升量和原眼高計算通行。真實屋面、飛行中鏡頭平滑與降落條件另驗。
- **待核** 包含未單列開口的邊界、棲地詳細範圍、室內各房間的完整剖面、車輛實際掃掠與未登記設施。留白初篩只取已知城區，避開已知占地、道路、交通、近入口帶、設施與步行網，四周保留 2 m 取樣緩衝。橘色待核範圍不能當成可建用地。
- 舊模組仍各自保有局部門寬、路緣、視角和家具等常數。部分館使用專屬碰撞函式。圖面的 [來源轉接](source.mjs)、分組、別名與取景預設只做讀取和顯示。搬動時先查這些專屬檔，再看 [幾何抽驗](audit.mjs) 與移動測例。不要為一致性搬遍全島。

## 重建與驗收

從 repo 根目錄使用 Node 22.15 以上。圖面可直接開啟。Python 互動測試另需 Playwright 與 PATH 內的 Chromium。遊戲壓縮檔沿用現有 esbuild 及 [街區驗收說明](../README.md)。

```sh
node checks/island/plan/build.mjs
node checks/island/plan/build.mjs --check
node checks/island/plan/test.mjs
node checks/island/street-assets.mjs --check
node checks/island/placement.mjs
node checks/island/ownership.mjs
node checks/island/routes.mjs
node checks/island/rooms.mjs
node checks/island/metro.mjs
```

`build.mjs` 會檢查 ID、位置反轉、地名、凸多邊形重疊、樓層歸屬、轉乘及步行連通性，並按 Skill 版號生成根目錄的 HTML。若只要驗舊圖是否過期，加 `--check`，不寫檔。測試另含故意錯置的市場歸屬、門口、連線與重疊探針。

```sh
python checks/island/plan/view.py --game --out /tmp/plan-view --width 1280 390 320
python checks/island/plan/walk.py --out /tmp/plan-walk --width 1280 390 320
python checks/island/plan/cover.py --out /tmp/plan-cover --width 390
```

三個腳本可加 `--url https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html --source <頁尾完整提交雜湊>`。地圖測試比對公開檔案位元組，走搜尋、放大、點標籤、樓層切換並進市場。街道測試由服飾店經市場步行至市中心站，下 B1 搭到校園站出地面再回廣場。封面測試把經過、收合與主動閱讀分開記錄。窄版為 Chromium 觸控模擬，實機、Safari 和布丁實走分別註記。

預算由 [resources.js](../../../city/architecture/resources.js) 管理。現值為首載 896 KiB，單區 96 KiB、解碼 320 KiB，場景資源 24 MiB。正式傳輸取 Resource Timing 中實際有網路傳輸的回應本文，另記主動閱讀媒體與回程。峰值讀每次交接的場景記帳，包含建置暫存、已安裝遠近景與共用資源。它不代表整台手機的 RAM、GPU 或 JS 堆。前區要在下一區啟動前釋放。正式數字不可用本地 gzip 估算代替。

## 版本與回填

規則變更先改 Git 的 `.agents/skills/knowledge-island-spatial-planning/SKILL.md` 和規則版號，重建圖面，併入主線後按同版號與 Git 來源提交同步至[原 Notion 頁](https://app.notion.com/p/4437507a362e8170acedf40401dc3627)。再讀回比對。工程批次使用現有 [stamp.py](../stamp.py) 的原始碼提交與頁尾提交，兩者要一起核對。工作板只更新該批最新一行，保留舊證據。
