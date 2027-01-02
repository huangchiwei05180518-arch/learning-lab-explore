/* Two entry anchors share one rocky-shore and reef scene. */
(() => {
  const stage = document.querySelector('.sv-stage') ?? document.querySelector('#viewport');
  const scene = document.querySelector('#scene');
  if(!stage || !scene) return;
  const routes = {
    intertidal: {label:'潮間帶',hint:'看左幅：上有藤壺，下有石蓴；笠螺緊貼岩面。',bounds:['11%','9%','46%','59%']},
    nearshore: {label:'近岸淺海',hint:'看右幅水下礁體：找出像小樹的海雞冠。',bounds:['13%','60%','37%','68%']}
  };
  const panel=document.createElement('div');
  panel.className='coast-region';
  const nav=document.createElement('nav');
  nav.setAttribute('aria-label','選擇場景起點');
  const note=document.createElement('p');
  note.className='scene-reading-guide';
  note.setAttribute('role','status');
  panel.append(nav,note);
  stage.before(panel);
  const controls={};
  const marker=document.createElement('div');
  marker.className='coast-zone-marker';
  marker.setAttribute('aria-hidden','true');
  scene.append(marker);
  const heading = document.querySelector('h1');
  const originalHeading = heading?.textContent;
  // On enlargement the shared viewer starts at its upper left. Pan only the
  // scene (never the page/focus), once per explicit zoom or habitat change.
  function revealSelectedRegion(){
    if(marker.hidden || !stage.classList.contains('sv-zoomed'))return;
    const target=marker.getBoundingClientRect(), view=stage.getBoundingClientRect();
    stage.scrollLeft+=target.left+target.width/2-(view.left+stage.clientLeft+stage.clientWidth/2);
    stage.scrollTop+=target.top+target.height/2-(view.top+stage.clientTop+stage.clientHeight/2);
  }
  function choose(){
    const key=location.hash.slice(1);
    const item=Object.hasOwn(routes,key)?routes[key]:null;
    if (heading) heading.textContent = key === 'nearshore' ? '水下的礁體，住著誰？' : originalHeading;
    for(const [id,link] of Object.entries(controls)){
      if(id===key)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    note.textContent=item ? item.hint : '從左幅的退潮岩池，或右幅的水下礁體開始。';
    marker.hidden=!item;
    if(item){
      ['--top','--left','--width','--height'].forEach((property,index)=>marker.style.setProperty(property,item.bounds[index]));
      revealSelectedRegion();
    }
  }
  for(const [key,item] of Object.entries(routes)){
    const anchor=document.createElement('a');
    anchor.href='#'+key;
    anchor.textContent=item.label;
    controls[key]=anchor;
    nav.append(anchor);
  }
  // The shared observer fits again after scrollbars appear. Read the final
  // geometry on the next painted layout, not the first pre-scrollbar size.
  if(typeof MutationObserver==='function')new MutationObserver(()=>{
    if(stage.classList.contains('sv-zoomed') && !marker.hidden)
      requestAnimationFrame(()=>requestAnimationFrame(revealSelectedRegion));
  }).observe(stage,{attributes:true,attributeFilter:['class']});
  addEventListener('hashchange',choose);
  addEventListener('popstate',choose);
  choose();
})();
