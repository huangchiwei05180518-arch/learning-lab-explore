# 月球生存　月面觀察站

從[廣場](../../knowledge-city.html)的「太空中心」登艙。從觀景窗按「飛向月球」，可用跳站選月面。登上月面後按「月球生存」。關閉任務仍可轉頭、比較盈虧、通話或返航。

## 判讀

1. 比較低緯平原、南極高地和永陰坑底。三張自繪地形圖只示意影子。看每格一個地球日的光照表，選一個研究理由，再回答直射光及水冰兩題。任何地點都能完成第一關。只有兩題同時正確才記下 `moon-base`。
2. 選擇地點、太陽能板片數、電池上限和設備負載。先預測第一次入夜的電量。按「＋24 h」或快轉，內部每小時更新。第一個無力供電的小時立即停下。檢視「逐時紀錄」時可以用鍵盤或滑桿回看已走過的小時。快轉時開紀錄、依據或關閉視窗會停在原處。
3. 先在平原用一片板、48 kWh 電池與 0.25 kW 負載。第 528 小時末電量正好歸零，下一小時才欠供。按「改一項比較」，只將容量換到 96 kWh。圖上會保留前一次實際走過的電量線。若要同時改多項，按「重配」。
4. 672 個小時都沒有供電缺口才記下 `moon-night`。允許重做。護照以原有裝置內紀錄保存已完成的章。離開此趟飛行後不保留未完成的試算。搜尋可輸入關名或整行章名，結果引導到同一座太空中心的登艙電梯。網址不授予印章。

5. 完成供電後開啟「分水製氧」。先連續三班選飲水和菜床，第三班會缺氧。重試可從第三班前的存量調整。第三班只改補飲水與製氧。第四班補菜床與製氧，淨水正好不夠。選「重試這班」並保留原來分法，只改成淨化 2 格。四班都能滿足需求才取得 `moon-oxygen`。供水、電力和各處庫存短缺分開提示。

6. 取得分水章後，在「輻射風暴」安排無人觀察站的五班工作。先試「回傳、覆土、回傳、回傳、回傳」，艙內五次讀值 0、2、3、0、0 合計 5 格。按「改一班」把第一班改為覆土，其他四班保持原樣。讀值降到 0、1、2、0、0，合計 3 格，仍有三份紀錄。完成最後一班且同時符合兩項條件才記下 `moon-storm`。關窗會暫停快轉。

7. 完成輻射風暴後從「月面溫室」照顧菜苗。白天三次全選回收，月夜前兩次都補光，第二個月夜時段就會缺一格電。點第一段改成儲電。後面四個選擇依原順序重算，還剩一格水和一格電。月夜最後一段只保溫即可，五片新葉撐到下次日出才記下 `moon-garden`。缺資源的時段不結算，也不會提前拿到章。可點任一已經走過的時段，只換那次選擇。

## 實際依據與建模界線

