// Preserve the source section across the existing Moon routes.
(() => {
  const pages=new Set(['moon.html','moon-research.html','moon-phase.html','radio.html']);
  const allowed=new Set([...pages,'galaxy.html','index.html','articles.html','explore.html']);
  const experiments=new Set(['moon-phase.html','radio.html']);
  const leaf = path => (path.split('/').filter(Boolean).pop() || 'index').replace(/\.html$/, '') + '.html';
  const here=new URL(location.href), fromGalaxy=here.searchParams.get('from')==='galaxy';
  const returnLink=document.querySelector('[data-moon-return]');
  let source=null;
  try {const raw=here.searchParams.get('returnTo');if(raw){const url=new URL(raw,location.href);if(url.origin===location.origin&&allowed.has(leaf(url.pathname))&&leaf(url.pathname)!==leaf(here.pathname))source=url;}}catch{}
  if(returnLink&&source){returnLink.href=source.pathname+source.search+source.hash;const labels={'index.html':'← 回首頁','galaxy.html':source.hash.startsWith('#solar-')?'回到剛才的天體':'← 回到銀河系導覽','articles.html':'← 回到搜尋結果','explore.html':'← 回到探索導覽','moon-phase.html':'← 回到月相實驗','radio.html':'← 回到無線電實驗'};returnLink.textContent=labels[leaf(source.pathname)]||'← 回到剛才的閱讀位置';}
  else if(returnLink&&fromGalaxy){returnLink.href='galaxy.html#solar-earth';returnLink.textContent='← 回到銀河系導覽';}
  else if(returnLink&&experiments.has(leaf(here.pathname))){returnLink.href='index.html';returnLink.textContent='← 回首頁';}
  function enrich(link){
    if(link===returnLink||link.hasAttribute?.('data-reading-recommendation')||
      link.closest?.('[data-article-context]'))return;
    const target=new URL(link.href,location.href);
    if(target.origin!==location.origin||!pages.has(leaf(target.pathname))||leaf(target.pathname)===leaf(here.pathname))return;
    const current=new URL(location.href);if(current.href.length>2500)current.searchParams.delete('returnTo');
    const section=link.closest?.('main > section[id], main .alp-section[id], #article-more');
    // The galaxy selector records the active topic as its fragment.
    if(section&&(leaf(current.pathname)!=='galaxy.html'||!current.hash))current.hash=section.id;
    if(link.hasAttribute?.('data-phase-continuation')){
      // Only the two explicit phase links carry the current observation.
      const from=leaf(current.pathname), to=leaf(target.pathname);
      const sliderId=from==='moon.html'&&to==='moon-phase.html'&&section?.id==='phases'
        ? 'phaseAngle'
        : from==='moon-phase.html'&&to==='moon.html'&&['#phases','#page=3'].includes(target.hash)
          ? 'position' : null;
      const raw=sliderId?document.getElementById(sliderId)?.value:null;
      if(raw!=null&&/^\d{1,3}(?:\.\d+)?$/.test(raw)&&Number(raw)<=360){
        const angle=String(Math.round(Number(raw)));
        target.searchParams.set('angle',angle);
        current.searchParams.set('angle',angle);
      }
    }
    target.searchParams.set('returnTo',current.pathname+current.search+current.hash);
    if(fromGalaxy)target.searchParams.set('from','galaxy');
    link.href=target.pathname+target.search+target.hash;
  }
  document.querySelectorAll('a[href]').forEach(enrich);
  for(const eventName of ['click','pointerdown','focusin','contextmenu'])document.addEventListener(eventName,event=>{const link=event.target.closest('a[href]');if(link)enrich(link)},true);
})();
