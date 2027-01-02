# 延伸既有展廊

在 `city/architecture/exhibition-data.js` 的 `collection` 陣列末尾加入一筆資料。依館別和樓層篩選後保留原順序。原入口和所有前序展品的世界座標不變。取下最後一筆即可把後牆收回。沒有作品的樓層保留原本的實牆。

|館別|樓層|從既有展廳往後走|
|---|---|---|
|`museum`|1 至 3|繞過西側的陶器、製糖壓榨機或岩石展座。|
|`art-gallery`|1|從右側試映室到倍率長廊，轉往原後牆。|
|`physics`|1 至 3|沿後方兩組教具之間的走道前進。|

例如在一樓美術館既有展品之後加入以下項目。陣列成員之間以逗號分隔。

```js
{host:'art-gallery',floor:1,id:'crystalline',title:'折面之間',
  note:'走到側面看，晶體的尖端朝向哪一邊？',
  size:[3.516,2.412,2.719],form:'crystal',
  colours:[0x84b8b2,0x245674,0xcb733b,0xe4c269,0x397a71]}
```

- `id` 須在館別和樓層內唯一。標題同時用於展牌、訪客位置、前後導覽。導覽抵達時會提供 `note`。
- `size` 依序為展座寬、深與展品高度，使用場景單位。資料需通過半徑、走道、吊牌與層高檢查。過寬或過高的資料會在檢查時報錯。
- `vessel` 用口沿至器身的剖面資料 `profile`（由底往上）、`glaze`、`trim` 與 `handles`。玻璃光屏 `screen`、多面柱 `crystal` 各用色列 `colours`，波形 `waves` 指定相位差 `phase`（弧度）。可使用既有造型與尺寸組合，增加全新種類的模型才需另行製作造型。
- 每個展品由入口方向往負 Z 軸延伸。長度為觀看點前留距 0.984、觀看點至展座前緣的距離（2.568 與寬度乘 0.668 的較大者）、展座深度、背面可通行的 1.567。兩段交界共享一個截面，只有最後一段畫實牆。每側燈具依實長分段。此處的常數是觀看與通行淨空。
- 走進延伸展廊即可用「下一步」依序參觀。最後一步導回原展廳。展側兩條走道和末端橫向走道均可自由步行。樓板、展座、導覽、燈、牌和碰撞共用同一份位置資料。
- 各館原有的舞台、儀器、門、梯廳與坡道是永久設施。加展資料不改舊教具操作綁定，也不移動既有牆上的裝置。延伸範圍是獨立房間場景，廣場地標入口維持原位。長廊會增加實際幾何與紋理記憶體，上架後仍需量測場景峰值。

## 檢查

在專案根目錄分別執行，每次使用獨立 Node 行程。日常檢查會讀實際清單，第二次在讀入樓層前向七個樓層各加一件，第三次用空清單。後兩次只影響當次測試記憶體。交付包另附只改資料檔、實際重新載入網站的三寬測試。

```sh
node checks/island/collection-growth.mjs
node checks/island/collection-growth.mjs --append
node checks/island/collection-growth.mjs --empty
node checks/island/museum-loop.mjs
node checks/island/art-loop.mjs
node checks/island/quantum-loop.mjs
```

## 以實際目錄檢視單一樓層

以下以博物館二樓為例。也可選擇 `museum` 一至三樓、`physics` 一至三樓或 `art-gallery 1`。請先按照[實走環境](line2/README.md)安裝 Chromium 和 Playwright。執行時從原專案讀取依版本固定的展示素材，檢查程式不會改寫該專案。

```sh
set -e
export EXHIBIT_REPO="$PWD"
export A=$(mktemp -d)
export PYTHONDONTWRITEBYTECODE=1
id=museum-2
python checks/island/line2/room-change.py museum 2 "$A/$id" "$A/test-copies"
for version in original additional withdrawn
do
  (
    cd "$A/test-copies/$version"
    export PYTHONPATH=checks/island
    python checks/island/line2/room-section.py "$A/$id" "$version"
    bash checks/island/line2/run.sh "$id" "$version" room-walk 320 390 1280
  )
done
cat "$A/$id/append/delta.json"
python checks/island/line2/room-report.py "$A/$id"
```

三份目錄依序為原清單、末尾加一件和撤下此件。第一份與第二份只容許 `exhibition-data.js` 的內容不同，第三份需與第一份逐檔相同。檢查會保留樓層、入口、原展件、原參觀點和其他樓層的配置，比對尾牆、展段長度與接縫。四個固定視角均裁自同一套室內模型，可核對地板、屋頂、燈和側面。撤展後必須逐張還原。

實走跟著原路線上樓，在目標展區轉入後側。空清單直接試碰封牆。展廊開啟時走到每件展品前，核對展牌、提示和參觀位置，從一側走道走到後牆，再從另一側回到本層並按「出館」。若既有主展路線改動，請同步調整測試轉向點。上架一般展品只改資料清單。