- [100 Lunar Days](https://science.nasa.gov/svs/100-lunar-days-parts-i-and-ii-3/)　平均太陽日約 29.5306 地球日。
- [Moonlight](https://science.nasa.gov/moon/moonlight/)　月面多數地區有約兩週的白晝與黑夜。
- [The Lunar South Pole Region](https://www.nasa.gov/reference/moonbase-environment/)　低角太陽與極區地形帶來局部照明差異。
- [Shadows near the Moon’s South Pole](https://science.nasa.gov/resource/shadows-near-the-moons-south-pole/)　部分極區深坑存在永久陰影。
- [Ice Confirmed at the Moon’s Poles](https://www.jpl.nasa.gov/news/ice-confirmed-at-the-moons-poles/)　水冰分布不均，不能直接視作可用水。
- [Solar Variability and TSI](https://science.nasa.gov/svs/solar-variability-and-total-solar-irradiance-tsi/)　地球軌道附近太陽輻照度約 1,361 W/m²。
- [Solar Photovoltaic Performance and Efficiency Basics](https://www.energy.gov/cmei/systems/solar-photovoltaic-performance-and-efficiency-basics)　轉換效率影響電功率，示範的 20% 是假設。
- [Measuring electricity](https://www.eia.gov/energyexplained/electricity/measuring-electricity.php)　kW 是功率，kWh 是電量。

[NASA 環境控制與生命維持系統](https://www.nasa.gov/reference/environmental-control-and-life-support-systems-eclss/) 說明回收水與電解製氧的關係。水、電與耗用全用虛構格數，獨立於 28 日供電遊戲。初始淨水 6 格、電 4 格。每班分 2 格淨水，補足飲水、菜床、製氧其中兩項。每處再扣 1 格，末值為零仍代表該班足夠。成功一次收集 1 格可回收的凝結水，之後每班最多淨化 2 格。每格耗 1 格電，製氧另耗 1 格電。格數表示能回收的份額，不能換算為回收率。

[NASA 月面太空輻射與防護構想](https://science.nasa.gov/science-research/heliophysics/how-nasa-will-protect-astronauts-from-space-radiation-at-the-moon/) 提到高能粒子和月壤覆蓋的構想。風暴班表的預報、格數和削減效果都為教學設定。每班讀值為艙外格數減去前面已完成的層數，最低為零。累計最多 4 格，回傳至少 3 份。格數不代表安全判斷、劑量或覆蓋厚度。

[NASA 太空站植物生長艙](https://www.nasa.gov/exploration-research-and-technology/growing-plants-in-space/) 說明光照、養分、溫度和回收水等控制。[月壤樣本研究](https://www.nasa.gov/humans-in-space/scientists-grow-plants-in-lunar-soil/) 是在地球上進行。遊戲用密閉溫室示意，日出到下次日出平均 29.5306 地球日，晝夜各三段，每段顯示累計時間。水、電、保溫與新葉全是抽象遊戲格數。重點是資源分配，沒有推估真實栽培效果。全五關同一個延遲載入模組，完成才留下各自的印章。

28 地球日的三條光照序列、電池容量、負載和每片板 0.5 kW 都是遊戲參數。未使用真實基地坐標。只計觀察儀，無真人安全判定。

每小時的可用餘額為「起始電量 ＋ 發電 − 需求」。欠供量取負餘額的絕對值，溢出取超過容量的部分，其他存入電池。每步必須滿足 `末電 = 起始 + 發電 − 需求 + 未供 − 溢出`，各項單位均為 kWh。測試另算完整 672 小時的假設軌跡，使用者畫面只顯示已走過的區間。

## 工程與複驗

- `lunar-ui.js` 保留既有航程，只在月面提供按鈕。點擊才載入關卡、共用控制與章名。第一次載入失敗可重試，載入期間離開就捨棄晚到的內容。
- `city/challenge-labels.js` 只提供護照與搜尋對照，沿用原有知識島嶼導覽紀錄。獨立的關卡章不改變原三區的 15 個學習目標。章名變更時同步更換三個載入端的版本字串。
- `lunar-energy.js` 只做數值計算。`lunar-relief.js` 用單張 940 × 370 點畫布繪圖。按每像素 4 位元組估 1,391,200 B，另列在月面常駐資源上。切換頁面及關閉時移除畫布，瀏覽器實際回收由平台管理。此估算不含影像合成副本、瀏覽器、驅動或整機記憶體。
- 編譯使用 esbuild 0.25.12。從專案根目錄執行下列指令。以 `--url` 指向部署中的 knowledge-city.html 可重跑正式站。載入統計取 Resource Timing 的 encodedBodySize，分開列冷啟動、地面、登艙、地月及關卡。故障測試在獨立瀏覽器故意中斷一次關卡模組。

```sh
node checks/island/flight-assets.mjs --check
node checks/island/lunar-energy.mjs
node checks/island/moon-reserves.mjs
node checks/island/moon-storm.mjs
node checks/island/moon-garden.mjs
python checks/island/moon_garden.py --out /tmp/greenhouse --width 390 320 1280 800 844
python checks/island/challenge_search.py /tmp/garden-search --kind garden --width 390 --links
python checks/island/moon_storm.py --out /tmp/moon-storm --width 390
python checks/island/challenge_search.py /tmp/storm-search --kind storm --width 390 --links
python checks/island/moon_water.py --out /tmp/moon-water --width 390
python checks/island/challenge_search.py /tmp/water-search --kind water --width 390 --links
python checks/island/moon_observation.py /tmp/moon-390 --width 390
python checks/island/moon_observation.py /tmp/moon-320 --width 320 --mode fault
python checks/island/moon_observation.py /tmp/moon-keyboard --width 1280 --mode short
python checks/island/challenge_search.py /tmp/moon-search --kind moon --width 390 --links
```
