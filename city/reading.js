const ordinary = event => !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.button===0;
const leaf = url => url.pathname.split('/').pop()?.replace(/\.html$/,'') || '';

export function element(tag,text,attrs={}) {
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
  return node;
}

export function cityReading({body,title,hall,dialog,back,close,showDialog,cards,routes,chooseDestination}) {
  const stack=[], pages=new Map(), allowed=new Map();
  for(const [id,reader] of Object.entries(routes.articles)){
    for(const name of [reader,id])allowed.set(name.replace(/\.html$/,''),reader);
  }
  let request=0;
  const button=(label,action)=>{
    const control=element('button',label,{type:'button'});
    control.onclick=action;
    return control;
  };
  function open(view,trigger) {
    if(dialog.open){
      stack.push({nodes:[...body.childNodes],title:title.textContent,hall:hall.textContent,
        scroll:dialog.scrollTop,focus:document.activeElement});
      title.textContent=view.title;hall.textContent=view.context;
      body.replaceChildren();dialog.scrollTop=0;close.focus({preventScroll:true});
    }else showDialog('resource',view.title,trigger,view.context);
    back.hidden=!stack.length;
    return ++request;
  }
  back.onclick=()=>{
    const previous=stack.pop();
    if(!previous)return;
    ++request;
    body.replaceChildren(...previous.nodes);title.textContent=previous.title;hall.textContent=previous.hall;
    back.hidden=!stack.length;dialog.scrollTop=previous.scroll;
    (previous.focus?.isConnected?previous.focus:close).focus({preventScroll:true});
  };
  dialog.addEventListener('close',()=>{
    ++request;stack.length=0;back.hidden=true;
  });
  function link(label,href){
    return element('a',label,{href,target:'_blank',rel:'noopener noreferrer'});
  }
  // Keep the credit, original link and full image on the source article.
  // A third value is an optional small copy for the in-scene reader.
  const photoSizes=new Map([
    ['assets/mars-viking-mosaic.jpg',[1100,1100,'city/orrery/plates/mars-viking-mosaic.webp']],
    ['assets/mars-dust-devil.jpg',[502,426,'city/orrery/plates/mars-dust-devil.webp']],
    ['assets/card-lunar-mare.webp',[1178,1120,'city/orrery/plates/card-lunar-mare.webp']],
    ['assets/moon-water.jpg',[1280,720,'city/orrery/plates/moon-water.webp']],
    ['assets/earth-moon.jpg',[1571,1580,'city/orrery/plates/earth-moon.webp']],
    ['assets/full-moon.jpg',[1041,694,'city/orrery/plates/full-moon.webp']],
    ['assets/moon-interior.png',[1920,900,'city/orrery/plates/moon-interior.webp']],
    ['assets/apollo-flag.jpg',[1041,1026,'city/orrery/plates/apollo-flag.webp']],
    ['assets/pesticide-garden.jpg',[1400,1236,'city/pesticide-garden.webp']],
    ['assets/pesticide-parasitoid.jpg',[1400,1050,'city/pesticide-parasitoid.webp']],
    ['assets/pesticide-tomatoes.jpg',[1400,927,'city/pesticide-tomatoes.webp']],
    ['assets/coast-barnacles.jpg',[3872,2592]],
    ['assets/eco-oak.jpg',[2048,1536]],
    ['assets/card-radio-telescope.jpg',[1733,1920]],
    ['assets/lake-duck.jpg',[3000,1600]],
    ['assets/eco-juniper.jpg',[1280,853]]
  ]);
  function loadingPhoto(asset,frame){
    const box=element('div');
    const status=element('div',null,{role:'status',style:'display:grid;place-items:center;gap:.5rem;min-height:9rem;padding:.75rem;background:#e6eeeb;color:#173d35;border-radius:.5rem;text-align:center'});
    const retry=button('重新載入圖片',loadPhoto);
    box.append(status);
    const [width,height,preview]=photoSizes.get(asset.path)||[];
    // Match both the intrinsic maximum and the scaled image on small
    // screens. A fixed loading height can move the close button twice.
    if(preview){
      box.style.cssText='max-width:'+width+'px;margin-inline:auto';
      status.style.aspectRatio=width+'/'+height;
      status.style.minHeight='0';
    }
    let current;
    function loadPhoto(){
      const img=current=element('img',null,{alt:asset.alt||''});
      if(photoSizes.has(asset.path)){
        [img.width,img.height]=photoSizes.get(asset.path);
        img.style.cssText='max-width:100%;height:auto;object-fit:contain';
      }
      const slow=setTimeout(()=>{if(current===img)status.append(retry);},8000);
      status.replaceChildren(element('span','圖片載入中…'),element('span',null,{'aria-hidden':'true',style:'width:80%;height:3rem;background:linear-gradient(110deg,#ceded9,#f3f7f5,#ceded9);border-radius:.35rem'}));
      img.onload=()=>{
        clearTimeout(slow);
        if(current!==img)return;
        const restore=retry===document.activeElement;
        if(frame)frame.append(img);
        box.replaceChildren(frame||img);
        if(restore)(frame||close).focus({preventScroll:true});
      };
      img.onerror=()=>{
        clearTimeout(slow);
        if(current!==img)return;
        status.replaceChildren(element('span','圖片暫時無法顯示'),element('span','▧ '+asset.alt,{role:'img','aria-label':asset.alt}),retry);
      };
      img.src=frame&&preview?preview:asset.path;
    }
    loadPhoto();
    return box;
  }
  function enlargePhoto(link,asset){
    link.removeAttribute('target');link.removeAttribute('rel');
    link.addEventListener('click',event=>{
      if(!ordinary(event))return;
      event.preventDefault();
      open({title:'觀察圖像',context:''},link);
      body.append(loadingPhoto(asset));
    });
  }
  function figure(asset){
    const figure=element('figure');
    const withStatus=asset.path==='assets/eco-evidence-crab.webp'||photoSizes.has(asset.path);
    const img=!withStatus&&element('img',null,{src:asset.path,alt:asset.alt||'',loading:'lazy'});
    if(asset.path.startsWith('assets/')){
      const enlarge=link('',asset.path);
      enlarge.setAttribute('aria-label','放大：'+(asset.alt||'圖像'));
      enlargePhoto(enlarge,asset);
      if(withStatus)figure.append(loadingPhoto(asset,enlarge));
      else{enlarge.append(img);figure.append(enlarge);}
    }else figure.append(img);
    const caption=element('figcaption',asset.photoNote||asset.caption||'');
    if(asset.credit){
      caption.append(document.createTextNode('　'),asset.source?link(asset.credit,asset.source):document.createTextNode(asset.credit));
      if(asset.license)caption.append(document.createTextNode(' · '),link(asset.licenseLabel||'授權',asset.license));
    }
    if(caption.childNodes.length)figure.append(caption);
    return figure;
  }
  function card(id,trigger,place,pointLink){
    const data=cards.get(id);
    if(!data)return;
    open({title:data.name,context:place||data.label||'知識卡'},trigger);
    if(data.latin)body.append(element('p',data.latin,{class:'city-latin'}));
    if(data.teaser)body.append(element('p',data.teaser,{class:'city-question'}));
    if(data.photo||data.diagram)body.append(figure(data.photo||data.diagram));
    body.append(element('p',data.description));
    const actions=element('div',null,{class:'city-resources'});
    if(pointLink)actions.append(button(pointLink.label,()=>article(pointLink.href,null,place,pointLink.expand)));
    if(data.article&&!pointLink)actions.append(button(data.articleTitle||'同頁讀文章',()=>article(data.article,null,place)));
    if(data.reference)actions.append(link('資料來源 ↗',data.reference));
    if(data.comparisonPhoto)body.append(figure(data.comparisonPhoto));
    if(data.photo&&data.diagram)body.append(figure(data.diagram));
    body.append(actions);
  }
  function articlePath(href){
    const address=new URL(href,location.href);
    const file=address.origin===location.origin&&allowed.get(leaf(address));
    return file?{file,address}:null;
  }
  function load(file){
    if(!pages.has(file)){
      pages.set(file,fetch(file).then(async response=>{
        if(!response.ok)throw Error('Article unavailable');
        const doc=new DOMParser().parseFromString(await response.text(),'text/html');
        const main=doc.querySelector('main');
        if(!main)throw Error('Article content unavailable');
        main.querySelectorAll('script,iframe,object,embed,form,[data-article-context],.article-footer,.article-toc,.article-classification,.ql-reading-actions,[data-estuary-profile-link]').forEach(node=>node.remove());
        // Reading windows show article content. Interactive stations keep their
        // own controls in the scene, where they can preserve their state.
        main.querySelectorAll('button,input,select,textarea').forEach(node=>node.hidden=true);
        // Change src before importing into the live document, so the browser
        // cannot start a speculative full-size download while it builds the view.
        for(const img of main.querySelectorAll('img[src]')){
          const src=img.getAttribute('src');
          const [w,h,small]=photoSizes.get(src)||[];
          if(!small)continue;
          img.width=w;img.height=h;img.setAttribute('src',small);
          // Several shared lessons have an unlinked photo. Give it the
          // same in-place enlargement as an existing link to the original.
          if(!img.closest('a')){
            const link=doc.createElement('a');
            link.setAttribute('href',src);
            link.setAttribute('aria-label','放大：'+(img.alt||'圖片'));
            img.replaceWith(link);link.append(img);
          }
        }
        return {main,heading:main.querySelector('h1')?.textContent.trim()||doc.title};
      }).catch(error=>{pages.delete(file);throw error;}));
    }
    return pages.get(file);
  }
  function setLinks(root,source){
    for(const node of root.querySelectorAll('*')){
      for(const attr of [...node.attributes])if(/^on/i.test(attr.name))node.removeAttribute(attr.name);
      if(node.matches('img[src]'))node.src=new URL(node.getAttribute('src'),source).href;
      if(!node.matches('a[href]'))continue;
      const raw=node.getAttribute('href'), address=new URL(raw,source);
      if(!['http:','https:'].includes(address.protocol)){node.removeAttribute('href');continue;}
      node.href=address.href;
      node.target='_blank';node.rel='noopener noreferrer';
      if(address.origin!==location.origin)continue;
      const preview=photoSizes.get(raw)?.[2],photo=node.querySelector('img');
      if(preview&&photo){
        enlargePhoto(node,{path:raw,alt:photo.alt});
        photo.addEventListener('error',()=>{photo.src=address.href;},{once:true});
        continue;
      }
      const cardId=leaf(address)==='eco-cards'&&decodeURIComponent(address.hash.slice(1));
      node.addEventListener('click',event=>{
        if(!ordinary(event))return;
        if(cards.has(cardId)){event.preventDefault();card(cardId,node,hall.textContent);}
        else if(articlePath(address.href)){event.preventDefault();article(address.href,node,hall.textContent);}
        else if(chooseDestination(address,()=>dialog.close()))event.preventDefault();
      });
    }
  }
  async function article(href,trigger,place,summary){
    const target=articlePath(href);
    if(!target)return;
    const anchor=decodeURIComponent(target.address.hash.slice(1));
    const id=open({title:'讀文章',context:place||'原地閱讀'},trigger);
    async function render(){
      body.replaceChildren(element('p','正在載入文章…',{class:'city-article-note',role:'status'}));
      try{
        const {main,heading}=await load(target.file);
        if(id!==request||!dialog.open)return;
        title.textContent=heading;
        const reading=element('article',null,{class:'city-article'});
        for(const node of main.children)reading.append(document.importNode(node,true));
        const section=[...reading.querySelectorAll('[id]')].find(node=>node.id===anchor);
        if(summary&&section){
          for(const details of section.querySelectorAll('details')){
            if(details.querySelector('summary')?.textContent.trim()===summary)details.open=true;
          }
        }
        setLinks(reading,target.address);
        for(const node of reading.querySelectorAll('[id]')){
          const old=node.id;
          node.id='city-article-'+old;
          for(const label of reading.querySelectorAll('label[for]'))if(label.htmlFor===old)label.htmlFor=node.id;
        }
        body.replaceChildren(reading);
        if(section)dialog.scrollTop+=section.getBoundingClientRect().top-title.closest('header').getBoundingClientRect().bottom-8;
      }catch{
        if(id!==request||!dialog.open)return;
        body.replaceChildren(element('p','文章暫時未載入。',{class:'city-article-note',role:'alert'}),button('再試一次',render));
      }
    }
    await render();
  }
  function topic(place, records, trigger){
    open({title:'相關教材',context:place},trigger);
    const list=element('div',null,{class:'city-resource-list'});
    for(const item of records){
      const action=item.card
        ? ()=>card(item.card,null,place)
        : ()=>article(item.article,null,place);
      list.append(button(item.name,action));
    }
    body.append(list);
  }
  return {card,article,topic};
}
