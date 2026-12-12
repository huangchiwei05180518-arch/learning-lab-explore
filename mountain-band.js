(() => {
  const query = new URLSearchParams(location.search);
  const group = query.get('group');
  const searchOrigin=query.get('searchReturn');
  const key=query.get('zone');
  const data=window.mountainBands;
  const item=data&&Object.hasOwn(data,key)?data[key]:null;
  function carry(href) {
    const url = new URL(href, location.href);
    const file=url.pathname.split('/').pop()?.replace(/\.html$/,'');
    if (query.get('from') === 'eco-map') {
      url.searchParams.set('from','eco-map');
      if (['land', 'fresh', 'shore', 'sea'].includes(group)) url.searchParams.set('group', group);
      if(query.get('mapText')==='mountain'){
        if(file==='ecosystems')url.hash='map-text-mountain';
        else url.searchParams.set('mapText','mountain');
      }
    }
    if(searchOrigin)url.searchParams.set('searchReturn',searchOrigin);
    if(item&&file==='ecosystem-alpine')url.hash='band-'+key;
    return url;
  }

  for (const link of document.querySelectorAll('header a[href], #band-nav a[data-band]')) {
    link.href = carry(link.href);
    if (item && link.dataset?.band === key) link.setAttribute('aria-current', 'page');
  }
  // The static directory also serves a direct entry or an outdated zone URL.
  if (!item) return;

  document.title = item.name + '｜互動知識實驗室';
  document.querySelector('#band-title').textContent = item.name;
  document.querySelector('#band-tag').textContent = item.tag;
  document.querySelector('#band-body').textContent = item.body;
  const display = document.querySelector('#band-scenes');
  display.hidden = !item.scene.length;
  for (const [href, , title, caption] of item.scene) {
    const a = document.createElement('a');
    a.className = 'scene';
    const destination = carry(href);
    destination.searchParams.set('band', key);
    a.href = destination;
    const img = document.createElement('img');
    img.src = 'assets/ecology-profile-art.svg#' + href.replace(/\.html$/, '') + '-cover';
    img.alt = title;
    const name = document.createElement('strong');
    name.textContent = title;
    const p = document.createElement('p');
    p.textContent = caption;
    a.append(img, name, p);
    display.append(a);
  }
  if (item.notice) {
    const p = document.querySelector('#band-notice');
    p.hidden = false;
    p.textContent = item.notice;
  }
})();
