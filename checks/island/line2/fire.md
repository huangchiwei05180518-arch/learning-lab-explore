# 消防局與訓練塔上層

[展品和街屋模型](../../../city/architecture/fire-collection.js)都來自同一份資料。原門、接報臺、車庫、街屋模型、樓梯與備勤室保持原位。街屋是接報室的單座情境模型，四個屋頂是模型的零件。獨立展品放在 `fireWorks`。只在陣列末端新增一筆即可延伸二樓防災展廊。清空陣列時，橋和整條展廊收起，恢復訓練塔背面的窗牆。

每件填入唯一 `id`、`name`、一個短句 `note` 及公尺制 `size`（寬、深、高）。新造型可以直接把相對尺寸寫入 `parts`，格式見[展品資料說明](teaching.md)和 [wing-growth.py](wing-growth.py) 的防火門。地板、兩面牆、採光頂、依長度配置的燈、上下名牌、後窗、展臺及阻擋、觀察位置、可走範圍、屋頂避讓和遠景全部由這份表決定。末端後窗跟著最後一件移動。

連橋接訓練塔的二樓平台，展廊局部座標的正 Z 對應消防局的負 Z。二樓和街道分別判斷通行，檢查展廊下的農場步道與跨院通路。一樓走接報到出勤動線，二樓從上樓停點過橋，看完再由橋回到備勤室和寢室，原梯下樓。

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

地圖選「消防局」後逐站走入，切換供水示範和車庫捲門，從訓練塔樓梯到二樓。每版走到後窗後嘗試繼續前進，再轉身回原梯。只在測試副本增減一件，核對入口、各原展臺、既有引導及碰撞。車庫門楣測試另看 [fire-profile.mjs](../fire-profile.mjs)。
