const records=knowledgeCardRecords;
const topicNames=labContentCatalog.topics;
const kindNames={organism:'生物',structure:'構造',concept:'概念',mechanism:'機制'};
const cards=document.querySelector('#cards'),search=document.querySelector('#search'),type=document.querySelector('#type'),topic=document.querySelector('#topic'),count=document.querySelector('#count');
const storageKey='ecology-cards-view-v2';
let opened=new Set(), restoring=false, articleJump=null;
const normalize=s=>String(s||'').normalize('NFKC').trim().toLocaleLowerCase();
function searchRank(r,query){const q=normalize(query);if(!q)return 4;if(normalize(r.name)===q)return 0;if([r.latin,...r.aliases.split(/\s+/)].some(s=>normalize(s)===q)||normalize(r.aliases)===q||(' '+normalize(r.aliases)+' ').includes(' '+q+' '))return 1;if(normalize(r.name).includes(q))return 2;if(normalize(r.aliases+' '+(r.latin||'')).includes(q))return 3;return normalize([r.teaser,r.description,topicNames[r.topic],kindNames[r.kind]].join(' ')).includes(q)?4:Infinity}
function matchingRecords(query,kind,subject=topic.value){return records.map((r,i)=>({r,i,rank:searchRank(r,query)})).filter(x=>(kind==='all'||x.r.kind===kind)&&(subject==='all'||x.r.topic===subject)&&Number.isFinite(x.rank)).sort((a,b)=>a.rank-b.rank||a.i-b.i).map(x=>x.r)}
// An article gets the card ID, never the reader's search terms or filter values.
function articleHref(href,id){const u=new URL(href,location.href);u.searchParams.set('fromCard',id);return u.pathname+u.search+u.hash}
function state(){return {query:search.value,type:type.value,topic:topic.value,opened:[...opened],scrollY:window.scrollY,url:location.href,articleJump}}
function save(){if(restoring)return;try{sessionStorage.setItem(storageKey,JSON.stringify(state()))}catch{}}
function syncURL(activeId){const u=new URL(location.href);for(const [k,v] of [['q',search.value.trim()],['topic',topic.value],['kind',type.value]]){if(v&&v!=='all')u.searchParams.set(k,v);else u.searchParams.delete(k)}const visible=matchingRecords(search.value,type.value).map(r=>r.id);opened=new Set([...opened].filter(id=>visible.includes(id)));if(opened.size)u.searchParams.set('open',[...opened].join(','));else u.searchParams.delete('open');let id=activeId||decodeHash();u.hash=id&&opened.has(id)?id:([...opened].at(-1)||'');history.replaceState(null,'',u);save()}
function decodeHash(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
function readURL(){const p=new URLSearchParams(location.search);search.value=p.get('q')||'';topic.value=Object.hasOwn(topicNames,p.get('topic'))?p.get('topic'):'all';type.value=Object.hasOwn(kindNames,p.get('kind'))?p.get('kind'):'all';opened=new Set((p.get('open')||'').split(',').filter(id=>records.some(r=>r.id===id)));const id=decodeHash();if(records.some(r=>r.id===id)){opened.add(id);if(!matchingRecords(search.value,type.value).some(r=>r.id===id)){search.value='';topic.value='all';type.value='all'}}}
function sourceLabel(r){const host=new URL(r.reference).hostname;const org=host.includes('nasa.gov')?'NASA':host.includes('nist.gov')?'NIST':host.includes('noaa.gov')?'NOAA':host.includes('npic.orst.edu')?'NPIC':host.includes('epa.gov')?'US EPA':host.includes('nrao.edu')?'NRAO':host.includes('energy.gov')?'美國能源部':host.includes('ucanr.edu')?'加州大學 IPM':host.includes('tbn.org.tw')?'臺灣生物多樣性網絡':host.includes('moa.gov.tw')?'農業部':host.includes('nps.gov')?'國家公園資料':host;return org+'・'+r.name}
function cardMarkup(r){
 const {photo,diagram}=r;
 const preview=photo
   ? `<img class="${photo.photoNote?'concept-photo':''}" src="${photo.path}" alt="${photo.alt}" width="800" height="525" loading="lazy">
      <span class="card-image-credit"><a href="${photo.source}" title="${photo.credit}／原圖">${photo.credit}／原圖</a> · <a href="${photo.license}">${photo.licenseLabel}</a></span>`
   : `<span class="diagram-frame"><img src="${diagram.path}" alt="${diagram.alt}；示意圖，非實拍、不按比例" width="480" height="320" loading="lazy"></span>
      <span class="card-image-credit">圖解 · 非實拍</span>`;
 const reference=`<p class="card-reference"><a href="${r.reference}">${sourceLabel(r)} ↗</a></p>`;
 const photoNote=photo?.photoNote?.replace(/本站(?:等比)?縮圖[，、]?未裁切。?$/u,'')?.trim();
 return `<details class="card" id="${r.id}" ${opened.has(r.id)?'open':''}>
 <summary aria-label="${r.name}，展開或收起完整資料"><div class="card-heading"><h2>${r.name}</h2><span class="card-switch" aria-hidden="true"><span class="when-closed">展開</span><span class="when-open">收起</span><i></i></span></div>${preview}<p class="teaser">${r.teaser}</p></summary>
 <div class="card-body" role="region" aria-label="${r.name}的詳細內容" tabindex="0">${r.latin?`<div class="latin">${r.latin}</div>`:''}<p class="card-explanation">${r.description}</p>
 ${r.sections?`<div class="card-cases">${r.sections.map(row=>`<section><h3>${row.title}</h3><p>${row.text}</p><a href="${row.reference}">${row.sourceName}</a></section>`).join("")}</div>`:""}
 ${r.handling?`<aside class="card-handling" aria-label="處理提醒"><p><strong>${r.handling.title}</strong></p><p>${r.handling.text}</p><p><a href="${r.handling.reference}">${r.handling.sourceName||"農業部處理建議"}</a></p></aside>`:""}
 <div class="article-links">${r.article?`<a href="${articleHref(r.article,r.id)}" class="read primary">延伸閱讀：${r.articleTitle} →</a>`:''}</div>
 <details class="card-extras"><summary>補充資料</summary><div class="card-extra-content">
 ${photoNote?`<p class="photo-note">${photoNote}</p>`:''}
 ${photo&&diagram?`<figure class="photo-supplement"><img src="${diagram.path}" alt="${diagram.alt}；示意圖，非實拍、不按比例" width="480" height="320" loading="lazy"><figcaption>概念圖解 · 非實拍</figcaption></figure>`:''}
 <figure class="card-original-preview">${preview}</figure>
 ${reference}</div></details></div></details>`;
}

function addRelatedReading(card, readings) {
 if (!readings.length) return;
 const section = document.createElement('section');
 section.className = 'card-related-articles';
 const heading = document.createElement('h3');
 heading.textContent = '相關文章';
 const links = readings.map(({href,title}) => {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = articleHref(href, card.id);
  link.dataset.cardReading = href;
  link.textContent = title;
  item.append(link);
  return item;
 });
 const list = document.createElement('ul');
 list.append(...links.slice(0, 2));
 section.append(heading, list);
 if (links.length > 2) {
  const more = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = `看其餘 ${links.length - 2} 篇`;
  const rest = document.createElement('ul');
  rest.append(...links.slice(2));
  more.append(summary, rest);
  section.append(more);
 }
 card.querySelector('.card-reference').before(section);
}
function addOrganismDetails(card, record) {
 const body = card.querySelector('.card-extra-content');
 const scope = document.createElement('p');
 scope.className = 'card-organism-scope';
 scope.textContent = ecologyObservationGroups[record.organismGroup] + ' · ' + ecologyOrganismScopes[record.organismScope];
 body.prepend(scope);
 const photo = record.comparisonPhoto;
 if (!photo) return;
 const comparison = document.createElement('details');
 comparison.className = 'card-photo-comparison';
 const summary = document.createElement('summary');
 summary.textContent = photo.title;
 const figure = document.createElement('figure');
 const image = document.createElement('img');
 image.src = photo.path;
 image.alt = photo.alt;
 image.loading = 'lazy';
 const caption = document.createElement('figcaption');
 const credit = document.createElement('a');
 credit.href = photo.source;
 credit.textContent = photo.credit + '／原圖';
 const license = document.createElement('a');
 license.href = photo.license;
 license.textContent = photo.licenseLabel;
 caption.append('實拍 · ', credit, ' · ', license);
 if (photo.photoNote) caption.append('。' + photo.photoNote);
 figure.append(image, caption);
 comparison.append(summary, figure);
 body.querySelector('.card-reference').before(comparison);
}
function render(){const found=matchingRecords(search.value,type.value);const filters=[search.value.trim()&&'關鍵字「'+search.value.trim()+'」',topic.value!=='all'&&'主題：'+topicNames[topic.value],type.value!=='all'&&'類型：'+kindNames[type.value]].filter(Boolean);count.textContent=(filters.length?filters.join(' · ')+'：':'')+`找到 ${found.length} 張知識卡`;cards.innerHTML=found.length?found.map(cardMarkup).join(''):'<div class="empty"><p>目前的關鍵字、主題與內容類型沒有符合的卡片。可縮短關鍵字，或放寬主題與類型篩選。</p><button type="button" data-clear-filters>清除所有條件</button></div>';
// If the words match but a filter excludes them, let the reader widen just the filters.
if(!found.length && search.value.trim() && (type.value!=='all'||topic.value!=='all')){
 const related=matchingRecords(search.value,'all','all');
 if(related.length){
  const button=document.createElement('button');button.type='button';button.dataset.widenFilters='';
  button.textContent='保留關鍵字，查看全部主題與類型（'+related.length+' 張）';
  cards.querySelector('[data-clear-filters]').before(button);
 }
}
const ecologyOrganisms = new Map(found
 .filter(record => record.topic === 'ecology' && record.kind === 'organism')
 .map(record => [record.id, record]));
for (const card of cards.querySelectorAll('details.card')) {
 const organism = ecologyOrganisms.get(card.id);
 if (organism) addOrganismDetails(card, organism);
}
if (typeof ecologyCardLocations !== 'undefined') {
 for (const card of cards.querySelectorAll('details.card')) {
  const locations = ecologyCardLocations[card.id] ?? [];
  if (!locations.length) continue;
  const heading = document.createElement('h3');
  heading.textContent = '在剖面上找';
  const list = document.createElement('ul');
  for (const {name, cue, href} of locations) {
   const item = document.createElement('li');
   const link = document.createElement('a');
   link.href = href;
   link.textContent = name + ' · ' + cue;
   item.append(link);
   list.append(item);
  }
  card.querySelector('.card-reference').before(heading, list);
 }
}
if (typeof ecologyCardArticles !== 'undefined') {
 for (const card of cards.querySelectorAll('details.card')) {
  addRelatedReading(card, ecologyCardArticles[card.id] ?? []);
 }
}
cards.querySelectorAll('details.card').forEach(d=>d.addEventListener('toggle',()=>{if(d.open){opened.add(d.id);d.querySelector('.card-body').scrollTop=0;}else opened.delete(d.id);syncURL(d.open?d.id:undefined)}));
}
function applyURL(scroll=true){restoring=true;readURL();render();requestAnimationFrame(()=>{const id=decodeHash();if(scroll&&id)document.getElementById(id)?.scrollIntoView({block:'start'});restoring=false;save()})}
function clearFilters(){search.value='';topic.value='all';type.value='all';opened.clear();render();syncURL();search.focus()}
function filterChanged(){opened.clear();render();syncURL()}
search.addEventListener('input',filterChanged);type.addEventListener('change',filterChanged);topic.addEventListener('change',filterChanged);
cards.addEventListener('click',e=>{
 if(e.target.closest('[data-widen-filters]')){type.value='all';topic.value='all';filterChanged();search.focus();return}
 if(e.target.closest('[data-clear-filters]')){clearFilters();return}
 const link = e.target.closest('a');
 if (!link) return;
 const card = link.closest('details.card');
 if (card) {
  if (link.matches('.article-links a, [data-card-reading]')) {
   articleJump = {
    id:card.id, top:link.getBoundingClientRect().top,
    ...(link.dataset.cardReading ? {href:link.dataset.cardReading} :
      {slot:link.classList.contains('secondary') ? 'secondary' : 'primary'})
   };
  }
  syncURL(card.id);
 }
 save();
});
window.addEventListener('pagehide',save);window.addEventListener('hashchange',()=>applyURL());window.addEventListener('popstate',()=>applyURL());
let returnState=null;try{returnState=JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch{}
const entryURL=new URL(location.href), explicitResume=entryURL.searchParams.get('resumeCard')==='1';
if(explicitResume){entryURL.searchParams.delete('resumeCard');history.replaceState(history.state,'',entryURL)}
const returning=performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&returnState?.url===location.href;
const explicitMatch=explicitResume&&returnState?.url===location.href;
applyURL(!(returning||explicitMatch));
if(explicitMatch){
 let interrupted=false;const stop=()=>{interrupted=true};
 const events=['pointerdown','keydown','wheel','touchstart'];for(const name of events)addEventListener(name,stop,{passive:true});
 const place=()=>{
 for(const name of events)removeEventListener(name,stop);
 if(interrupted)return;
 const card=document.getElementById(decodeHash()), jump=returnState.articleJump;
 const a = card && jump?.id === card.id ? (jump.href
   ? [...card.querySelectorAll('[data-card-reading]')].find(link => link.dataset.cardReading === jump.href)
   : card.querySelector(jump.slot === 'secondary' ? '.article-links .secondary' : '.article-links .primary')) : null;
 const more = a?.closest('.card-related-articles > details');
 if (more) more.open = true;
 if(a&&Number.isFinite(jump.top)){a.focus({preventScroll:true});window.scrollBy(0,a.getBoundingClientRect().top-jump.top)}
 else {card?.querySelector('summary')?.focus({preventScroll:true});window.scrollTo(0,Number(returnState.scrollY)||0)}
 };
 // Let initial fragment navigation finish before restoring keyboard ownership.
 const ready=()=>requestAnimationFrame(place);
 if(document.readyState==='complete')ready();else addEventListener('load',ready,{once:true});
}
else if(returning)requestAnimationFrame(()=>window.scrollTo(0,Number(returnState.scrollY)||0));
// A bfcache restore already preserves DOM, open cards and scroll position.
