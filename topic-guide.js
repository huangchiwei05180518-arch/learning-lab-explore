// Carry the exact filtered result and fragment across the in-island stops.
// Every guide/entrance link also works with JavaScript disabled.
(()=>{
  const back=document.querySelector('[data-back]');
  const raw=new URLSearchParams(location.search).get('searchReturn');
  if(!back||!raw)return;
  let original;
  try{original=new URL(raw,location.href);}catch{return;}
  if(original.origin!==location.origin||original.username||original.password||
     original.pathname.replace(/\.html$/,'')!==new URL(back.href).pathname.replace(/\.html$/,''))return;
  back.href=original.href;
  back.textContent='回搜尋結果';
  for(const link of document.querySelectorAll('.station')){
    const dest=new URL(link.href);
    dest.searchParams.set('returnTo',original.pathname+original.search+original.hash);
    link.href=dest.href;
  }
})();
