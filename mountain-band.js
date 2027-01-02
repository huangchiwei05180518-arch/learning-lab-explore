/* 山地植群帶：一張圖、五段植群帶。舊的 ?zone=rong 等網址仍能打開對應的一帶。 */
(() => {
  const belts = [
    {key: 'lowland', zone: 'rong', short: '山腳', name: '低海拔常綠闊葉林', at: [18.6, 68],
      line: '山腳最溫暖，一年四季都有綠葉的闊葉樹長成濃密的樹冠。',
      example: '臺灣的例子：榕楠林帶，是最低的一段。',
      scenes: [['ecosystem-broadleaf', '闊葉林']], place: 'mountain-band-rong'},
    {key: 'montane', zone: 'nan-oak', short: '山腰', name: '山地常綠闊葉林', at: [35, 59],
      line: '較涼、常有雲霧，櫟樹等殼斗科和樟科的樹多，樹幹上常長著附生植物。',
      example: '臺灣的例子：玉山一帶的楠櫧林帶約 500–1,500 公尺，櫟林帶約 1,500–2,500 公尺。',
      scenes: [['ecosystem-broadleaf', '闊葉林']], place: 'mountain-band-nan-oak'},
    {key: 'mixed', zone: 'mixed', short: '混生林', name: '針闊葉混生林', at: [45.4, 43],
      line: '針葉樹和闊葉樹長在同一片林子。這是「哪些樹一起長」的林型，不是固定的一段高度。',
      example: '臺灣的例子：櫟林帶裡，紅檜、臺灣扁柏常和槭樹、青楓長在同一片山坡。',
      scenes: [['ecosystem-mixed', '針闊葉混生林']], place: 'mountain-band-mixed'},
    {key: 'subalpine', zone: 'fir', short: '高處', name: '亞高山針葉林', at: [59.5, 25],
      line: '又冷、生長季又短，以樹冠尖窄的針葉樹為主；越接近林線，樹越矮。',
      example: '臺灣的例子：玉山一帶的鐵杉雲杉林帶約 2,500–3,100 公尺，冷杉林帶約 3,100–3,600 公尺。',
      scenes: [['ecosystem-conifer', '針葉林']], place: 'mountain-band-fir', zones: ['tsuga', 'fir']},
    {key: 'alpine', zone: 'alpine', short: '林線以上', name: '高山灌叢與草坡', at: [91.5, 10.7],
      line: '太冷、風太強，樹長不高，只剩矮灌叢、貼地的針葉樹和草本植物。',
      example: '臺灣的例子：玉山 3,600 公尺以上，有玉山圓柏、玉山杜鵑和高山草本。',
      scenes: [['ecosystem-grass', '林線以上的坡面'], ['ecosystem-ridge', '稜線與碎石坡']], place: 'mountain-band-alpine'}
  ];
  const query = new URLSearchParams(location.search);
  const group = query.get('group');
  const searchOrigin = query.get('searchReturn');
  const zone = query.get('zone');
  const start = belts.find(b => b.zone === zone || b.zones?.includes(zone) || b.key === zone) || null;
  function carry(href) {
    const url = new URL(href, location.href);
    if (query.get('from') === 'eco-map') {
      url.searchParams.set('from', 'eco-map');
      if (['land', 'fresh', 'shore', 'sea'].includes(group)) url.searchParams.set('group', group);
    }
    if (searchOrigin) url.searchParams.set('searchReturn', searchOrigin);
    return url;
  }
  for (const link of document.querySelectorAll('header a[href]')) link.href = carry(link.href);

  const art = document.getElementById('mb-art');
  const tabs = document.getElementById('mb-tabs');
  const buttons = new Map();
  belts.forEach((belt, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = (i + 1) + ' ' + belt.name;
    tab.addEventListener('click', () => show(belt, true));
    tabs.append(tab);
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'mb-pin';
    pin.style.left = belt.at[0] + '%';
    pin.style.top = belt.at[1] + '%';
    pin.innerHTML = '<span>' + (i + 1) + '</span>';
    pin.setAttribute('aria-label', (i + 1) + ' ' + belt.name);
    pin.addEventListener('click', () => show(belt, true));
    art.append(pin);
    buttons.set(belt.key, [tab, pin]);
  });

  // Inline the drawing so one belt can be brought forward and the rest dimmed.
  fetch(art.querySelector('img').src).then(r => r.ok ? r.text() : Promise.reject()).then(text => {
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const svg = doc.documentElement;
    if (svg.nodeName !== 'svg') return;
    svg.setAttribute('class', 'mb-svg');
    art.querySelector('img').replaceWith(document.importNode(svg, true));
    if (current) art.dataset.belt = current.key;
  }).catch(() => {});

  let current = null;
  function show(belt, fromUser) {
    current = belt;
    art.dataset.belt = belt.key;
    for (const [key, [tab, pin]] of buttons) {
      const on = key === belt.key;
      tab.setAttribute('aria-pressed', on);
      pin.setAttribute('aria-pressed', on);
    }
    document.getElementById('mb-name').textContent = belt.name;
    document.getElementById('mb-line').textContent = belt.line;
    document.getElementById('mb-example').textContent = belt.example;
    const links = document.getElementById('mb-links');
    links.replaceChildren('到場景看：');
    belt.scenes.forEach(([id, label], i) => {
      if (i) links.append(' · ');
      const a = document.createElement('a');
      const url = carry('ecology-profile.html');
      url.searchParams.set('scene', id);
      a.href = url;
      a.textContent = label;
      links.append(a);
    });
    const island = document.createElement('a');
    island.href = carry('knowledge-city.html?place=' + belt.place);
    island.textContent = '到知識島走進去 →';
    links.append(document.createElement('br'), island);
    if (fromUser) {
      const url = new URL(location.href);
      url.searchParams.set('zone', belt.zone);
      history.replaceState(history.state, '', url);
      document.title = belt.name + '｜山地植群帶｜互動知識實驗室';
    }
  }
  show(start || belts[0], false);
  if (start) document.title = start.name + '｜山地植群帶｜互動知識實驗室';
})();
