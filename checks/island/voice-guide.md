# 物理實驗樓點播交接

發射桌的設備 ID 是 `labBench`。自由操作的「導讀」和記憶路線的「發射桌 → 導讀」讀同一筆。dot 定稿，起司提供 Helio 原聲。未收到兩份核定素材時，保留現有圖解或設備提示。現有圖解指 [電子雙縫文章](../../quantum-double-slit.html) 裡標了 `data-bench-guide` 的三段，島上依文章順序讀出。改寫或換版型時，標記要跟著留在三段短文上，每段 90 字以內，再跑 `node checks/island/bench-guide.mjs`。請勿把測試片段登記到正式索引。

## 接收講解

在倉庫根目錄以 Node 和 ffprobe 檢查約 30 秒的 MP3 或 AAC M4A 及 UTF-8 逐字稿。第一次只印出檔案摘要、雜湊、長度、大小和目標路徑，不寫入。音訊上限依單筆點播預算採 1 MiB。

```sh
node tools/stage-physics-narration.mjs labBench "$AUDIO" "$TRANSCRIPT"
node tools/stage-physics-narration.mjs labBench "$AUDIO" "$TRANSCRIPT" --write
git status --short
```

後一個指令會原樣複製音訊到 `assets/physics/`，在 `city/physics-cues.js` 的 `narration` 登記 `src` 和 `transcript`，並更新 `knowledge-city.html` 的對應快取版本。只接收現有路線設備 ID，保留其他站的紀錄。檢視變更時一併核對舊檔與新檔。逐字稿按換行及標點分頁，超長行分成短段。沒有時間碼時手動翻頁。

## 驗證

```sh
node checks/island/voice-stage.mjs
python checks/island/voice_play.py --out /tmp/island-audio --width 390 320 1280
python checks/island/marker_retry.py --out /tmp/island-audio-retry --case index fixture
python checks/island/physics_cue_contract.py --out /tmp/island-cues --width 390
```

以上驗收涵蓋隔離的匯入副本、空白稿與超量拒收、播放中斷、重試、續播和六個設備的載入與釋放。所有代用檔均為本機數位靜音，靜音測試禁止對公開網址執行。`voice_walk.py` 專查未交音時的公開文字路線，經三段圖解回到相同落點，確認沒有任何媒體請求。

## 有正式原聲後

1. 新分頁進廣場 → 物理實驗樓 → 操作雙縫 → 補到 400 → 導讀。確認逐字稿可讀。廣場、發射和開導讀階段的音檔流量都是 0 B。
2. 點「聽講解」後，核對實際回應、檔長與雜湊，聽完並對照稿件。驗暫停、滑動定位、鍵盤定位、切到背景暫停、收起與重開。記憶路線和自由操作的同一站在這次造訪保留聽到的秒數與文字頁。收起會解除媒體來源。
3. 斷網重試、保留落點、回廣場與三寬觸控／鍵盤測試分別記錄。媒體流量單列，不能當成首載或靜音成績。發版後比對正式檔與頁尾，正式語音再由布丁親走。
