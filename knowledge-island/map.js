(() => {
  const data = window.TAIWAN_DATA;
  const counties = window.ISLAND_COUNTIES;
  const landmarks = window.ISLAND_LANDMARKS;
  const themeLabels = {nature:'自然休憩',science:'科學展示',industry:'產業文化',heritage:'人文地標'};
  const offshore = ['Z','W','X'];
  const regions = ['北部','中部','南部','東部','離島'];
  const byId = id => document.getElementById(id);
  const map = byId('map'), outline = byId('taiwan-outline'), drawer = byId('map-drawer');
  const status = byId('map-status'), list = byId('planned-list'), select = byId('island-county');
  const worldEntry = byId('county-world-entry');
  const railGeography = byId('county-rail-geography');
  const filters = byId('filters'), count = byId('filter-state'), sources = byId('marker-source-list');
  const choices = [...filters.querySelectorAll('input')];
  const groups = new Map(Object.keys(counties ?? {}).map(code => [code, (landmarks ?? []).filter(place => place.county === code)]));
  const shapes = new Map();
  const ns = 'http://www.w3.org/2000/svg';

  function draw(parent, tag, attrs, label) {
    const node = document.createElementNS(ns, tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (label) node.textContent = label;
    parent.append(node);
    return node;
  }
  function add(parent, tag, label, className) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  const bounds = data?.bounds, ring = data?.ring;
  if (data?.crs !== 'EPSG:3826' || bounds?.length !== 4 || !ring?.length || !groups.size) return;

  const [minE,minN,maxE,maxN] = bounds;
  const width = maxE-minE, height = maxN-minN, pad = height*.095;
  const xy = (e,n) => [e-minE,maxN-n];
  map.setAttribute('viewBox',[-pad,-pad,width+2*pad,height+2*pad].join(' '));
  outline.setAttribute('d',ring.map(([e,n],i)=>(i?'L':'M')+xy(e,n).join(' ')).join(' ')+' Z');
  const countyLayer = byId('county-paths');
  for (const [code, county] of Object.entries(counties)) {
    if (offshore.includes(code)) continue;
    const path = draw(countyLayer,'path',{d:county.path,class:'county-area','data-county':code,'fill-rule':'evenodd'});
    draw(path,'title',{},county.name);
    shapes.set(code,path);
    path.addEventListener('click',()=>choose(code,true));
  }
  const insetLayer = byId('county-insets');
  const insetX = -30_500, insetTop = 86_000, insetWidth = 47_000, insetHeight = 56_000;
  draw(insetLayer,'text',{x:insetX,y:insetTop-7800,class:'inset-name'},'離島附圖');
  offshore.forEach((code, index)=>{
    const county = counties[code], y = insetTop+index*insetHeight;
    const frame = draw(insetLayer,'g',{class:'county-inset','data-county':code});
    draw(frame,'title',{},county.name);
    draw(frame,'rect',{x:insetX,y,width:insetWidth,height:insetHeight-3500,rx:4500,class:'inset-border'});
    const [left,top,w,h] = county.box, margin = Math.max(w,h)*.1;
    const view = draw(frame,'svg',{x:insetX+4900,y:y+3300,width:insetWidth-9800,height:insetHeight-18200,
      viewBox:[left-margin,top-margin,w+2*margin,h+2*margin].join(' ')});
    draw(view,'path',{d:county.path,class:'county-area','fill-rule':'evenodd'});
    draw(frame,'text',{x:insetX+insetWidth*.5,y:y+insetHeight-9100,class:'inset-name','text-anchor':'middle'},county.name);
    shapes.set(code, frame);
    frame.addEventListener('click',()=>choose(code,true));
  });

  const pins = byId('pins');
  const central = window.TAIWAN_MARKERS.find(marker => marker.key === 'central');
  if (central) {
    const [x,y] = xy(central.e,central.n), r = height*.024;
    const marker = draw(pins,'g',{'aria-hidden':'true',class:'city-map-marker'});
    draw(marker,'path',{class:'pin is-live',d:`M ${x} ${y-r} L ${x+r} ${y} ${x} ${y+r} ${x-r} ${y} Z`});
    draw(marker,'text',{class:'city-pin-label',x:x+r+3000,y,'dominant-baseline':'central','font-size':height*.034},'臺中');
  }
  const scale = byId('scale'), sy = height+pad*.6, sx = Math.max(0,width-50000);
  draw(scale,'path',{d:`M ${sx} ${sy-2400} v 2400 h 50000 v -2400`,fill:'none',class:'scale-line'});
  draw(scale,'text',{x:sx+25000,y:sy-5000,'text-anchor':'middle','font-size':height*.029,class:'scale-text'},'50 km');

  for (const region of regions) {
    const group = add(select,'optgroup');
    group.label = region;
    for (const [code, countyPlaces] of groups) {
      if (countyPlaces[0]?.region !== region) continue;
      const option = add(group,'option',counties[code].name);
      option.value = code;
    }
  }

  const storageKey = 'knowledge-island-categories';
  const countyKey = 'knowledge-island-county';
  let savedCounty;
  try {
    savedCounty = sessionStorage.getItem(countyKey);
    const stored = sessionStorage.getItem(storageKey);
    if (stored !== null) {
      const saved = new Set(stored.split(','));
      if (!stored || choices.some(choice => saved.has(choice.value))) {
        for (const choice of choices) choice.checked = saved.has(choice.value);
      }
    }
  } catch {}

  const url = new URL(location.href);
  const returned = landmarks.find(place => place.id === url.searchParams.get('return'));
  const fromWorld = url.searchParams.get('via') === 'world';
  let selected = returned?.county ?? url.searchParams.get('county') ?? savedCounty;
  if (!groups.has(selected)) selected = '';

  function paintList() {
    select.value = selected;
    worldEntry.hidden = !selected;
    if(railGeography){
      railGeography.hidden = !['B','N'].includes(selected);
      if(!railGeography.hidden)railGeography.href = './rail-geography.html?'+new URLSearchParams({county:selected});
    }
    if (selected) {
      worldEntry.href = './world.html?' + new URLSearchParams({county:selected});
      worldEntry.textContent = '進入'+counties[selected].name+' 3D';
    }
    for (const [code, shape] of shapes) shape.classList.toggle('is-selected', code === selected);
    list.replaceChildren();
    sources.replaceChildren();
    const enabled = new Set(choices.filter(choice=>choice.checked).map(choice=>choice.value));
    const all = groups.get(selected) ?? [];
    const shown = all.filter(place=>enabled.has(place.theme));
    count.textContent = selected ? `${counties[selected].name} · 顯示 ${shown.length}／${all.length} 個地標` : '點地圖或用選單選擇縣市。';
    if (selected && !shown.length) count.textContent += ' 可勾選其他類別。';
    for (const place of shown) {
      const row = add(list,'li');
      row.dataset.key = place.id;
      const info = add(row,'div','', 'pin-info');
      add(info,'h3',place.name,'pin-name');
      add(info,'p',themeLabels[place.theme]+' · '+place.clue,'pin-meta');
      const actions = add(info,'div','', 'landmark-actions');
      const world = add(actions,'a','在 3D 看 '+place.name,'frame-button landmark-entry model-entry');
      world.id = 'world-' + place.id;
      world.href = './world.html?' + new URLSearchParams({county:place.county,landmark:place.id});
      const entry = add(actions,'a',place.route||place.external?'試走 '+place.name:'探索 '+place.name,'frame-button landmark-entry');
      entry.id = place.id === 'qiaotou' ? 'qiaotou-entry' : 'entry-' + place.id;
      entry.href = place.external ?? './landmark.html?' + new URLSearchParams({place:place.id});
      const source = add(add(sources,'li'),'a',place.name+'｜公開參考資料');
      source.href = place.source;
    }
  }
  function saveSelection() {
    const next = new URL(location.href);
    if (selected) next.searchParams.set('county',selected);
    else next.searchParams.delete('county');
    next.searchParams.delete('return');
    next.searchParams.delete('via');
    try { sessionStorage.setItem(countyKey, selected); } catch {}
    history.replaceState(history.state,'',next.pathname+next.search+next.hash);
  }
  function choose(code, fromMap = false) {
    selected = groups.has(code) ? code : '';
    paintList();
    saveSelection();
    if (fromMap) {
      drawer.open = true;
      select.focus();
    }
  }
  select.addEventListener('change',()=>choose(select.value));
  filters.addEventListener('change',()=>{
    paintList();
    try { sessionStorage.setItem(storageKey,choices.filter(choice=>choice.checked).map(choice=>choice.value).join(',')); } catch {}
  });
  filters.hidden = false;
  count.hidden = false;
  select.disabled = false;
  const source = add(byId('source'),'a',data.source.authority+'｜'+data.source.name);
  source.href = data.source.landing ?? data.source.url;
  byId('source').append(document.createTextNode(' · '+data.source.license+' · '+data.source.actualArchiveDate));
  byId('marker-sources').hidden = false;
  status.hidden = true;
  map.removeAttribute('hidden');
  paintList();
  if (returned||groups.has(url.searchParams.get('county'))) drawer.open = true;
  if (returned) {
    saveSelection();
    const id = fromWorld ? 'world-'+returned.id : returned.id === 'qiaotou' ? 'qiaotou-entry' : 'entry-' + returned.id;
    requestAnimationFrame(()=>(byId(id) ?? select).focus());
  }
})();
