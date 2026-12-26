# 建築第二線實走

從專案根目錄執行，使用本機 Chromium 與 Playwright。手機尺寸為觸控模擬，桌機使用鍵盤、滑鼠。驗收紀錄包括控制項、姿態、三寬截圖、每次請求的壓縮本文位元組和場景記憶體峰值。程式只讀取島上的離頁快照，不在測試中改寫人物位置。

```sh
export A=$(mktemp -d)
export PYTHONPATH=checks/island
bash checks/island/line2/run.sh 29-school after learning 320 390 1280
bash checks/island/line2/run.sh 29-school link-after meridian 320 390 1280
bash checks/island/line2/run.sh 30-library after learning 320 390 1280
node checks/island/school-air.mjs
node checks/island/campus.mjs
python checks/island/line2/structures.py school "$A/29-school/model-after"
```

直接執行 learning.py 時可指定 `LEARNING_STOP=school` 或 `LEARNING_STOP=library`。這只決定從地圖選哪一棟。閱讀 C03 時沿用共用圖解的網址。本機稀疏簽出若刻意略過圖庫，僅對標記為 skip-worktree 的該張圖讀取同一個索引中的版本。未追蹤或意外刪掉的圖片仍會報錯。正式站直接讀取 Pages。進入比較用的舊版時，沿用新版腳本，讓 `PYTHONPATH` 和目前目錄指向該版本。舊版步道的負例使用 `link-before` 名稱。

要匯出同一模型的日間靜態版本，將 `GLB_TOOLS` 設為另一個有 `three@0.180.0` 及 `gltf-validator` 的 npm 目錄，在上述環境執行 `python checks/island/line2/handoff.py "$A/29-school" school`。模型照片和 GLB 是單棟檢視，街景與實走以網頁紀錄為準。
