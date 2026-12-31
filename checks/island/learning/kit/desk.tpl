<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>隨行實驗簿｜知識島嶼</title>
<style>@@STYLE@@</style>
</head>
<body>
<header><div class="wrap mast">
  <h1><svg viewBox="0 0 54 48" aria-hidden="true">
    <path d="m2 33 16-21 7 8L37 3l16 30H2Z" fill="#15594d"/>
    <path d="m9 33 11-13 6 8 10-16 5 9-4-3-9 15Z" fill="#91c6a9"/>
    <path d="M4 38q12-3 23 0t23 0M11 44q7-3 16 0t14 0" fill="none" stroke="#277785" stroke-width="2.5"/>
    <circle cx="12" cy="7" r="4.7" fill="#b84925"/></svg>
    <span>知識島嶼</span>隨行實驗簿</h1>
  <nav aria-label="工作頁">
    <button data-mode="cases" aria-pressed="true">對照</button>
    <button data-mode="diagrams" aria-pressed="false">圖解</button>
    <button data-mode="cards" aria-pressed="false">詞卡</button>
    <button data-mode="voice" aria-pressed="false">講稿</button>
  </nav>
</div></header>
<main class="wrap">
  <div class="toolbar">
    <b id="counter"></b>
    <div class="find" hidden><input id="q" aria-label="篩選詞卡" type="search" placeholder="名稱、別名或地點" autocomplete="off"><button type="button" id="reset">清除</button></div>
    <select id="choose" aria-label="選擇一筆"></select>
    <div class="arrows"><button id="prev" aria-label="上一筆">←</button><button id="next" aria-label="下一筆">→</button></div>
  </div>
  <div id="content"></div>
  <noscript>用瀏覽器開啟並允許本機 JavaScript，即可試做。也可以讀取隨附的紙本紀錄表。</noscript>
  <p id="notice" role="status"></p>
</main>
<footer class="wrap">
  <p>離線備課版　<span id="version"></span></p>
  <p>資料來自島上公開版本。點 ↗ 才連網，練習不寫入護照。</p>
</footer>
<script type="application/json" id="kit">@@DATA@@</script>
<script>@@LOGIC@@</script>
</body>
</html>
