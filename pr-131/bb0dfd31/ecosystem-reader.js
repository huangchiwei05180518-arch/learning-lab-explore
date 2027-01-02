(() => {
  const api = window.ReadingControls;
  const source = document.querySelector('[data-book-source]');
  const stage = document.querySelector('[data-book-stage]');
  const nav = document.querySelector('[data-book-controls]');
  if (!source || !stage || !nav || !api) return;
  const prev=nav.querySelector('[data-prev]'), next=nav.querySelector('[data-next]');
  const picker=nav.querySelector('select'), counter=document.querySelector('[data-book-number]');
  const chapters=[...source.querySelectorAll('[data-spread]')].map(section=>{
    const [title,...all]=section.children;
    return {key:section.dataset.spread,section,title,all,blocks:all.filter(x=>!x.matches('.field-jump'))};
  }).filter(c=>c.title&&c.blocks.length);
  if (!chapters.length) return;

  const visible=document.createElement('section');
  visible.className='book-slide book-visible';
  visible.tabIndex=-1;
  const ruler=document.createElement('section');
  ruler.className='book-slide book-ruler';
  ruler.inert=true;
  ruler.setAttribute('aria-hidden','true');
  stage.append(visible,ruler);
  let pages=[],current=0,position=null,mode=api.mode(),frame=0,scrollFrame=0;
  const lock=api.lockScroll();
  const ui=api.create(value=>{
    if(value===mode)return;
    mode=value; apply(position,true);
  });
  function clone(node) {
    const copy=node.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    copy.querySelectorAll('input[type=radio]').forEach(n=>n.removeAttribute('name'));
    copy.querySelectorAll('details').forEach(n=>{n.open=true});
    if(copy.matches('details'))copy.open=true;
    return copy;
  }
  function fits(page) {
    ruler.replaceChildren(clone(page.chapter.title), ...page.blocks.map(clone));
    return ruler.offsetHeight<=stage.clientHeight;
  }
  function buildPages() {
    const result=[];
    for(const chapter of chapters){
      let page={chapter,first:0,blocks:[]};
      for(const [i,block] of chapter.blocks.entries()){
        const proposal={...page,blocks:[...page.blocks,block]};
        if(!page.blocks.length||fits(proposal)){page=proposal;continue}
        result.push(page);
        page={chapter,first:i,blocks:[block]};
      }
      result.push(page);
    }
    return result;
  }
  function requested(){
    const h=location.hash.slice(1);
    if(h==='habitats')return {key:'habitats',first:0};
    const m=/^page=([a-z\d-]+)(?:\.(\d+))?$/.exec(h);
    if(m)return {key:m[1],first:Number(m[2]||0)};
    let id=h;
    try{id=decodeURIComponent(h)}catch{}
    const target=document.getElementById(id);
    const chapter=chapters.find(c=>c.section.id===id||c.title.contains(target)||c.blocks.some(b=>b.contains(target)));
    return chapter?{key:chapter.key,first:Math.max(0,chapter.blocks.findIndex(b=>b.contains(target)))}:null;
  }
  function normalize(pos){
    // Alpine card-only chapter is now part of the observation summary.
    if(pos?.key==='cards' && document.getElementById('alpine-related-cards')){
      const c=chapters.find(c=>c.key==='practice');
      pos={key:'practice',first:Math.max(0,c.blocks.findIndex(b=>b.id==='alpine-related-cards'))};
    }
    // Legacy estuary comparison blocks moved intact to a dedicated chapter.
    if(pos?.key==='concept-2' && pos.first>=1 && chapters.some(c=>c.key==='roots-comparison')){
      pos={key:'roots-comparison',first:0};
    }
    const chapter=chapters.find(c=>c.key===pos?.key)||chapters[0];
    return {key:chapter.key,first:Math.max(0,Math.min(chapter.blocks.length-1,pos?.first||0))};
  }
  function chapterFor(pos){return chapters.find(c=>c.key===pos.key)}
  function setURL(){
    const hash=position.key==='habitats'&&position.first===0?'habitats':`page=${position.key}${position.first?'.'+position.first:''}`;
    api.replace(mode,hash);
  }
  function state(){
    const chapter=chapterFor(position);
    let prefix;
    if(mode==='paged'){
      picker.value=String(current);
      prev.disabled=current===0;
      next.disabled=current===pages.length-1;
      prefix=`${current+1} / ${pages.length}`;
    }else{
      const n=chapters.indexOf(chapter);
      picker.value=String(n);
      prev.disabled=n===0;
      next.disabled=n===chapters.length-1;
      prefix=`${n+1} / ${chapters.length}`;
    }
    counter.textContent=prefix;
    ui.update(mode,`${prefix} · ${chapter.title.textContent.trim()}`);
    setURL();
  }
  function showPage(index,{focus=false,reset=true,exact=null}={}){
    current=Math.max(0,Math.min(index,pages.length-1));
    const page=pages[current];
    if(!page)return;
    const y=stage.scrollTop,active=document.activeElement;
    // The former page's original nodes go back to their source before mounting the next page.
    const former=chapters.find(c=>visible.contains(c.title));
    if(former)restoreChapter(former);
    visible.replaceChildren(page.chapter.title,...page.blocks);
    stage.classList.toggle('book-overflow',!fits(page));
    ruler.replaceChildren();
    position=exact??{key:page.chapter.key,first:page.first};
    state();
    if(reset){
      const target=page.chapter.blocks[position.first];
      stage.scrollTop=target&&position.first>page.first?Math.max(0,stage.scrollTop+target.getBoundingClientRect().top-stage.getBoundingClientRect().top-6):0;
    }else stage.scrollTop=y;
    if(focus)visible.focus({preventScroll:true});
    else if(visible.contains(active))active.focus({preventScroll:true});
  }
  function fillOptions(items){
    picker.replaceChildren(...items.map((item,i)=>{
      const option=document.createElement('option');
      option.value=String(i);
      option.textContent=`${i+1} · ${item.title.textContent.trim()}`;
      return option;
    }));
  }
  function locate(pos){
    return Math.max(0,pages.findLastIndex(page=>page.chapter.key===pos.key&&page.first<=pos.first));
  }
  function restoreChapter(chapter){
    chapter.section.replaceChildren(chapter.title,...chapter.all);
  }
  function repaginate(reset){
    if(mode!=='paged')return;
    const ratio=stage.clientHeight<310?.28:.38;
    stage.style.setProperty('--book-photo-height',`${Math.round(stage.clientHeight*ratio)}px`);
    pages=buildPages();
    fillOptions(pages.map(p=>p.chapter));
    showPage(locate(position),{reset,exact:position});
  }
  function goScroll(pos,focus){
    position=normalize(pos);
    const chapter=chapterFor(position);
    state();
    lock.place(position.first?chapter.blocks[position.first]:chapter.section,ui.line,focus&&chapter.section);
  }
  function apply(pos,focus=false){
    position=normalize(pos);
    document.body.classList.toggle('book-ready',mode==='paged');
    ui.update(mode,'');
    stage.hidden=mode==='scroll';
    source.hidden=mode==='paged';
    if(mode==='paged'){
      lock.clear();
      repaginate(true);
      if(focus)visible.focus({preventScroll:true});
    }else{
      chapters.forEach(restoreChapter);
      visible.replaceChildren();
      fillOptions(chapters);
      goScroll(position,focus);
    }
  }
  function move(delta){
    if(mode==='paged')showPage(current+delta,{focus:true});
    else {
      const index=Math.max(0,Math.min(chapters.length-1,chapters.indexOf(chapterFor(position))+delta));
      goScroll({key:chapters[index].key,first:0},true);
    }
  }
  for(const chapter of chapters){
    chapter.section.tabIndex=-1;
  }
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  picker.onchange=()=>{if(mode==='paged')showPage(+picker.value,{focus:true});else goScroll({key:chapters[+picker.value].key,first:0},true)};
  const restore=()=>{mode=api.mode();apply(requested())};
  addEventListener('hashchange',restore);
  addEventListener('popstate',restore);
  document.addEventListener('keydown',event=>{
    if(mode!=='paged'||event.altKey||event.ctrlKey||event.metaKey||event.target.closest?.('a,button,select,summary,input,textarea,[contenteditable],dialog'))return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();
      move(event.key==='ArrowLeft'?-1:1);
    }
  });
  addEventListener('scroll',()=>{
    if(mode!=='scroll'||scrollFrame||lock.locked)return;
    scrollFrame=requestAnimationFrame(()=>{
      scrollFrame=0;
      if(mode!=='scroll'||lock.locked)return;
      const line=ui.line()+5;
      const chapter=chapters.findLast(c=>c.section.getBoundingClientRect().top<=line)||chapters[0];
      const first=Math.max(0,chapter.blocks.findLastIndex(b=>b.getBoundingClientRect().top<=line));
      if(chapter.key!==position.key||first!==position.first){
        position={key:chapter.key,first};state();
      }
    });
  },{passive:true});

  nav.hidden=false;
  counter.hidden=false;
  restore();
  new ResizeObserver(()=>{
    if(mode!=='paged'||stage.clientHeight===0)return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>repaginate(false));
  }).observe(stage);
})();
