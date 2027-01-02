/* A reserved description strip never covers another habitat entrance. */
(()=>{
const query=new URLSearchParams(location.search);
const route=key=>{
 const url=new URL('ecosystem-mountain-band.html',location.href);
 url.searchParams.set('zone',key);
 if(query.get('from')==='eco-map'){
  url.searchParams.set('from','eco-map');
  const group=query.get('group');
  if(['land','fresh','shore','sea'].includes(group))url.searchParams.set('group',group);
  if(query.get('mapText')==='mountain')url.searchParams.set('mapText','mountain');
 }
 const searchOrigin=query.get('searchReturn');
 if(searchOrigin)url.searchParams.set('searchReturn',searchOrigin);
 return url.pathname+url.search;
};
const entries=Object.fromEntries(Object.entries(window.mountainBands).map(([key,item])=>[key,[item.name,item.hint,route(key)]]));
const title=document.querySelector('#zone-preview-title'),text=document.querySelector('#zone-preview-text'),enter=document.querySelector('#zone-preview-enter');
function show(key){const item=entries[key];title.textContent=item[0];text.textContent=item[1];enter.href=item[2];enter.hidden=false;const hasScene=window.mountainBands[key].scene.length>0;enter.textContent=hasScene?'查看林帶與場景 →':'閱讀林帶介紹 →';enter.setAttribute('aria-label',enter.textContent.replace(' →','')+'：'+item[0]);}
const selected=(location.hash||'').slice(6);
if(location.hash?.startsWith('#band-')&&Object.hasOwn(entries,selected))show(selected);
document.querySelectorAll('[data-band]').forEach(button=>{
 const key=button.dataset.band;
 const description=document.createElement('span');description.id='zone-hint-'+key;description.className='zone-sr-hint';description.textContent=entries[key][1];document.body.append(description);button.setAttribute('aria-describedby',description.id);
 let pointer='';
 button.addEventListener('pointerdown',event=>{pointer=event.pointerType;});
 button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')show(key);});
 button.addEventListener('focus',()=>show(key));
 button.onclick=event=>{const touch=pointer==='touch'||pointer==='pen'||(event.detail>0&&matchMedia('(hover: none)').matches);pointer='';if(touch){event.preventDefault();show(key);return;}location.href=entries[key][2];};
 button.addEventListener('keydown',()=>{pointer='';});
});
})();
