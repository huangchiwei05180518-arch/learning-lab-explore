// The author pages have their own in-page tables of contents and questions.
// Retain those anchors and use the lab's existing per-article progress store.
(()=>{
  const main=document.getElementById('diagram');
  const meta=main.querySelector('[data-reading-article]');
  const chapters=[...main.querySelectorAll('section[id]:not(#sources)')];
  const progress=typeof labReadingProgress!=='undefined'&&labReadingProgress?.attach(main,[meta,...chapters]);
  if(progress&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const active=entries.findLast(r=>r.isIntersecting);
      if(active)progress.visit(active.target);
    },{rootMargin:'0px 0px -55% 0px'});
    for(const chapter of chapters)observer.observe(chapter);
  }
  // A closed disclosure must reopen on a return to its own term link.
  function reveal(){
    const card=document.getElementById(location.hash.slice(1));
    if(card?.matches('details.card'))card.open=true;
  }
  reveal();
  addEventListener('hashchange',reveal);
  if(document.documentElement.classList.contains('island-diagram'))return;

  const site=document.querySelector('[data-go-site]');
  const back=document.querySelector('[data-article-context] a');
  const directory=new URL('articles.html',location.href);
  const params=new URLSearchParams(location.search);
  const toGuide=params.has('guideSearch');
  const raw=params.get(toGuide?'guideSearch':'searchReturn');
  if(!raw)return;
  let source;
  try{source=new URL(raw,location.href);}catch{return;}
  if(source.origin!==directory.origin||source.username||source.password||
      source.pathname.replace(/\.html$/,'')!==directory.pathname.replace(/\.html$/,''))return;
  // Only carry the result page to the island. Never reflect an arbitrary URL.
  const path=source.pathname+source.search+source.hash;
  const withReturn=(link,param)=>{
    const target=new URL(link.href);
    target.searchParams.set(param,path);
    link.href=target.href;
  };
  if(toGuide)withReturn(back,'searchReturn');
  withReturn(site,'returnTo');
})();
