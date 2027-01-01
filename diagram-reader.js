// Old chapter links remain valid entry points, including search returns,
// card bookmarks and ecology visits. They never expand a second reader.
(()=>{
  const main=document.querySelector('main#diagram');
  if(!main)return;
  const url=new URL(location.href);
  const catalog=url.searchParams.get('view')==='island-diagram'&&window.frameElement?.islandCatalog;
  const embedded=Boolean(catalog);
  // On the island the same-origin host already has the authoritative
  // records. A standalone link loads the regular catalogue and returns.
  const scripts=[];
  if(embedded){
    document.documentElement.classList.add('island-diagram');
    window.knowledgeCardRecords=catalog.cards;
    window.labContentRoutes=catalog.routes;
  }else scripts.push('knowledge-card-data.js','content-route-data.js');
  scripts.push('article-card-return.js');
  if(!embedded&&document.currentScript.hasAttribute('data-ecology'))scripts.push('ecology-reading-context.js?v=return-base-1');
  for(const src of scripts){
    const script=document.createElement('script');
    script.async=false;
    script.src=src+(document.currentScript.hasAttribute('data-topic-reader')?'?v=field-readings-1':'');
    document.head.append(script);
  }
  function restore(){
    let key;
    try{key=decodeURIComponent(location.hash.slice(1))}catch{return}
    if(!key||document.getElementById(key)||key.startsWith('recommend-'))return;
    const section=key.endsWith('sources')?'sources':key==='estuary-water-level'?'birds-tide-mount':
      key==='path-markers'?'compare':key==='phase'||key==='compare-path-markers'?'add-then-square':'diagram';
    const dest=document.getElementById(section)||main;
    if(dest!==main)dest.scrollIntoView({block:'start'});
  }
  restore();
  addEventListener('hashchange',restore);
  if(!embedded)return;
  // Keep an island visitor in the scene. Read external references in a new
  // tab and let the parent handle a request for another in-island diagram.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    const a=event.target.closest('a[href]');
    if(!a||a.getAttribute('href').startsWith('#')||a.hasAttribute('download'))return;
    const dest=new URL(a.href,location.href);
    if(dest.origin===location.origin&&dest.pathname===url.pathname)return;
    a.target='_blank';a.rel='noopener noreferrer';
  });
})();
