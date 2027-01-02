# 消防局與訓練塔上層

[器材和街屋模型](../../../city/architecture/fire-collection.js)都來自同一份資料。原門、接報臺、車庫、樓梯與備勤室保持原位。交班臺、操作範圍和阻擋由 `radioDesk` 決定。街屋的四個屋頂放在演練桌上，是隊員討論路線用的縮尺模型，位置在水帶接口對面。走過連橋，看水帶接口，轉身找街屋出口，按 E 核對。下樓回值勤室，找空座、放回無線電、確認 2/3 變為 3/3，取下可重試。器材放在 `fireWorks`，窗下的長椅和茶水櫃放在 `crewFurniture`。只在 `fireWorks` 末端新增一筆即可延伸二樓的訓練器材室，新的一件預設放在工作桌上，加 `mount:'floor'` 改成落地。清空陣列時，橋和整間房收起，恢復訓練塔背面的窗牆。

每件填入唯一 `id`、`name`、一個短句 `note` 及公尺制 `size`（寬、深、高）。新造型可以直接把相對尺寸寫入 `parts`，格式見[展品資料說明](teaching.md)和 [wing-growth.py](wing-growth.py) 的防火門。地板、兩面牆、每段一扇窗、依長度配置的燈、小名牌、後窗、工作桌及阻擋、觀察位置、可走範圍、屋頂避讓和遠景全部由這份表決定。末端後窗跟著最後一件移動。

參考 [Jiřčany 消防站的平面及室內照片](https://www.archdaily.com/1025825/jircany-fire-station-soa-architekti)（SOA architekti，攝影 Alex Shoots Buildings）。沿用車道與整備區並排分流，木色工作臺配深色金屬收納櫃。二樓陳設、尺寸和操作是島上設計。共用的房間樣板和套用方式見 [workroom.md](workroom.md)。

連橋接訓練塔的二樓平台，器材室局部座標的正 Z 對應消防局的負 Z。二樓和街道分別判斷通行，檢查器材室下的農場步道與跨院通路。一樓走接報到出勤動線，二樓從上樓停點過橋，看完再由橋回到備勤室和寢室，原梯下樓。

## 重現

使用 Node 22.15 以上、Python、Playwright、Chromium，由專案根目錄開始。腳本在兩份獨立副本增展與撤展，宣告成功前會核對只曾變更展品資料，撤展後所有輸入檔案與四個相機畫面全部還原。

```bash
set -eu
export A="$(mktemp -d)" PYTHONDONTWRITEBYTECODE=1
repo="$PWD"
check="$repo/checks/island/line2"
python "$check/wing-growth.py" fire "$A/receipt" "$A/expanded" "$A/restored"
node checks/island/drill-growth.mjs --empty
node checks/island/drill-growth.mjs --deep
node checks/island/placement.mjs
node checks/island/fire-profile.mjs
for pair in "$repo:base" "$A/expanded:grown" "$A/restored:removed"
do
  cd "${pair%:*}"
  export PYTHONPATH="$PWD/checks/island"
  node checks/island/drill-growth.mjs
  node checks/island/street-assets.mjs --check
  python "$check/section.py" fire "$A/fire/section-${pair#*:}"
  bash "$check/run.sh" fire "${pair#*:}" fire-drill 320 390 1280
done
cd "$repo"
```

地圖選「消防局」後逐站走入，切換供水示範和車庫捲門，從訓練塔樓梯到二樓。每版走到後窗後嘗試繼續前進，再轉身回原梯。只在測試副本增減一件，核對入口、各件原有器材、既有引導及碰撞。車庫門楣測試另看 [fire-profile.mjs](../fire-profile.mjs)。
