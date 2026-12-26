# 教學區後展廊

電力教學站和晶圓學習館保留操作課程。設備隨現有課程端點定位，表尾另有獨立的展品清單。展品沒有遊戲關卡或題目。[電力站資料](../../../city/architecture/power-collection.js) 中的 `gridWorks` 和[晶圓館資料](../../../city/architecture/wafer-collection.js) 中的 `waferWorks` 各自從後門連接的展廊向後成長。

- `id` 在館內唯一，`name` 用於牌面和下一步，`note` 是停點的一句導覽。
- `size` 依序為沿牆長度、深度和高度，單位為公尺。配合展臺、兩側色帶和展示照明，深度不超過 1.39、高度不超過 1.68。展段長度取沿牆長度和牌面所需寬度的較大值，再加 0.645 的展臺包邊與分隔。
- 可引用既有 `model` 或直接用 `parts` 定義新模型。不需要註冊到任何建築檔。範例見 [wing-growth.py](wing-growth.py)。每塊是 `[色值,x,y,z,寬,高,深,可選旋轉弧度]`，座標與尺寸以模型本身的大小為單位，原點位於展臺頂面中心。
- 清空清單會撤掉該館後門、連廊和展廊。原有操作區與街道繼續運作。操作區的長度跟著實際設備的最後安裝位置。

## 重現

使用 Node 22.15 以上、Python、Playwright 和 Chromium。從專案根目錄執行，資料增減另建兩份原始碼副本。建議採用只包含島嶼程式與測試的稀疏工作樹。第一個步驟會檢查只改資料且復原後所有檔案雜湊相同。

預設測試電力站。測晶圓館時先執行 `export HALL=wafer`，再從專案根目錄執行下列同一組指令。

```bash
set -eu
export PYTHONPATH=checks/island PYTHONDONTWRITEBYTECODE=1
export A="$(mktemp -d)" HALL="${HALL:-power}"
model=grid
option=""
if test "$HALL" = wafer
then
  model=wafer
  option=--wafer
fi
source_dir="$PWD"
tools_dir="$PWD/checks/island/line2"
python "$tools_dir/wing-growth.py" "$HALL" "$A/append" "$A/grown" "$A/removed"
node checks/island/teaching-growth.mjs $option --empty
node checks/island/teaching-growth.mjs $option --deep
for state in base grown removed
do
  cd "$source_dir"
  if test "$state" != base
  then
    cd "$A/$state"
  fi
  node checks/island/teaching-growth.mjs $option
  bash "$tools_dir/run.sh" halls "$state" energy 320 390 1280
  python "$tools_dir/section.py" "$model" "$A/halls/section-$state"
done
cd "$source_dir"
```

`section.py` 在第三次執行時檢查所有視角。相機不改變，展廊變長，撤展後圖檔和原展逐位元相同。實走由同一個地圖入口出發，用正常的導覽與設備按鈕，逐站核對標示、位置和所在建物。最後由後窗嘗試直走，檢查實際停止的位置，轉身回頭離館，再走到街對面。
