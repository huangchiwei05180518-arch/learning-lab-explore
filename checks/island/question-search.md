# 第 75 批　用自己的話找資料

在 `articles.html` 輸入「心臟怎麼避免血往回跑」後按搜尋。打開心臟瓣膜卡，收起後會停在同一筆。用「天上的星星怎麼會一亮一暗的」能到觀月台的測量板。

## 哪些資料會出現

- 先沿用原來的文字搜尋及護照直達規則。完整名稱、別名、內容內文等有命中時，保留既有結果。其他篩選正在隱藏文字命中時，也保留原來的放寬選項。
- 找不到原句且輸入含漢字，去掉標點後一般至少六字，有問句線索時至少四字，才在短暫停頓後讀取本站的 `question-search.js` 與 `data/question-index.json`。仍用現有的分類、專題、閱讀進度、棲地與顯示方式。書名號內的完整名稱不擴展。近似推薦與逐字命中分開標示，最多三個結果，線索不足就少列或不列。若首筆與候選都能從既有場景 ID 確認棲地，兩邊至少有一個棲地相同才會一起列出。輸入新問題或改篩選會讓先前的查詢失效。
- `knowledge-card-data.js` 有 120 張卡。其中兩張沿用 `conceptSearchId` 對應量子干涉與生物電阻抗。另有 `knowledge-article-index.js` 18 個原有入口的 63 段，其中 38 段用於相關性計算。25 段標為 `references`，保留在原頁及原文字搜尋，避免攝影授權和書目主導問題比對。
- 共用目錄的 202 筆及護照的 34 個活動提供候選。每筆只按類型與穩定 ID 取回目前的名稱、圖片、原始說明及連結。沒有獨立教材副本。目錄之外由頁面產生的太陽系儀，仍能依照當下的名稱與別名比對。若有新地點，在更新索引前也保留文字搜尋。
- 問題在瀏覽器比對。兩個額外的站內檔案不攜帶問題，沒有模型服務、金鑰、外部查詢或新儲存。既有搜尋會將文字放在網址 `q`，分享連結也包含這段文字。首次使用需取得靜態檔，同頁載入後可斷網繼續比對。開啟未載入的圖片或其他頁面仍需要網路。
- 圖解、卡片、觀念、實驗和任務沿用原來的開啟及返回方式。下載失敗、格式錯誤或逾時仍能查關鍵字，也可原地重試。

## 產生索引

此版沒有取得原先試點的向量檔。使用 [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5/tree/7999e1d3359715c523056ef9478215996d62a620)（MIT）及 [Xenova 的 ONNX 轉換](https://huggingface.co/Xenova/bge-small-zh-v1.5/tree/75c43b069aac4d136ba6bc1122f995fedcfd2781)。模型和執行套件只在建置目錄，不隨站點發行。

另備一個在專案外的模型資料夾，將上述固定版本的 `onnx/model.onnx` 及 `tokenizer.json` 存在同一層。工具會先比對兩檔的 SHA-256，僅使用 CPU。重建環境為 Python 3.12、Node 24、numpy 2.3.5、onnxruntime 1.24.4、tokenizers 0.22.2。從倉庫根目錄執行下列命令。

```sh
OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false python tools/build-question-index.py --model "$MODEL_DIR"
python tools/build-question-index.py --check
node tools/sync-passport-aliases.mjs --check
```

工具會計算文件及常見問句的向量，先對 CLS 向量做長度正規化，再取餘弦相似度。同一目的地有多段時只取最接近的一段。每個常見問句保留最接近的八個目的地和千分位分數，每個目的地保留自身及五個鄰項。瀏覽器把新輸入與常見問句、現有標題、摘要、別名、觀察點做字詞片段比對。不同線索依相似度加權，檢查主題和棲地，最後才連回原有目的地。新輸入沒有逐句執行神經網路模型。表達方式與現有線索差異很大時仍可能漏掉或排錯。

`tools/question-prompts.txt` 每行只有常見問法，沒有指定哪一筆一定要勝出。收集新問法時使用公開素材或自行撰寫，勿匯入讀者的私人紀錄。更新來源或常見問法後執行上列命令，並同步更新 `unified-search.js` 的索引版本。日常檢查只要 Node 和 Python，不必下載模型。保留 `--export` 與 `--vectors` 作為另行重建的接點。前者在本機輸出有順序的公開文字及來源指紋。後者只接受帶有 `encoder`（text-embedding-3-small）、同一 `source` 與同順序 `vectors` 的離線 NPZ。舊的 183 筆向量不能直接和另一模型的問句向量混用。更換編碼器須重新校準門檻、抽驗結果，這條替代途徑尚未實測發行。

### 星光問法

第 77 批在文字搜尋未命中時，把天上的光點、星光等主體與閃動或擾動等動作一起判讀。只有兩者同時出現時，才補充描述星光閃動的詞。對飛機燈、螢幕等，候選也須包含裝置和光源線索。沒有加入完整的測試句、指定結果 ID 或新增條目。原有離線索引沿用 v1，比對程式更新為 v2。

`python checks/island/star_queries.py --out /tmp/star-queries --source "$(python checks/island/stamp.py | cut -d' ' -f3)"` 會核對目前的頁尾。也可直接提供頁尾連結指向的完整 SHA。預設 390 px，前三句會進到觀月台操作面板，再用頁面按鈕返回並驗證搜尋字、結果與焦點。另抽三個星光問法與四個人造光源對照。`--baseline` 可記錄舊版偏題，正式驗證不要加此參數。

## 可重跑的抽驗

```sh
python checks/island/question_search.py --out /tmp/ask --width 390 320 1280
python checks/island/question_edges.py --out /tmp/ask-filter --width 320
python checks/island/question_edges.py --out /tmp/ask-local --width 390 --modes unavailable late bad-data module resubmit
```

前兩行可加 `--url https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html` 測正式站。第一行可加 `--source` 與完整頁尾 SHA，會從搜尋結果實際前往觀月台核對。第三行只允許本機故障測試，含首次輸入還在下載時再按搜尋，應只要求一份索引。測量搜尋頁首次瀏覽、首次提問與第二次提問時的傳輸量，單獨列出索引及比對程式，兩檔合計上限 24 KiB。回應本文不含標頭，附圖另計。觸控模擬使用 CSS px，實體裝置另驗。
