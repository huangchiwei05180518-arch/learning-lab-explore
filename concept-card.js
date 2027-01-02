/* 觀念卡：在原地打開的觀念說明。資料在 concept-card-data.js（由 tools/build-concept-cards.py 產生）。
   任何帶 data-concept-card="id" 的連結或按鈕，點一下就在目前頁面打開對應的觀念卡；
   網址帶 ?concept=id 時，載入後直接打開。桌機是置中的卡片，手機從下方滑出、占滿畫面。 */
(()=>{'use strict';
 const D=typeof conceptCardData==='undefined'?null:conceptCardData;if(!D||typeof HTMLDialogElement==='undefined')return;
 const order=D.order,concepts=D.concepts;
 let dialog=null,trigger=null,current='',side=null;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const routeHref=id=>`${D.route}#route-${id}`;
 const link=(id,label)=>{const a=el('a','cc-link',label??concepts[id].name);a.href=`${D.route}?concept=${id}#route-${id}`;a.dataset.conceptCard=id;return a;};
 const onRoutePage=()=>location.pathname.endsWith('/'+D.route)||location.pathname.endsWith(D.route);

 function build(){
  dialog=el('dialog','cc-dialog');dialog.setAttribute('aria-labelledby','cc-title');
  dialog.addEventListener('click',e=>{
   if(e.target===dialog)return dialog.close();
   // 連到同一頁的其他位置（例如知識圖上的同一個觀念）時，讓出畫面。
   const a=e.target.closest?.('a[href]');
   if(a&&!a.dataset.conceptCard&&!e.defaultPrevented){const u=new URL(a.href,location.href);if(u.pathname===location.pathname&&u.search===location.search)dialog.close();}
  });
  dialog.addEventListener('close',()=>{
   current='';if(!dialog.open)dialog.classList.remove('cc-side','cc-expanded');
   const s=side;side=null;s?.onClose?.();
   const url=new URL(location.href);
   if(url.searchParams.has('concept')){url.searchParams.delete('concept');history.replaceState(history.state,'',url);}
   if(trigger?.isConnected)trigger.focus({preventScroll:true});trigger=null;
  });
  document.body.append(dialog);
 }

 function render(id){
  const c=concepts[id],pos=order.indexOf(id);current=id;
  const card=el('div','cc-card');card.setAttribute('role','document');
  const head=el('div','cc-head'),titles=el('div');
  titles.append(el('p','cc-kicker',`觀念｜${D.routeTitle}第 ${pos+1} 站，共 ${order.length} 站`));
  const h=el('h2',null,c.name);h.id='cc-title';titles.append(h,el('p','cc-question',c.question));
  const close=el('button','cc-close','關閉');close.type='button';close.addEventListener('click',()=>dialog.close());
  head.append(titles,close);
  card.append(head,el('p','cc-principle',c.principle));

  const core=el('div','cc-core');
  const fig=el('figure','cc-figure'),img=el('img');img.src=c.src;img.alt=c.alt;img.width=640;img.height=320;img.decoding='async';
  fig.append(img,el('figcaption',null,'原創示意｜'+c.alt));
  const steps=el('ol','cc-steps');
  c.steps.forEach((s,i)=>{const li=el('li');li.append(el('b',null,String(i+1)),el('span',null,s));steps.append(li);});
  core.append(fig,steps);card.append(core);
  for(const x of c.experiments||[]){
   const line=el('p','cc-try'),go=el('a','cc-link',x.title+' →');go.href=x.href;
   line.append(el('span','cc-try-label','動手試'),go,el('small',null,x.summary));card.append(line);
  }
  // 在知識圖上打開時，加上圖上才用得到的「先備觀念」與「建議下一步」。
  if(side)card.append(mapBox(id));

  const more=(title,body,open=false)=>{const d=el('details','cc-more');d.open=open;d.append(el('summary',null,title),body);return d;};
  const mistake=el('div','cc-mistake');
  const m1=el('p');m1.append(el('strong',null,'誤解：'),c.mistake);
  const m2=el('p');m2.append(el('strong',null,'其實：'),c.truth);
  mistake.append(m1,m2);card.append(more('常見誤解',mistake));

  if(c.related.length){
   const list=el('ul','cc-related');
   for(const r of c.related){const li=el('li');li.append(link(r.id),el('span',null,r.why));list.append(li);}
   card.append(more('相關觀念',list));
  }
  if(c.articles?.length){
   const list=el('ul','cc-related');
   for(const a of c.articles){const li=el('li'),x=el('a','cc-link',a.title);x.href=a.href;li.append(x);list.append(li);}
   card.append(more('相關文章',list));
  }
  const src=el('ul','cc-sources');
  for(const s of c.sources){const li=el('li'),a=el('a',null,s.title);a.href=s.href;li.append(a,el('span',null,s.use));src.append(li);}
  const art=el('li');art.append(el('strong',null,'本站原創示意圖'),el('span',null,'核心圖解只示意原理，大小與位置不按比例。'));src.append(art);
  card.append(more(`來源（${c.sources.length}）`,src));

  const nav=el('nav','cc-nav');nav.setAttribute('aria-label','觀念路線');
  if(pos>0)nav.append(link(order[pos-1],'← '+concepts[order[pos-1]].name));
  if(pos<order.length-1)nav.append(link(order[pos+1],concepts[order[pos+1]].name+' →'));
  const all=el('a','cc-route','在量子觀念路線中看 →');all.href=routeHref(id);
  all.addEventListener('click',()=>{if(onRoutePage())dialog.close();});
  const graph=el('a','cc-route','在量子知識圖中看 →');graph.href=`quantum.html#concept-${c.graph}`;
  nav.append(all);if(!side)nav.append(graph);card.append(nav);
  if(side){
   const grow=el('button','cc-grow','展開');grow.type='button';grow.setAttribute('aria-expanded',String(dialog.classList.contains('cc-expanded')));
   grow.addEventListener('click',()=>{const on=dialog.classList.toggle('cc-expanded');grow.setAttribute('aria-expanded',String(on));grow.textContent=on?'收小':'展開';});
   if(dialog.classList.contains('cc-expanded'))grow.textContent='收小';
   head.insertBefore(grow,close);
  }
  dialog.replaceChildren(card);
  return close;
 }

 function mapBox(id){
  const c=concepts[id],box=el('div','cc-map');box.setAttribute('role','group');box.setAttribute('aria-label','在知識圖上');
  const go=(cid,text)=>{const a=link(cid,text);a.classList.add('cc-map-link');return a;};
  if(c.prerequisites?.length){
   const list=el('ul','cc-map-list');
   for(const p of c.prerequisites){const li=el('li');li.append(go(p.id),el('small',null,p.why));list.append(li);}
   box.append(el('h3',null,'先備觀念'),list);
  }
  if(c.next&&concepts[c.next]){
   const line=el('p','cc-map-next');line.append(el('span',null,'建議下一步'),go(c.next,concepts[c.next].name+' →'));box.append(line);
  }
  return box;
 }

 function open(id,from,opts){
  if(!concepts[id])return false;
  if(!dialog)build();
  // opts.side：浮在一側、不擋住頁面（知識圖用）；不傳就是置中的卡片。
  const wantSide=Boolean(opts?.side);
  if(dialog.open&&Boolean(side)!==wantSide){side=null;dialog.close();}
  if(wantSide)side=opts;
  if(from&&!dialog.open)trigger=from;
  dialog.classList.toggle('cc-side',wantSide);
  const close=render(id);
  if(!dialog.open){if(wantSide)dialog.show();else dialog.showModal();}
  dialog.scrollTop=0;close.focus({preventScroll:true});
  side?.onOpen?.(id);
  return true;
 }
 const closeCard=()=>{if(dialog?.open)dialog.close();};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&side&&dialog?.open){e.preventDefault();closeCard();}});
 window.ConceptCard={open,close:closeCard,has:id=>Boolean(concepts[id]),isOpen:()=>Boolean(dialog?.open),current:()=>current};

 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const t=e.target.closest?.('[data-concept-card]');if(!t)return;
  if(side?.navigate&&dialog?.open&&dialog.contains(t)&&concepts[t.dataset.conceptCard]){e.preventDefault();side.navigate(t.dataset.conceptCard,t);return;}
  if(open(t.dataset.conceptCard,t,side&&dialog?.contains(t)?side:undefined))e.preventDefault();
 });
 const fromUrl=()=>{const id=new URLSearchParams(location.search).get('concept');if(id&&concepts[id])open(id,document.getElementById('route-'+id));};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',fromUrl,{once:true});else fromUrl();
})();
