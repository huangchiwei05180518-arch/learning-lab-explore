(() => {
  const buttons = [...document.querySelectorAll('[data-highlight]')];
  const entries = [...document.querySelectorAll('a[data-entry]')];
  const valid = new Set(buttons.map(button => button.dataset.highlight));
  const status = document.querySelector('#map-selection');
  const labels = {
    all:'顯示所有入口',
    land:'標出陸地；草坡與沙丘也能從河口與海岸找到。',
    fresh:'標出淡水：山地冷水溪流、湖泊與池塘。',
    shore:'標出河口與海岸；包含也可從陸地找到的海岸沙丘。',
    sea:'標出海洋：近岸淺海、海面到深海。'
  };
  const map = document.querySelector('.map-scroller');
  const pins = [...map.querySelectorAll('.hotspot')];
  function orderMapLinks(group) {
    // All entries remain available. On entering the map, keyboard and assistive
    // navigation encounter this group's pins before the unrelated mountains.
    const matches = pin => group !== 'all' && pin.classList.contains('highlighted');
    const sorted = [...pins.filter(matches), ...pins.filter(x=>!matches(x))];
    const order = [...map.querySelectorAll('.hotspot')];
    if (sorted.some((pin,i)=>pin!==order[i])) sorted.forEach(pin=>pin.parentElement.append(pin));
  }
  // Keep the focus on the group control; pan the drawing, never the whole page.
  function frameSelection(group) {
    if (!map || map.scrollWidth <= map.clientWidth) return;
    if (group === 'all') return;
    const selected = pins.filter(pin=>pin.classList.contains('highlighted'));
    if (!selected.length) return;
    const box = map.getBoundingClientRect(), inset = 6;
    const xs = selected.map(pin => pin.getBoundingClientRect());
    const left = Math.min(...xs.map(x=>x.left)) - box.left + map.scrollLeft;
    const right = Math.max(...xs.map(x=>x.right)) - box.left + map.scrollLeft;
    if (left >= map.scrollLeft + inset && right <= map.scrollLeft + map.clientWidth - inset) return;
    const center = (left + right - map.clientWidth) / 2;
    map.scrollLeft = right-left <= map.clientWidth-2*inset ? center : left-inset;
  }
  const textReturns=entries.filter(entry=>entry.id?.startsWith('map-text-')).map(entry=>'#'+entry.id);
  function select(key, write = false){
    const group = valid.has(key) ? key : 'all';
    const searchOrigin=new URLSearchParams(location.search).get('searchReturn');
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.highlight === group));
    for(const entry of entries){
      entry.classList.toggle('highlighted',group !== 'all' && (entry.dataset.habitats ?? '').split(/\s+/).includes(group));
      const target = new URL(entry.href, location.href);
      if(group === 'all')target.searchParams.delete('group');
      else target.searchParams.set('group',group);
      if(searchOrigin)target.searchParams.set('searchReturn',searchOrigin);
      else target.searchParams.delete('searchReturn');
      entry.href=target.pathname+target.search+target.hash;
    }
    status.textContent=labels[group];
    orderMapLinks(group);
    frameSelection(group);
    if(write){
      const url = new URL(location.href);
      if(textReturns.includes(url.hash))url.hash='';
      if(group === 'all')url.searchParams.delete('group');
      else url.searchParams.set('group',group);
      history.replaceState(history.state,'',url);
    }
  }
  const restore = () => select(new URLSearchParams(location.search).get('group'));
  buttons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.highlight,true)));
  addEventListener('popstate',restore);
  restore();
  // Let ordinary fragment navigation handle the anchor and the browser own
  // Back/Forward. Open its disclosure before the initial fragment scroll.
  if(textReturns.includes(location.hash)){
    const anchor=document.getElementById(location.hash.slice(1));
    if(anchor){
      anchor.closest('details').open=true;
      requestAnimationFrame(()=>anchor.focus({preventScroll:true}));
    }
  }
})();
