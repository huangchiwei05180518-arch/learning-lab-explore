# 體育館外的跑酷落點

從體育館正門選「滑板與跑酷」，走到滑板練習道再選「跑酷落點」。從護照或搜尋結果來也走這條路。島上原本的「上板出發」仍可玩滑板。

- 按住按鈕或空白鍵助跑，圓點進入黃區就放開。觸控與滑鼠也可以先點一下助跑，再點一次起跳。G 或左邊的速度鍵切換快慢。P 暫停，Esc 離開。
- 短跳落在第一塊綠墊，第二段用手撐越軟台，最後選助跑速度試遠跳。失敗只退回這一段。最後一跳完成才蓋「跑酷落點」。離場後回到同一個練習道入口，再按下一步能進館。
- 黃區與綠墊各有地面記號和目標提示。起跳太早、跑過線、跳太近、跳太遠有不同回饋。橘點在腳前標出落點位置，結束後兩條尺帶從同一條線開始，比較首尾兩跳的水平距離。

## 模型與驗收

這是同高度起落的簡化示範。前後兩次起跳的初始垂直速度相同，滯空都是 0.60 秒，忽略空氣阻力。每秒往前 3 公尺或 4.5 公尺，分別能前進 1.8 和 2.7 公尺。允許起跳的範圍是中心前後 0.41 公尺，靶心前後 0.45 公尺以內算成功。軟台有手部支撐，獨立編排動作，不用它推算自由飛行距離。近線和空中會慢放，畫面上的慢動作標示不計入模擬時間。

練習道沿用 skate-plan 的實際位置與三個門位。活動模組在點跑酷時載入，從場地收起滑板和拱門，展開新軟墊。使用同一套相機、護照與街區資源記錄。退出要還原器材、鏡頭、原位置、按鍵焦點與導覽。街區測試另看 study-close 回到零，以及離開後再載入是否重複傳輸。

以 esbuild 0.25.12 與 Chromium 從專案根目錄執行。要更新產物時將前兩行的 `--check` 移除。

```sh
node checks/island/street-assets.mjs --check
node checks/island/play-assets.mjs --check
node checks/island/vault.mjs
node checks/island/learning-lights.mjs
python checks/island/vault_walk.py --out /tmp/vault-island --width 390 320 1280
python checks/island/vault_walk.py --out /tmp/vault-flat --software --width 320
python checks/island/challenge_search.py /tmp/vault-books --kind vault --links --width 390
python checks/island/carve_walk.py --out /tmp/vault-board --width 390
```
