/* Restore the map entry and carry the search context through the forest hub. */
(() => {
  const leaf = path => path.split('/').pop().replace(/\.html$/, '') + '.html';
  const query = new URLSearchParams(location.search);
  const {scenes} = labContentRoutes;
  const page = leaf(location.pathname);
  const profile = page === 'ecology-profile.html';
  const mapped = query.get('from')==='eco-map' ||
    (profile && query.get('from')==='forest' && query.get('via')==='eco-map');
  const profileScene = query.get('scene');
  const file = page === 'ecology-profile.html'
    ? Object.keys(scenes).find(key => scenes[key].profile && scenes[key].id === profileScene)
    : page;
  const searchOrigin=query.get('searchReturn');
  if(!mapped&&!(file==='ecosystem-forest.html'&&searchOrigin))return;
  const map = new URL(profile ? 'ecology-profile.html' : 'ecosystems.html', location.href);
  const group = query.get('group');
  if(['land','fresh','shore','sea'].includes(group))map.searchParams.set('group',group);
  const textEntry=query.get('mapText');
  const record = Object.hasOwn(scenes, file) ? scenes[file] : null;
  const expected = record?.mapEntry;
  const parentEntry = profile && (record?.parent === 'ecosystem-forest' ||
    (record?.parent === 'ecosystem-alpine' && textEntry === 'mountain'));
  const coast=['ecosystem-coast.html','ecosystem-nearshore.html'].includes(file);
  if (textEntry && (textEntry===expected || (coast && ['nearshore','intertidal'].includes(textEntry)) ||
      (parentEntry && ['forest','mountain'].includes(textEntry)))) map.hash='map-text-'+textEntry;
  if(searchOrigin)map.searchParams.set('searchReturn',searchOrigin);
  // Carry the map context through the forest hub without replacing its scene origin.
  if (file==='ecosystem-forest.html') {
    document.querySelectorAll('a[href]').forEach(link => {
      const target = new URL(link.href, location.href);
      const scene = leaf(target.pathname);
      if (target.origin !== location.origin || target.searchParams.get('from') !== 'forest' ||
          !Object.hasOwn(scenes, scene) || scenes[scene].parent !== scenes[file].id) return;
      if(mapped){
        target.searchParams.set('via','eco-map');
        if(['land','fresh','shore','sea'].includes(group))target.searchParams.set('group',group);
        if(textEntry==='forest')target.searchParams.set('mapText',textEntry);
      }
      if(searchOrigin)target.searchParams.set('searchReturn',searchOrigin);
      link.href = target.pathname + target.search + target.hash;
    });
  }
  if(!mapped)return;
  const links = page === 'ecology-profile.html'
    ? 'header [data-profile-map-return]'
    : 'header a[href="ecosystems.html"], footer a[href="ecosystems.html"]';
  document.querySelectorAll(links).forEach(link=>{
    link.href = map.pathname + map.search + map.hash;
    link.textContent = profile ? '返回棲地索引' : '← 返回生態環境導覽';
  });
})();
