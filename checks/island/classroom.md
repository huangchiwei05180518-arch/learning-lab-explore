# 路口棋盤的課堂對照

在島嶼地圖選「警察局」。沿原路經取號、登記、行人燈到第六站路口模型，開啟「體驗路口棋盤」。棋盤及結算頁的「課堂」都可以打開對照。回棋盤前，不會動到本局。

## 和同學比一次

1. 先在棋盤走三回合，選 B、A、P。進「課堂」，可讀到本局代碼 `K1-BAP`。
2. 同學可以在自己的棋盤開「課堂」輸入同一碼。試走和本局分開計算，選「P 行人」或「B 公車」看第 2 枚棋子何時進列、等候及通過。兩邊回合數不同時不比較等待長短。
3. 在試走選「全等」再選 B。把 `K1-BAPHB` 記下。按兩次「退一步」，改試 B、B 得到 `K1-BAPBB`。兩條路都能清空，跟隨的公車分別在第 5 和第 4 回合通過，差 1 個等候回合。
4. 回到本局親自做完五回合才可能取得原有的「路口棋盤」章。載入、試走、退一步或跟隨都不會蓋章。

## 邊界

- `K1-0` 表示起點。其餘短碼只寫已提交的 1 到 5 個選擇，H 表示全等。兩個人使用相同版本短碼，會用同一個棋盤模型逐回合重算。閉格無法走或格式不合時保留現有對照。
- 載入只影響試走。「回起點」回到本次對照剛開始的狀態，或最近一次載入成功的代碼。離開本次任務或再玩一局會清除試走。不讀寫相簿、個人身分、位置、成績或外部服務。
- 卡片以每列先到先走來辨認第 2 枚，這是解說用標記。B 是原有車輛棋子，圖卡以公車代表。等待量以棋盤回合為單位。島上的實際接駁與此模型沒有秒數對應。
- 全部放在原有的警察任務套件內。共用課程資料、任務入口、五回合條件、護照寫入點不變。

## 複查

```sh
node checks/island/career-assets.mjs --check
node checks/island/street-assets.mjs --check
node checks/island/classroom.mjs
node checks/island/traffic-model.mjs
python checks/island/classroom.py --out /tmp/classroom --width 390 320 1280
python checks/island/classroom.py --out /tmp/classroom-cpu --width 390 --software
python checks/island/career.py /tmp/classroom-original --role traffic --width 390 --mode full
```

兩個 Python 測試都可用 --url 指向正式站。classroom.py 的頁尾核對參數為 --source，career.py 則為 --version。觸控模擬與實機另列。
