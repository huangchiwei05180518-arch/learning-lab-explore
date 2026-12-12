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
 let dialog,frame,opener,loading,title,close;
 function mount(){
   dialog=document.createElement('dialog');dialog.className='lab-inline-dialog';dialog.setAttribute('aria-labelledby','lab-inline-name');
   const head=document.createElement('header');head.className='lab-inline-head';
   title=document.createElement('h2');title.id='lab-inline-name';close=document.createElement('button');
   close.type='button';close.textContent='關閉實驗';close.addEventListener('click',()=>dialog.close());
   head.append(title,close);
   frame=document.createElement('iframe');frame.className='lab-inline-frame';frame.allow='fullscreen';frame.setAttribute('allowfullscreen','');
   loading=document.createElement('p');loading.className='lab-inline-load';loading.textContent='載入實驗中…';loading.setAttribute('role','status');
   frame.addEventListener('load',()=>{loading.hidden=true;});
   dialog.append(head,frame,loading);document.body.append(dialog);
   dialog.addEventListener('close',()=>{
     document.documentElement.classList.remove('lab-inline-open');frame.removeAttribute('src');
     if(opener?.isConnected)opener.focus({preventScroll:true});
     opener=null;
   });
   window.addEventListener('message',e=>{
     if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='lab-inline-close'&&dialog.open)dialog.close();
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
   opener=a;title.textContent=record.name;frame.title=record.name;loading.hidden=false;href.searchParams.set('embed','lab');
   if(record===moonFocus&&canonical(href)==='/learning-lab-explore/moon-phase'){href.pathname='/learning-lab-explore/moon-phase-experiment.html';href.hash='';}
   if(record===radioFocus&&canonical(href)==='/learning-lab-explore/radio'){href.pathname='/learning-lab-explore/radio-experiment.html';href.hash='';}
   frame.src=href.href;dialog.showModal();document.documentElement.classList.add('lab-inline-open');close.focus();
 });
})();
