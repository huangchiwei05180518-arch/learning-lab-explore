import {findDiagram,diagramEntry} from '../diagram-entry.js?v=1';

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
      // Removing a live iframe resets its instruments. Keep only the
      // active diagram's ancestors mounted while following a related link.
      const retained=body.querySelector(':scope > .city-diagram:not([hidden])');
      stack.push({nodes:retained?[]:[...body.childNodes],title:title.textContent,hall:hall.textContent,
        scroll:dialog.scrollTop,retained,focus:retained?trigger:document.activeElement});
      if(retained)retained.hidden=true;
      else body.replaceChildren();
      title.textContent=view.title;hall.textContent=view.context;
      dialog.scrollTop=0;close.focus({preventScroll:true});
    }else showDialog('resource',view.title,trigger,view.context);
    back.hidden=!stack.length;
    return ++request;
  }
  back.onclick=()=>{
    const previous=stack.pop();
    if(!previous)return;
    ++request;
    if(previous.retained){
      body.querySelector(':scope > .city-diagram:not([hidden])')?.remove();
      previous.retained.hidden=false;
    }else body.replaceChildren(...previous.nodes);
    title.textContent=previous.title;hall.textContent=previous.hall;
    back.hidden=!stack.length;dialog.scrollTop=previous.scroll;
    (previous.focus?.isConnected?previous.focus:close).focus({preventScroll:true});
  };
  function reset(){
    ++request;stack.length=0;back.hidden=true;
  }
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
    ['assets/lake-duck.jpg',[3000,1600]]
  ]);
  // UI metadata for habitat cards only. The optional search thumbnail
  // must never replace the original link, caption or article image.
  const habitatPhotos=new Map([
    ['assets/card-diagrams/reef-building-coral.svg',[520,345]],
    ['assets/coast-limpet.jpg',[2304,1728,'assets/search-thumbs/coast-limpet.webp']],
    ['assets/eco-anglerfish.webp',[600,450]],
    ['assets/eco-bamboo.webp',[1280,854,'assets/search-thumbs/eco-bamboo.webp']],
    ['assets/eco-dune.webp',[1440,960,'assets/search-thumbs/eco-dune.webp']],
    ['assets/eco-evidence-crab.webp',[1200,900,'assets/search-thumbs/eco-evidence-crab.webp']],
    ['assets/eco-evidence-cypress.webp',[1200,799]],
    ['assets/eco-evidence-squirrel.webp',[1200,802,'assets/search-thumbs/eco-evidence-squirrel.webp']],
    ['assets/eco-fir.webp',[1280,853,'assets/search-thumbs/eco-fir.webp']],
    ['assets/eco-juniper.jpg',[1280,853,'assets/search-thumbs/eco-juniper.webp']],
    ['assets/eco-proof-juniper-needles.webp',[1200,900]],
    ['assets/eco-proof-squirrel-belly.webp',[1200,900]],
    ['assets/eco-proof-stony-coral-colony.webp',[1200,802]],
    ['assets/eco-proof-stony-coral-polyps.webp',[1000,1000,'assets/search-thumbs/eco-proof-stony-coral-polyps.webp']],
    ['assets/eco-stream-salmon.webp',[1040,780,'assets/search-thumbs/eco-stream-salmon.webp']],
    ['assets/forest-fir-foliage.jpg',[1100,729,'assets/search-thumbs/forest-fir-foliage.webp']],
    ['assets/lake-cattail.jpg',[1064,1416,'assets/search-thumbs/lake-cattail.webp']]
  ]);
  function loadingPhoto(asset,frame){
    const box=element('div');
    const status=element('div',null,{role:'status',style:'display:grid;place-items:center;gap:.5rem;min-height:9rem;padding:.75rem;background:#e6eeeb;color:#173d35;border-radius:.5rem;text-align:center'});
    const retry=button('重新載入圖片',loadPhoto);
    box.append(status);
    const habitat=habitatPhotos.get(asset.path);
    const [width,height,preview]=habitat||photoSizes.get(asset.path)||[];
    let usePreview=frame&&preview&&(!habitat||matchMedia('(max-width:480px)').matches);
    if(habitat){
      status.style.cssText+=';align-content:center;line-height:1.35;padding:.5rem;gap:.35rem';
      retry.className='action-button';
    }
    // Match both the intrinsic maximum and the scaled image on small
    // screens. A fixed loading height can move the close button twice.
    if(habitat||preview){
      box.style.cssText='max-width:'+width+'px;margin-inline:auto';
      status.style.aspectRatio=width+'/'+height;
      status.style.minHeight='0';
    }
    let current;
    function loadPhoto(){
      const img=current=element('img',null,{alt:asset.alt||''});
      if(width){
        img.width=width;img.height=height;
        img.style.cssText='max-width:100%;height:auto;object-fit:contain';
        // Rounded thumbnail dimensions must not reflow a tall or multi-photo card.
        if(habitat)img.style.aspectRatio=width+'/'+height;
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
        if(habitat)usePreview=false; // Retry the original if the thumbnail is unavailable.
        status.replaceChildren(element('span','圖片暫時無法顯示'),element('span','▧ '+asset.alt,{role:'img','aria-label':asset.alt}),retry);
      };
      img.src=usePreview?preview:asset.path;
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
    const withStatus=habitatPhotos.has(asset.path)||photoSizes.has(asset.path);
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
    if(data.article&&!pointLink){
      const board=findDiagram(articlePath(data.article)?.file);
      actions.append(button(board?'原地看圖解':data.articleTitle||'同頁讀文章',()=>article(data.article,null,place)));
    }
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
  // The diagram owns its CSS, controls and image viewer. Never clone a
  // partial article into the city or run the board scripts in the 3D scene.
  // Some old habitat chapters now mark photo credits. Enter the live
  // comparison instead. Keep the original links *inside* the diagram.
  function diagramStart(file,section){
    if(!section||section==='#page=start'||section==='#story-start')return {hash:'#diagram'};
    const scene=Object.values(routes.scenes).find(row=>
      '#'+row.section===section&&row.article&&articlePath(row.article)?.file===file);
    switch(scene?.id){
      case 'ecosystem-broadleaf':return {hash:'#diagram',forest:'broad'};
      case 'ecosystem-mixed':return {hash:'#diagram',forest:'mixed'};
      case 'ecosystem-conifer':return {hash:'#diagram',forest:'conifer'};
      case 'ecosystem-forest':
      case 'ecosystem-ridge':return {hash:'#diagram'};
      case 'ecosystem-grass':return {hash:'#alpine-board-roots'};
      case 'ecosystem-nearshore':return {hash:'#page=practice'};
      default:return {hash:section};
    }
  }
  function showDiagram(file,name,trigger,place,section){
    const token=open({title:name,context:place||'原地看圖解'},trigger);
    const start=diagramStart(file,section);
    const panel=element('div',null,{class:'city-diagram'});
    panel.dataset.reader=file;
    body.append(panel);
    function draw(retry=false){
      const status=element('p','正在開啟圖解…',{class:'city-article-note',role:'status'});
      const frame=element('iframe',null,{title:name+' · 圖解',class:'city-diagram-frame'});
      // Same-origin boards reuse the live catalogue, including in a
      // cache-disabled browser. The child keeps its own term dialog.
      frame.islandCatalog={cards:[...cards.values()],routes};
      const address=new URL(file,location.href);
      address.searchParams.set('view','island-diagram');
      address.hash=start.hash;
      if(retry)address.searchParams.set('retry',String(Date.now()));
      const again=button('重新載入圖解',()=>draw(true));
      const active=()=>token===request&&dialog.open&&panel.contains(frame);
      const slow=setTimeout(()=>{if(active())status.append(again);},8000);
      function failed(){
        clearTimeout(slow);
        if(!active())return;
        frame.remove();
        status.removeAttribute('aria-busy');
        status.setAttribute('role','alert');
        status.replaceChildren('圖解暫時無法載入。',again,link('在新分頁開啟圖解',address.href));
      }
      frame.onerror=failed;
      frame.onload=()=>{
        clearTimeout(slow);
        if(!active())return;
        const doc=frame.contentDocument;
        if(!doc?.querySelector('main#diagram'))return failed();
        const wasRetry=status.contains(document.activeElement);
        status.remove();
        frame.removeAttribute('aria-busy');
        const focus=start.forest?doc.querySelector('[data-fm-mode="'+start.forest+'"]'):
          start.hash!=='#diagram'&&doc.getElementById(start.hash.slice(1));
        if(focus){
          if(start.forest)focus.click();
          // The island reader has no full-page sticky navigation.
          focus.style.scrollMarginTop='16px';
          doc.defaultView.scrollBy({top:focus.getBoundingClientRect().top-16,behavior:'instant'});
        }
        if(wasRetry)frame.focus({preventScroll:true});
        doc.addEventListener('click',event=>{
          if(event.defaultPrevented||!ordinary(event))return;
          const anchor=event.target.closest('a[href]');
          if(!anchor||anchor.hasAttribute('download'))return;
          const target=articlePath(anchor.href);
          if(!target||target.file===file||!findDiagram(target.file))return;
          event.preventDefault();
          // A reciprocal link returns to the live instrument, not a copy.
          const earlier=stack.findIndex(view=>view.retained?.dataset.reader===target.file);
          if(earlier>=0){
            while(stack.length>earlier)back.onclick();
          }else article(anchor.href,anchor,place);
        },true);
        doc.addEventListener('keydown',event=>{
          if(event.key==='Escape'&&!event.defaultPrevented&&!doc.querySelector('dialog[open]')){
            event.preventDefault();dialog.close();
          }
        });
      };
      frame.setAttribute('aria-busy','true');
      frame.src=address.href;
      panel.replaceChildren(status,frame);
    }
    draw();
  }
  async function article(href,trigger,place,summary){
    const target=articlePath(href);
    if(!target)return;
    const board=findDiagram(target.file);
    if(board)return showDiagram(target.file,board.name,trigger,place,target.address.hash);
    const anchor=decodeURIComponent(target.address.hash.slice(1));
    const id=open({title:'讀文章',context:place||'原地閱讀'},trigger);
    async function render(){
      body.replaceChildren(element('p','正在載入文章…',{class:'city-article-note',role:'status'}));
      try{
        const {main,heading}=await load(target.file);
        if(id!==request||!dialog.open)return;
        if(main.id==='diagram')return showDiagram(target.file,heading,trigger,place,target.address.hash);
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
      const label=item.article&&diagramEntry(item.article)?'圖解 · '+item.name:item.name;
      list.append(button(label,action));
    }
    body.append(list);
  }
  return {card,article,topic,reset};
}
