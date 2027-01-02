(()=>{
 if(window.top!==window||typeof labContentCatalog==='undefined'||typeof HTMLDialogElement==='undefined')return;
 const canonical=u=>u.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/\/$/,'')+
   (u.searchParams.has('exhibit')?'?exhibit='+u.searchParams.get('exhibit'):'');
 const allowed=new Map(labContentCatalog.destinations.filter(x=>x.type==='experiment')
   .map(x=>[canonical(new URL(x.href,location.origin + '/learning-lab-explore/')),x]));
 const moonFocus=allowed.get('/learning-lab-explore/moon-phase-experiment');
 if(moonFocus)allowed.set('/learning-lab-explore/moon-phase',moonFocus);
 const radioFocus=allowed.get('/learning-lab-explore/radio-experiment');
 if(radioFocus)allowed.set('/learning-lab-explore/radio',radioFocus);
 if(!allowed.size)return;
 // These open at the apparatus inside its own building. Links keep their
 // original page, so a new tab and a browser without scripts still work.
 const stations=new Map([
   ['electron-slits',['double-slit','雙縫實驗桌']],
   ['city-museum-ribbon',['museum-ribbon','《迴帶》展座']],
   ['city-observatory-sky',['observatory-sky','星空望遠鏡']]
 ]);
 let dialog,frame,opener,loading,title,close,station,slow;
 function notice(text,retry){
   loading.hidden=false;loading.replaceChildren(text);
   if(!retry)return;
   const again=document.createElement('button');
   again.type='button';again.textContent='重新載入';again.addEventListener('click',()=>{close.focus();load(frame.src);});
   loading.append(again);
 }
 // Cover the island until its apparatus is ready. The street and the
 // overview map would otherwise look like the wrong destination.
 function load(href){
   clearTimeout(slow);
   notice(station?'正在準備'+station[1]+'…':'載入實驗中…');
   if(station)slow=setTimeout(()=>notice('網路較慢，'+station[1]+'還在準備。',true),12000);
   frame.src=href;
 }
 function settled(ok){
   clearTimeout(slow);
   if(ok)loading.hidden=true;
   else notice(station[1]+'沒有載入。請檢查連線再試。',true);
 }
 function mount(){
   dialog=document.createElement('dialog');dialog.className='lab-inline-dialog';dialog.setAttribute('aria-labelledby','lab-inline-name');
   const head=document.createElement('header');head.className='lab-inline-head';
   title=document.createElement('h2');title.id='lab-inline-name';close=document.createElement('button');
   close.type='button';close.textContent='關閉實驗';close.addEventListener('click',()=>dialog.close());
   head.append(title,close);
   frame=document.createElement('iframe');frame.className='lab-inline-frame';frame.allow='fullscreen';frame.setAttribute('allowfullscreen','');
   loading=document.createElement('div');loading.className='lab-inline-load';loading.setAttribute('role','status');
   frame.addEventListener('load',()=>{if(!station)loading.hidden=true;});
   dialog.append(head,frame,loading);document.body.append(dialog);
   dialog.addEventListener('close',()=>{
     document.documentElement.classList.remove('lab-inline-open');frame.removeAttribute('src');clearTimeout(slow);
     if(opener?.isConnected)opener.focus({preventScroll:true});
     opener=null;
   });
   window.addEventListener('message',e=>{
     if(e.origin!==location.origin||e.source!==frame.contentWindow||!dialog.open)return;
     if(e.data?.type==='lab-inline-close')dialog.close();
     else if(e.data?.type==='lab-inline-station'&&station)settled(e.data.ready);
   });
 }
 document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const a=e.target.closest?.('a[href]');
   if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
   const href=new URL(a.href,location.href),record=href.origin===location.origin&&!href.username&&!href.password&&allowed.get(canonical(href));
   if(!record)return;
   e.preventDefault();
   if(!dialog)mount();
   opener=a;title.textContent=record.name;frame.title=record.name;href.searchParams.set('embed','lab');
   if(record===moonFocus&&canonical(href)==='/learning-lab-explore/moon-phase'){href.pathname='/learning-lab-explore/moon-phase-experiment.html';href.hash='';}
   if(record===radioFocus&&canonical(href)==='/learning-lab-explore/radio'){href.pathname='/learning-lab-explore/radio-experiment.html';href.hash='';}
   station=stations.get(record.id);
   dialog.toggleAttribute('data-station',Boolean(station));
   if(station){
     href.pathname='/learning-lab-explore/knowledge-city.html';href.hash='';
     href.searchParams.set('exhibit',station[0]);href.searchParams.set('view','experiment');
   }
   load(href.href);dialog.showModal();document.documentElement.classList.add('lab-inline-open');close.focus();
 });
})();
