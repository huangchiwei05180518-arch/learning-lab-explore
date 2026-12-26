# 教學醫院與花園展廊

院內的設備、衛教大廳和[身體展廊的展品](../../../city/architecture/health-collection.js)共用一份資料。以設備最靠北的邊界決定診間後牆。每個展品占用自己的實際尺寸、牌面所需淨寬與收邊，在 `healthWorks` 陣列末端加入一筆即可。格式見[教學館展廊](teaching.md)，自訂模型直接用 `parts`，不需修改程式。新增項目示例見 [wing-growth.py](wing-growth.py) 的手指模型。清空陣列會收起後方展廊並封回診間後窗。

院內局部座標的北方是負 Z。展廊自身的長度、展品、燈具、牌面、後窗和植栽座標由南向北遞增，經半圈旋轉後接上院內步道。圖書館到體育館的東西向步道仍由行人共用。花園兩側的木椅、水池邊緣與立柱都阻擋角色。樓上是外觀，參觀在地面。

## 重現

使用 Node 22.15 以上、Python、Playwright、Chromium，由專案根目錄開始。腳本在兩份獨立副本增展與撤展，宣告成功前會核對只曾變更展品資料，撤展後所有輸入檔案與四個相機畫面全部還原。

```bash
set -eu
export A="$(mktemp -d)" PYTHONDONTWRITEBYTECODE=1
repo="$PWD"
check="$repo/checks/island/line2"
python "$check/wing-growth.py" health "$A/receipt" "$A/expanded" "$A/restored"
node checks/island/clinic-growth.mjs --empty
node checks/island/clinic-growth.mjs --deep
node checks/island/placement.mjs
bash "$check/run.sh" clinic crossing clinic-crossing 320 390 1280
for pair in "$repo:base" "$A/expanded:grown" "$A/restored:removed"
do
  cd "${pair%:*}"
  export PYTHONPATH="$PWD/checks/island"
  node checks/island/clinic-growth.mjs
  node checks/island/street-assets.mjs --check
  python "$check/section.py" clinic "$A/clinic/section-${pair#*:}"
  bash "$check/run.sh" clinic "${pair#*:}" clinic-walk 320 390 1280
done
cd "$repo"
```

診間測試使用地圖入口和一般導覽，核對掛號、輪椅、病床、燈箱、洗手台的操作與回復，也核對原人體模型操作按鈕仍在。由花園逐站走至最後一件及後窗，試著向前，再回到原門。跨院測試用圖書館的步行按鈕前往體育館，再由地圖上的回程按鈕循原路返回，記錄沿途位置。
