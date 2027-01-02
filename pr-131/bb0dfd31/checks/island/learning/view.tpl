<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>記憶路線圖 02｜知識島嶼</title>
<style>@@STYLE@@</style>
</head>
<body>
<a class="skip" href="#station">前往現在這一站</a>
<header class="top">
  <div class="brand">
    <svg viewBox="0 0 54 48" aria-hidden="true">
      <path d="m2 33 16-21 7 8L37 3l16 30H2Z" fill="#15594d"/>
      <path d="m9 33 11-13 6 8 10-16 5 9-4-3-9 15Z" fill="#91c6a9"/>
      <path d="M4 38q12-3 23 0t23 0M11 44q7-3 16 0t14 0" fill="none" stroke="#277785" stroke-width="2.5"/>
      <circle cx="12" cy="7" r="4.7" fill="#b84925"/>
    </svg>
    <b>知識島嶼</b><span>記憶路線圖</span>
  </div>
  <div class="tools">
    <span class="edition">校閱版 02</span>
    <button id="find" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg>找站</button>
    <button id="about" aria-haspopup="dialog">讀圖</button>
  </div>
</header>
<main>
 <nav aria-label="十條路線">
   <b class="nav-title">選一段路</b>
   <div id="routes"></div>
   <label class="compact">選線<select id="route-select"></select></label>
   <div class="nav-end">中央廣場出發<br>一條主線・九條支線</div>
 </nav>
 <section class="explore">
    <div class="lead">
      <div>
        <div class="kicker" id="meta"></div>
        <h1 id="title"></h1>
        <p id="aim"></p>
      </div>
      <button id="recall" aria-pressed="false">試回想</button>
    </div>
    <div class="content">
     <div class="visual">
       <section id="mapframe" aria-label="路線位置">
         <div class="bar"><span id="map-title"></span><button id="scope" aria-pressed="false">看全島</button></div>
         <div id="map"></div>
         <div class="legend"><span>當前站</span><span>步行</span><span>轉乘</span><span>北方朝上</span></div>
       </section>
       <div id="sequence" aria-label="站序"></div>
     </div>
     <section class="sheet" id="station" tabindex="-1" aria-label="這一站">
       <div id="entry"></div>
       <div class="pager">
         <button id="prev">上一步</button><button id="next"></button>
       </div>
       <div id="more"></div>
     </section>
    </div>
    <div class="context"><details id="why"><summary>為什麼這樣走</summary><p></p></details>
    <details id="materials"><summary></summary><div></div></details></div>
    <div class="stamp">路線提案與回想練習，不寫入島上護照。<span id="version"></span></div>
    <div id="speak" class="sr" role="status"></div>
 </section>
</main>
<dialog id="finder" aria-labelledby="finder-title">
 <form method="dialog" class="dialog-head"><h2 id="finder-title">找一個地點或線索</h2><button>關閉</button></form>
 <label for="query" class="sr">輸入地點、線索或護照名稱</label>
 <input id="query" autocomplete="off" type="search" placeholder="例如 C03、良率、綠坡、迷宮">
 <p id="hits" role="status"></p><div id="results"></div>
</dialog>
<dialog id="help" aria-labelledby="help-title">
 <form method="dialog" class="dialog-head"><h2 id="help-title">讀圖與使用範圍</h2><button>關閉</button></form>
 <h3>第一次先走 A 線</h3>
 <p>從中央廣場出發。三個動作約八分鐘，另計步行。想自由逛可以直接選線，點站名或用「找站」到任何地點。</p>
 <h3>把路線帶走</h3>
 <p>「試回想」會先收起地圖與提示。自己想一遍再核對，遇到陌生的站就回到那張卡。上一站、下一站可用左右方向鍵。關閉練習不會修改遊戲紀錄。</p>
 <h3>實際入口與提案</h3>
 <p>島上已有 A 線。B–J 依既有入口提議，支線從先前的一站分岔，保留 49 個位置。這裡的教學目標和回想題是校閱稿，正式次序與講稿仍待內容負責人核定。</p>
 <p>地圖取自島上座標。實線為步行，虛線為乘車。細點線標出門檻或乘車點與地圖落點的差距。平面雙向取樣無法保證每個轉角、樓梯或地下換乘都暢通。島上模型也不是真實海拔與里程。</p>
 <p>選「到島上」或延伸連結時才會連網，開新分頁到正式站。只想手動走時，從廣場沿地標移動。原有實驗和護照只在正式站運作。</p>
 <a href="https://huangchiwei05180518-arch.github.io/learning-lab-explore/island-plan.html" target="_blank" rel="noopener">開啟現有總平面圖 ↗</a>
</dialog>
<noscript>請使用支援 JavaScript 的瀏覽器開啟，或閱讀隨附的 PDF 路線手冊。</noscript>
<script type="application/json" id="plan">@@COURSE@@</script>
<script type="application/json" id="geometry">@@MAP@@</script>
<script>@@LOGIC@@</script>
</body>
</html>
