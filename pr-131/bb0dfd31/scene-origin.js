/* Only return to known bands that actually link to this scene. Keep forest-origin behavior unchanged. */
(() => {
  const query = new URLSearchParams(location.search);
  const scene = location.pathname.split('/').pop().replace(/\.html$/, '') + '.html';
  const group=query.get('group'),searchOrigin=query.get('searchReturn');
  if (query.get('from') === 'forest' && (query.get('via') === 'eco-map'||searchOrigin) &&
      ['ecosystem-broadleaf.html','ecosystem-mixed.html','ecosystem-conifer.html'].includes(scene)) {
    const forest = new URL('ecosystem-forest.html', location.href);
    if(query.get('via')==='eco-map'){
      forest.searchParams.set('from','eco-map');
      if(['land','fresh','shore','sea'].includes(group))forest.searchParams.set('group',group);
      if(query.get('mapText')==='forest')forest.searchParams.set('mapText','forest');
    }
    if(searchOrigin)forest.searchParams.set('searchReturn',searchOrigin);
    const link = document.querySelector('body > header > a:first-child');
    if (link) {
      link.href = forest.pathname + forest.search;
      link.textContent = '← 返回森林入口';
    }
    return;
  }
  const origin = query.get('band');
  const route = location.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/, '');
  if (!Object.hasOwn(window.mountainBands ?? {}, origin)) return;
  const band = window.mountainBands[origin];
  if (!band.scene.some(([href]) => href === route + '.html')) return;
  const returnLink = document.querySelector('body > header > a:first-child');
  if (!returnLink) return;
  const carry=href=>{
    const mapped=query.get('from')==='eco-map';
    if(!mapped&&!searchOrigin)return href;
    const url=new URL(href,location.href);
    if(mapped){
      url.searchParams.set('from','eco-map');
      if(['land','fresh','shore','sea'].includes(group))url.searchParams.set('group',group);
      if(query.get('mapText')==='mountain')url.searchParams.set('mapText','mountain');
    }
    if(searchOrigin)url.searchParams.set('searchReturn',searchOrigin);
    return url.pathname+url.search+url.hash;
  };
  returnLink.href = carry('ecosystem-mountain-band.html?zone=' + encodeURIComponent(origin));
  returnLink.textContent = '← 回到' + band.name;
  const overview = document.createElement('a');
  overview.href = carry('ecosystem-alpine.html#band-'+encodeURIComponent(origin));
  overview.textContent = '山地總覽';
  returnLink.after(overview);
})();
