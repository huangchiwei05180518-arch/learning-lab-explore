# 教學醫院衛教區與水池花園

[進教學醫院](../../../knowledge-city.html?place=hospital)按 E 或點「選院內路線」→「衛教操作」。從正門沿青綠線直走到衛教區，先左轉找髖關節，再轉身看脊柱，沿橫向走道到右邊的眼球剖面。桌前按「互動」或 E，比對動作前後的解說。可隨時轉回原樣。從桌背按「下一步」會走回操作面。從醫院北門穿過東西向步道到水池花園，再依金黃線從原門回來。

衛教桌與大廳同一個室內載入區。院內向北為局部負 Z。原獨棟玻璃展廊用地改成水池和有頂步道。北門仍是醫院自己的不透明雙門。桌面、牆、植栽和立柱都有碰撞。原有臨床動線見[兩條任務](../civic-landmarks/clinic-services.md)。

[衛教資料](../../../city/architecture/health-collection.js)提供站名、原理、尺寸和模型。自訂動作可加一對操作詞與操作後觀察句。一般示意模型使用 `parts` 和預設轉向按鈕。第四席在同一間的空位，測試用手指模型只放在臨時副本。第五席起向東擴建前須重新核對鄰區淨空。十八件壓力測試另用空地。

參照[皇家兒童醫院平面圖](https://www.rch.org.au/uploadedFiles/Main/Content/info/Visitor_Directory_Map.pdf)與[院內實景](https://www.blp.com.au/portfolio/rchmelbourne/)的公共醫療街、急診分流和通往花園的連續動線。診療床旁屏障、座談區、床頭設備和陪伴座參照 AusHFG 的[門診](https://healthfacilityguidelines.com.au/sites/default/files/download/RLS_CONS_8.pdf)與[單人房](https://healthfacilityguidelines.com.au/sites/default/files/RLS_1BR-IN1_7.pdf)。場景為自行設計的教學示意。

## 重現

使用 Node 22.15 以上、Python、Playwright、Chromium，由專案根目錄開始。腳本在兩份獨立副本加展與撤展，核對只變更展品資料。增展時三張剖面要變，屋頂俯視維持原狀。撤展後四個畫面和所有輸入檔案都要還原。

```bash
set -eu
export A="$(mktemp -d)" PYTHONDONTWRITEBYTECODE=1
repo="$PWD"
check="$repo/checks/island/line2"
python "$check/wing-growth.py" health "$A/receipt" "$A/expanded" "$A/restored"
node checks/island/clinic-growth.mjs --empty
node checks/island/clinic-growth.mjs --deep
node checks/island/placement.mjs
python checks/island/clinic_tables.py --width 1280 390 320 --out "$A/short"
python checks/island/clinic_laps.py --width 390 --out "$A/backs"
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

診間測試使用地圖入口和一般導覽，核對掛號、輪椅、病床、燈箱、洗手台的操作與回復，也核對原人體模型操作按鈕仍在。操作衛教展台，出北門到水池邊，試著向前，再回到原門。跨院測試用圖書館的步行按鈕前往體育館，再由地圖上的回程按鈕循原路返回，記錄沿途位置。
