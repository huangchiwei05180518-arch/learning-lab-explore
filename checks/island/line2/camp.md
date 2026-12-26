# 軍營展示區的兩間民用展室

只在 [camp-collection.js](../../../city/architecture/camp-collection.js) 末尾追加一筆資料。兩間展室可以單獨延長。每筆的 `room` 指定展室，`id` 全表唯一，`title` 和 `note` 是展牌和導覽，`size` 依序是沿牆寬度、深度、高度。沿牆取展品或最短展牌所需寬度，兩端合計留 0.72 公尺給展臺外緣與分隔。這段長度同時用於牆、屋頂、燈和地板。最後一段直接封牆，後方是室外植栽。空清單不會產生展室。

可指定既有 `model`，或用 `parts` 描述新模型。每塊寫成 `[色值, x, y, z, 寬, 高, 深]`。各軸和尺寸按模型寬高深的比例表示，原點在展臺頂面中心。可用 `seat:true` 在對側加長椅。附加範例見 [camp-growth.py](camp-growth.py)。新展件不必修改教學任務、建物或生成檔。

## 重現

在原始碼根目錄使用 Node 22.15 以上、Chromium 和 Python Playwright。建議在只含島嶼程式及其測試的稀疏工作目錄操作。以下會複製兩份目錄至系統暫存區。

```bash
set -eu
export A="$(mktemp -d)" PYTHONPATH=checks/island PYTHONDONTWRITEBYTECODE=1
source_dir="$PWD"
h="$source_dir/checks/island/line2"
node checks/island/camp-growth.mjs
node checks/island/camp-growth.mjs --deep
python "$h/camp-growth.py" "$A/append" "$A/grown" "$A/removed"
for role in base grown removed
do
  cd "$source_dir"
  if test "$role" != base
  then
    cd "$A/$role"
  fi
  node checks/island/camp-growth.mjs
  bash "$h/run.sh" camp "$role" camp-after 320 390 1280
  python "$h/section.py" camp "$A/camp/section-$role"
done
cd "$source_dir"
```

每次都從廣場開地圖到園區入口，再逐站走入兩室。到後窗後自行向前走，確認角色被最終牆面擋住，轉身回到中庭。剖面檢查會核對三組相機參數及撤展後 PNG 雜湊。另可從修前版本 `7652c9b` 使用本版腳本執行 `bash "$h/run.sh" camp before camp-before 320 390 1280`。
