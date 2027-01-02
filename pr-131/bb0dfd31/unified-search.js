import {rainAddress} from './city/architecture/rain-plan.js?v=roof-entry-1';
import {passportSeals as challenges} from './city/challenge-labels.js?v=duty-entrance-1';
import {firstGoals,ground,orbit} from './city/passport-targets.js?v=passport-2';
import {diagramEntry} from './diagram-entry.js?v=1';
// Only published island films resolve to the corresponding exhibit. An
// unavailable film shelf must not prevent a catalogue search.
const {videos=[]}=await import('./city/film-catalog.js').catch(()=>({}));
(()=>{'use strict';
const {normalize,compact,match,sectionHit,snippet,highlightRanges,broaderMatch,suggestTerms}=window.LabSearchCore;
// Match the existing experiment or island guide. Neither the underlying
// records nor the number of catalogue entries change when a badge is added.
const islandGoals=[
  ...challenges.filter(g=>!g.experiment),
  ...ground.map(([id,name,source])=>({id,name,source,zone:'太空中心'})),
  ...orbit.map(([id,name,source])=>({id,name,source,zone:'太空站',boarding:true}))
];
const experimentGoals=new Map(challenges.filter(g=>g.experiment).map(g=>[g.id,g]));
const all=unifiedSearchItems.map(r=>{
  if(r.type==='article')return {...r,sections:knowledgeArticleSections[r.href]||[]};
  const goals=r.type==='experiment'&&experimentGoals.has(r.id)?[experimentGoals.get(r.id)]:
    r.type==='experiment'&&firstGoals.has(r.id)?[{name:firstGoals.get(r.id)}]:
    r.type==='guide'&&r.id==='knowledge-city'?islandGoals:null;
  return goals?{...r,goals,aliases:[...new Set([...(r.aliases||[]),...goals.flatMap(g=>[g.name,g.zone].filter(Boolean))])]}:r;
});
// A public door inside an existing venue, like the observatory instrument
// below. Search points at the doorway, not a second copy of its lesson.
if(!all.some(item=>item.id===rainAddress.id)){
  all.push({...rainAddress,type:'scene',topic:'跨域探索',
    href:'knowledge-city.html?place='+rainAddress.id,src:'city/green-roof.svg',
    credit:'知識島嶼・展廊入口示意'});
}
// Resolve a full display label independently of a retained type, theme or
// progress filter. Ordinary searches and partial matches still use the index.
const passport=new Map();
for(const item of all){
  for(const goal of item.goals||[]){
    const url=new URL(item.href,location.href);
    if(goal.id&&!goal.experiment){
      url.searchParams.set('place',goal.place==='physics'?'physics-lab':goal.place||'spaceport');
      url.searchParams.set('goal',goal.id);
    }
    const title=goal.name+' · '+(goal.id?goal.zone+' · '+goal.source:item.name);
    const hit={...goal,item,title,href:url.href};
    passport.set(compact(goal.name),hit);
    for(const alias of goal.aliases||[])passport.set(compact(alias),hit);
    for(const film of videos){
      if(film.status==='live'&&film.place===goal.place&&film.exhibit===goal.id)
        passport.set(compact(film.title),hit);
    }
    if(goal.instruction){
      passport.set(compact(goal.zone+' · '+goal.name),hit);
      if(!passport.has(compact(goal.zone)))passport.set(compact(goal.zone),hit);
    }
  }
}
function passportResult(hit,outside){
  const panel=$('#passport-hit');
  panel.hidden=!outside;
  panel.replaceChildren();
  if(!outside)return;
  const {item,title,href}=hit;
  const link=el('a',null,title);
  link.id='found-'+item.type+'-'+item.id;
  route(link,resultDestination(item,link.id,href,'returnTo'));
  const expand=el('button',null,'查看全部類型與主題');
  expand.type='button';
  expand.onclick=()=>applyShortcut(hit.name,'all','all');
  const text=el('div');
  text.append(el('small',null,'學習護照 · 目前篩選範圍外'),link);
  panel.append(text,expand);
}
// A walk-up instrument in the existing observatory. Project its equipment
// link here without changing the lab experiment or duplicating its lesson.
const observatory=all.find(r=>r.id==='city-observatory-sky');
if(observatory&&!all.some(r=>r.id==='studySolar')){
  const {type,topic,href}=observatory;
  const instrument=new URL(href,location.href);
  const id='studySolar';
  instrument.searchParams.set('exhibit',id);
  instrument.searchParams.delete('view');
  all.splice(all.indexOf(observatory)+1,0,{
    id,type,topic,href:instrument.href,name:'太陽系模型',
    aliases:['八大行星','行星模型','太陽系儀','土星環','觀月台','真比例模式','看得見模式','行星軌道','行星繞太陽公轉','行星運動'],
    summary:'在知識島嶼的觀月台近看土星環，切換真比例，改日期比較八大行星的位置。',
    src:'city/orrery/saturn.jpg',credit:'本站模型畫面・非實拍'
  });
}
const $=s=>document.querySelector(s),labels={all:'全部',article:'圖解與文章',card:'知識卡',interactive:'場景與實驗',scene:'場景',experiment:'實驗',guide:'探索導覽',concept:'觀念',series:'專題'};
const typeHelp=$('.result-help'),typeSummary=typeHelp.querySelector('summary');
const typeNotes=typeHelp.querySelector('p').textContent.split(/[；。]/).filter(Boolean);
const typeHint=key=>typeNotes.find(note=>note.startsWith(labels[key]));
typeHelp.style.flexBasis='100%';
$('#types').after(typeHelp);
const params=()=>new URLSearchParams(location.search),el=(name,cls,txt)=>{const n=document.createElement(name);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};let type='all',topic='all',view='cards',take=12,found=[];
const cardRecords=new Map((typeof knowledgeCardRecords==='undefined'?[]:knowledgeCardRecords).map(row=>[row.id,row]));
let openedCard='',retainedCard='',openedCardInjected=false;
const topicSelect=$('#topic'),topicNames=new Map(Array.from(topicSelect.options,o=>[o.value,o.textContent]));
const seriesSelect=$('#article-series');
const seriesById=new Map(all.filter(item=>item.type==='series')
  .sort((a,b)=>a.name.localeCompare(b.name,'zh-TW')).map(item=>[item.id,item]));
const organismToggle=$('#organism-only');
const habitatSelect=$('#habitat');
const readingSelect=$('#reading-status');
const progress=typeof labReadingProgress==='undefined'?null:labReadingProgress;
const readingLabels={'in-progress':'讀到一半',finished:'已讀完'};
const habitatNames = new Map(all.flatMap(item => (item.placements ?? []).map(({scene,name}) => [scene,name])));
const habitatOptions = [...habitatNames].sort((a,b) => a[1].localeCompare(b[1],'zh-TW'));
habitatSelect.append(...habitatOptions.map(([id,name]) => new Option(name,id)));
const ecologyCards=()=>type==='card'&&topic==='ecology';
const onlyOrganisms=()=>ecologyCards()&&organismToggle?.checked;
const activeHabitat=()=>onlyOrganisms()?habitatSelect.value:'';
const activeReading=()=>type==='article'&&progress?readingSelect.value:'';
const activeSeries=()=>type==='article'?seriesSelect.value:'';
let seriesScope,seriesOptions=[];
let broader=null;
function updateSeriesOptions(value=seriesSelect.value){
  const scope=type==='article'?topic:null;
  if(scope!==seriesScope){
    seriesOptions=scope?[...seriesById.values()].filter(item=>scope==='all'||item.topic===topicNames.get(scope)):[];
    seriesSelect.replaceChildren(new Option('全部專題',''),...seriesOptions.map(item=>new Option(item.name,item.id)));
    $('#series-filter').hidden=!seriesOptions.length;
    seriesScope=scope;
  }
  seriesSelect.value=seriesOptions.some(item=>item.id===value)?value:'';
}
function route(a,raw){a.href=new URL(raw,location.href).href;return a}
function spread(list){const ks=['article','card','scene','experiment','guide','concept','series'],queues=ks.map(k=>list.filter(x=>x.type===k)),out=[];while(queues.some(q=>q.length)){for(const q of queues){if(q.length)out.push(q.shift())}}return out}
function searchParameters(){
  const p=new URLSearchParams();
  const query=$('#q').value.trim();
  if(query)p.set('q',query);
  if(type!=='all')p.set('content',type);
  if(topic!=='all')p.set('topic',topic);
  if(activeSeries())p.set('series',activeSeries());
  if(onlyOrganisms())p.set('kind','organism');
  if(activeHabitat())p.set('habitat',activeHabitat());
  if(activeReading())p.set('reading',activeReading());
  if(view==='list')p.set('view','list');
  if(take>12)p.set('shown',take);
  return p;
}
function sync(){let u=new URL(location.href);u.search=searchParameters();u.hash='';if(openedCard){u.searchParams.set('card',openedCard);u.hash='found-card-'+openedCard;const back=params().get('return');if(back)u.searchParams.set('return',back);}else if(retainedCard){u.hash='found-card-'+retainedCard;}try{history.replaceState(history.state,'',u.href)}catch{}}
function resultDestination(item,resultId,href=item.href,parameter=item.type==='card'||item.type==='experiment'||
  (item.type==='scene'&&href.startsWith('knowledge-city.html?place='))?'returnTo':'searchReturn'){
  const result=new URL(location.pathname,location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
  result.search=searchParameters();
  result.hash=resultId;
  const dest=new URL(href,location.href);
  dest.searchParams.set(parameter,result.pathname+result.search+result.hash);
  return dest.pathname+dest.search+dest.hash;
}
// Merged knowledge cards keep their old ids as redirects, so old links still open the merged card.
const cardRedirects=typeof knowledgeCardRedirects==='undefined'?{}:knowledgeCardRedirects;
function read(){
  const redirectFrom=params().get('card')||(location.hash.startsWith('#found-card-')?location.hash.slice(12):'');
  if(Object.hasOwn(cardRedirects,redirectFrom)){
    const u=new URL(location.href),to=cardRedirects[redirectFrom];
    if(u.searchParams.has('card'))u.searchParams.set('card',to);
    u.hash='found-card-'+to;history.replaceState(history.state,'',u);
  }
  const p=params();
  const id=p.get('card');
  const legacyConceptId=cardRecords.get(id)?.conceptSearchId;
  const legacyConcept=legacyConceptId?all.find(item=>item.type==='concept'&&item.id===legacyConceptId):null;
  openedCard=cardRecords.has(id)&&!legacyConcept?id:'';
  const closedId=!id&&p.get('content')==='card'&&location.hash.startsWith('#found-card-')?location.hash.slice(12):'';
  retainedCard=cardRecords.has(closedId)&&!cardRecords.get(closedId)?.conceptSearchId?closedId:'';
  $('#q').value=(p.get('q')||'').slice(0,100);
  type=Object.hasOwn(labels,p.get('content'))?p.get('content'):location.hash==='#article-directory'?'article':'all';
  // A diagram's word card can be expanded in mixed search. Its round
  // trip carries no content filter there. Explicit card links still use it.
  if(openedCard&&(p.has('content')||cardRecords.get(openedCard)?.topic!=='military-technology'))type='card';
  if(legacyConcept)type='concept';
  topic=topicNames.has(p.get('topic'))?p.get('topic'):'all';
  topicSelect.value=topic;
  updateSeriesOptions(p.get('series'));
  organismToggle.checked=ecologyCards()&&p.get('kind')==='organism';
  habitatSelect.value=onlyOrganisms()&&habitatNames.has(p.get('habitat'))?p.get('habitat'):'';
  readingSelect.value=type==='article'&&progress&&Object.hasOwn(readingLabels,p.get('reading'))?p.get('reading'):'';
  view=p.get('view')==='list'?'list':'cards';
  take=Math.min(all.length,Math.max(12,Math.floor(Number(p.get('shown')))||12));
  if(location.hash==='#article-directory')sync();
  render(legacyConcept);
  if(legacyConcept)requestAnimationFrame(()=>{
    const opener=document.getElementById('found-concept-'+legacyConcept.id);
    opener?.scrollIntoView({block:'start'});
    openConceptCard(legacyConcept,opener);
  });
  if(openedCard)requestAnimationFrame(()=>document.getElementById('inline-card-'+openedCard)?.closest('li')?.scrollIntoView({block:'start'}));
  else if(retainedCard)requestAnimationFrame(()=>{const target=document.getElementById('found-card-'+retainedCard);target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest'});});
}
const generalSearchIntro=$('#search-intro').textContent;
function applyShortcut(query,nextType=type,nextTopic=topic){
  $('#q').value=query;
  type=nextType;
  topic=nextTopic;
  topicSelect.value=topic;
  take=12;
  change();
  $('#heading').focus();
}
function renderRecovery(query,topicLabel,pool,unscopedPool,habitat,filterReading){
  const conditions=[];
  if(query)conditions.push('關鍵字「'+query+'」');
  if(type!=='all')conditions.push('類型「'+labels[type]+'」');
  if(topic!=='all')conditions.push('主題「'+topicLabel+'」');
  if(onlyOrganisms())conditions.push('只看生物卡');
  if(habitat)conditions.push('棲地「'+habitatNames.get(habitat)+'」');
  const series=activeSeries();
  if(series)conditions.push('專題「'+seriesById.get(series).name+'」');
  const reading=activeReading();
  if(reading)conditions.push('閱讀進度「'+readingLabels[reading]+'」');
  $('#empty-conditions').textContent='沒有找到符合'+conditions.join('、')+'的內容。';
  const hasText=Boolean(normalize(query));
  const loosen=$('#loosen');
  const canMatch=!query||hasText;
  const allProgress=reading&&canMatch?match(pool,query,type).length:0;
  const allSeries=series&&canMatch&&!allProgress?filterReading(match(unscopedPool,query,type)).length:0;
  if(reading||allSeries){
    broader=allProgress?{reading:true}:allSeries?{series:true}:null;
    loosen.hidden=!broader;
    loosen.textContent=allProgress?'查看全部進度（'+allProgress+' 筆）':'不限專題（'+allSeries+' 筆）';
    $('#suggestions').hidden=true;
    const tip=$('#empty-tip');
    tip.hidden=Boolean(broader);
    tip.textContent='可改用較短的關鍵字，或清除條件重新瀏覽。';
    return;
  }
  broader=onlyOrganisms()||(query&&!hasText)?null:broaderMatch(all,query,type,topic==='all'?'':topicLabel);
  const elsewhere=habitat&&hasText?match(unscopedPool,query,type).length:0;
  if(elsewhere)broader={habitat:true,count:elsewhere};
  loosen.hidden=!broader;
  if(broader){
    const widenedType=type!==broader.type;
    const widenedTopic=topic!=='all'&&!broader.topic;
    const scope=broader.habitat?'查看全部棲地':widenedType&&widenedTopic?'不限主題與類型':widenedType?'查看所有類型':'不限主題';
    loosen.textContent=scope+'（'+broader.count+' 筆）';
  }
  const scoped=hasText&&!broader?suggestTerms(pool,query,type):[];
  const useAll=!onlyOrganisms()&&!scoped.length&&hasText&&!broader&&(type!=='all'||topic!=='all');
  const terms=useAll?suggestTerms(all,query):scoped;
  $('#suggestions').hidden=!terms.length;
  $('#suggestion-label').textContent=useAll?'改用這些關鍵字，在全部內容搜尋':'可以改用這些關鍵字';
  $('#suggestion-terms').replaceChildren(...terms.map(term=>{
    const button=el('button',null,term);
    button.type='button';
    button.onclick=()=>applyShortcut(term,useAll?'all':type,useAll?'all':topic);
    return button;
  }));
  const tip=$('#empty-tip');
  tip.hidden=Boolean(broader||terms.length);
  tip.textContent=query&&!hasText?'輸入文字或數字，再試一次。':'試試較短的關鍵字，或清除條件開始瀏覽。';
}
// Guides use the original image. Reserve its own ratio before the narrow layout can shift.
const guidePreviews=new Map([
  ['assets/ecology-profile-art.svg',{width:1920,height:820,placeholder:'data:image/webp;base64,UklGRqwBAABXRUJQVlA4IKABAACQCwCdASpgACkAPsFUo04npCKiJzQNIPAYCUAXDHfBxgmb9s3d2+wpQcIagoTy5xMK4V2rcxXP7+Qvt39XGmOT5hzpwaFRo/UNWfea+jqlzKCoeGwWh/Gy8L9Cj1p4Gf5pjPy4lgD8WlC9lQ/c8vPnrr8ppXjlT99fFeuirkQ+XB1VxFwI+ggXd3lZIXujpKEFlxl0ilB/WjwkXmv7nYR+Mm+M2UV5T9hLQEk1+3WMPNXut9mzHVFI9o5edTJhIF10scT2+4swLmuRdpJcAVJ5KLFwH0pDQHkbcBffhUdRXD4UPi4q1j58kJVD3g3NoNT5lJUAbYJ9WlLwYY+IJ+Z3mpup1d/jTP50dT+JDjSsPWcjxW2sn1dwxDoSvxDog+zDjxTzyR/gq7ZVQyfkEIFJdyUa8tsbAUUMrr6I93LJZWwx29pU4cTujTu2cGBXYa2jdj+DP6BjG5UCE5aAjAA99KvySJ3jLkrvTakv9r/Tulvn4IHnXWS926kBtaFnqdIw5RQDTzkFfbXJvjm1NJrnNu19P/PHcfGCl8My9y+AAA=='}],
  ['assets/galaxy-guide-cover.svg',{width:1000,height:560,placeholder:'data:image/webp;base64,UklGRuAAAABXRUJQVlA4INQAAADQBwCdASpkADgAPrlYoE0nJSKiKBtqSOAXCWcA0QggK1ztt0TQNB5mJoshJ0SuxstkoQ8R17EX4M0AIF3dCy1E0J8/ra7RIAD+9FCZoghJZ8ifOv4NRT8vMKj8DuANnFJkxqBwv1VmxEhRSv1b57uhtfKOLkSygpMQHruaMJiO5j9saMqYop7/k2CnrlH0IuL2cdihHKCMeTUumi28YNtLkjvY6Y5eS+MsMa/W4vmLhmpHC+fB9qFpoHd/ZKZltqBR1zyd5S8A8UE4w8NQe0STYpYAAA=='}],
  ['assets/catalog-covers/quantum-guide.webp',{width:800,height:400,placeholder:'data:image/webp;base64,UklGRjwBAABXRUJQVlA4IDABAABwCQCdASpQACgAPqFGnEkmJCKhKrmcyMAUCWccAA62NakfTCJtQOZmGEi2NEcTHxvWXKTchKDH7mXG4XanbjHfHefw4ZyoZGHBOnCtgv3TQh5I2IAA/vd/JHZk0ptukR6dNvBlttD70l0uYvOWk5gvdEHGq723DyNEIzQ0jvIZLdtKZptIC+HnRDxbhN99+5TNcUTzJ6x5Lq+y9Q43u/OkcXL0gh8tx5zTrxPLXnIJXc5e0f8tVY1n32d9QAsfigSHhBnzppamX4hP9c4s9zBgTEEub9n1i9DpZqKLTDjwcNDaFZe2D1NzYJA/Vr/7Cza77XlaPewLIEH+fKnRL1DHcouJE0TSncSt0nRdewIMcE+j71Kmh+4ZKJSgzTrdxsaL60b95wmxgBla/2ECAAAA'}],
  ['assets/human/body-cover.webp',{width:1000,height:560,placeholder:'data:image/webp;base64,UklGRkIBAABXRUJQVlA4IDYBAABQCQCdASpLACoAPsFSo0ynpKMlrNK7iPAYCWcAzJc0S/csOy+zsaYxudiD/Ylz/ayAdKQnVHwwLp8ZDRy7fGjjiV6xOgExBGeTaEnP9IfhdTT5AAD+9JusULRhWLWkQ8jB8gzYyL7NMXBPdaPzGJKhF/hNE+/DXH7SAFR0dk9onLeL4o8oYVi4kfdiMrBR4c9ND/oOYDgWv2qHuHvrnfJo0yOggzT3He4vDwBcD1C9l+h3MxwET1ta8syyT7RmOfr4I7zidziimQgcIDH6Ecb/MEwQ9TfrkTIdd60udvUM5yamveLPj7TX87oz9+LBWj6z6xAhzhoKgcCfeU7fp9r8WHXkbEUpPL60WwgTit7E/H6BZ2ZME6oWEBHd9Ik6TkNZhXwcMHfjHjXN0GE1VSdFJPblkgAA'}],
  ['city/park.webp',{width:1400,height:720,placeholder:'data:image/webp;base64,UklGRjoBAABXRUJQVlA4IC4BAABwCgCdASpGACQAPsFOoUsnpCMhrNgNUPAYCWMAyURpSDR8vgHASeK7AeQkCdRhjKtfBQSOLzWL8/X5/pDV/H03JB6XhRZEqEkz5m9sRX/uELuWWwhZi/Sl5IEoAAD+77CvtbsD1z+XERG8wwefbibtNfjCDlFT6snFMVqWvrdlbNLATKHC1n5aayqYbVfrc4LdpiyD2ourOt7O8beJsHCBPrSwH7+PKJDmwzNiB28lU+qyeSY6bdWayHHuqpx+gZ6v/oOQi14zjDzKgnUYsLIEnXFydbPHYd/m2ohLFCJWxAWkQ6U2knTANwDprXGzvkpOrBybtPHVEUfLU/prckZsG23cX9kcHsWbcd/5+YIHaD7FvKWiU7UyXVGfK2fqWjQSFwxsatXMaYTlTAAAAA=='}],
]);
// Original covers in search: three series and the probability-amplitude article.
const searchCovers=new Map([
  ['assets/quantum-amplitude-cover.webp',{width:1008,height:504,placeholder:'data:image/webp;base64,UklGRrYAAABXRUJQVlA4IKoAAAAQBwCdASpQACgAPtFWqE0oJCQirNqpyQAaCWcA06Ss4PVtt1xAiarxvop7lvjLppFZjLM1fIJLFK3nbHjM5biXIAD+8DhZHh5t+YTdh3V4glOH9jWc5zuTIUzNwUSGdXeSBVvXJFdPA0MqRMUhSdV4AZGLUS8Mro37kbINHgVFYpkiqtL3CouYdYzzvY0YItv7fBGYE/uvOVJOmwylFo4QtUCCRmSXAAAAAA=='}],
  ['assets/catalog-covers/moon-series.webp',{width:800,height:400,placeholder:'data:image/webp;base64,UklGRpIBAABXRUJQVlA4IIYBAADQCwCdASpQACgAPtFcqU4oJSQjKJgLoQAaCWUAx+gIHY0OcsYgxxDHGEIvjPAvdVRKS8UieA98GOwkk4daxN9iiQHfuFbdqppdvlCHgN92Pfj+TKYdkuO6IfA9sT1RFItVdfvoHJXgAP71cAS5pUe1HrsREWmmS/8aTyrcTDt9Wk0R+Jwsi9/oc7qmsYQ9ICAsDiOu7BFDbyJWH7Eno7PnoWdmlgq+7/kHXJuJ1XMoOy7YssOcQjHTv4aCQzZlK+B09lcY2objYZD0/7Y0ExDV7QUIXsmwu0MQ+gzAgC2DZpzwj7dGHRgb2bvisBneKZXGl7wx61w6OJ6q2UZ6GeoBoyWr0xvRwpQaJSGCxBhLbqDFMuQDsasd6fP6rZMXv3Vdbsp6M2A9/GxXl4D57kgcmWUD+Noi/khMrqcIfxawmtNRBXdtzZmnadGIqMXrCEDeC3yI4ZLJPcdPdT/DPyHPZrIDOVS1JRYP7jB4VPMAnv3uMZl6SmctNH1ioO2cwjyLCZIAAAA='}],
  ['assets/quantum-series-cover.webp',{width:1008,height:504,placeholder:'data:image/webp;base64,UklGRh4BAABXRUJQVlA4IBIBAACQBgCdASpQACgAPtFaqFAoJKOipnVcAQAaCWlsRF3PGzX2zqtgEa3Mc+dtle27kLamNfBJWxyHLDskbvGgAP7y5a+U25eoe0XbrCTRjf+F2QmrwPV4IUrE2IrdkUU/2OK4YppkSBoVhtVl8xcc33dtD3/cegJHxf4imZjlAgQsd4AnjDaZ2BHZJqH1NAuvijeQ1QLKIPljuw7E0+LrCR23bh3aThImcp3uhfhoCEYGa/QY6YmhPFFudMrns2/HgOaVmyrWtNYWOp/lIW5NnHJCS1KgMOB2vZO15i/zd6hEN8x2U1c2i1k1TKM3Nru8mgiDWFidQo1AQ6KuLxBE2vtYVYMN3CtNuNFxKLI3CXnoAAAA'}],
  ['assets/catalog-covers/mars-series.webp',{width:800,height:400,placeholder:'data:image/webp;base64,UklGRnYBAABXRUJQVlA4IGoBAACwCwCdASpQACgAPtFWpE2oJCMiMRIMkQAaCUWYF+gR32UqRzG2QGeyaLHO1m+wv9Tch+m29nA3GVpBoWBULlXAEieAYp6o72qeu8MBfWl7Ri5XZUVtQpQ0aLE6ZEHIZaXef7csTWAA/vKnmW6TBfQ3I1AJ7vfmf99m7nIjmaDObUsZ3hO50xBfxK1jqFCeS8pYXOrznyRefxB0RsytxTM8ljexAwpQguqJZjQbaCKSDS8ywirsOWzxl/x8YB0JJg69Ysmsfm5AY/Mapx7Gq3Lz1NCnJIMkl/w3019x5JhZ1FbJoLR5VQ1PXqjsAMwKjO/AcAdaRFSZl0bcCO5YefvzKJ8AyUKWWr6mGObXo8KaYxCjB9GmKXgBNorb69YYwWzD5u8TQLtlGGZupzXOaMUknBpV+AFVcAfNFQakFzMdYrbupqLQ28sBcEa8UZJTzSDsRKVbskQS4mzRORVvAWaLL8sLKHb1e0AAAA=='}],
]);
// Both states use the embedded placeholder. Only result tiles request the smaller file.
const cardPreviews=new Map([
  ['assets/coast-barnacles.jpg',{src:'assets/search-thumbs/coast-barnacles.webp',placeholder:'data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAwCdASoUAA0APvVmq04qpaQiMAgBUB6JZwCw7BddurGnRMGlB8AA3IRQCSA4w/jKAMtRiDR9RSfBY5N+E09EPJ0EWZZxaf/TWuAA'}],
  ['assets/coast-limpet.jpg',{src:'assets/search-thumbs/coast-limpet.webp',placeholder:'data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAADQAwCdASoUAA8APvVkqk4qpaOiMAgBUB6JQBadA0XQlfy0HT8VygAA98oebonGL1UdAAzbvK4MKZ83uCs9GSRoEJ+du63H9WOHk89EmrIXVAbTqvkQhWVygAA='}],
  ['assets/eco-oak.jpg',{src:'assets/search-thumbs/forest-quercus-glauca-preview.webp',placeholder:'data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAACQAwCdASoUAA8APvVkq04qpaQiMAgBUB6JZAC06BD/J8ISdLLAAP2FAw1BOOxz7cFfynXFzY/CSDtoNSKPUd3CeaYUUGv+zQx3hSOBWpAAAA=='}],
  ['assets/freshwater-dipper-japan.jpg',{src:'assets/search-thumbs/freshwater-dipper-japan.webp',placeholder:'data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAwCdASoUABAAPvVmq04qpaQiMAgBUB6JZwAAW4VwCYOeHlIEdp9gAP7DVwO8Spi9KFsjylHlVDPwYObm2t+/GrxyZzF00mD89UStADw0AA=='}],
  ['assets/lake-duck.jpg',{src:'assets/search-thumbs/lake-duck.webp',placeholder:'data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAACwAwCdASoUAAsAPvVmq04qpaQiMAgBUB6JYgCAAAipgQgMVO73wAD+VmZZCO1uEy3/+wW08Ccb9YPAho4hKblIWmgAAA=='}],
  ['assets/lake-cattail.jpg',{src:'assets/search-thumbs/lake-cattail.webp',placeholder:'data:image/webp;base64,UklGRnwBAABXRUJQVlA4IHABAABwCQCdASokADAAPtlaoUyoJSMiNVVaqQAbCWgAnTMf/r0Aei1LJ3noF9e1W6COOgLSlWrUInXEld4IZj8aROXRD57elH/m5aqkcwrgYIjQgRWBJwAA/mrUo78hy4WSsJ/nWpRpABLazbwDnjVkZ4n/Qqme76bEGRluPfUamc8fDdgYY3bZe4e1+GCoURbuN0QVUKsp7QVk00xpNrG9o9zWgLktrcV2KJPGiURxL8mQTthsY9lZCTXq2yTedkgQOi2sZbxzUC1TepteRIvL01Zfddh3lYRzKHquq/VK2w56Su5b2svel+qKkFVlT4hH3GdcqN6B5GZm4KQV5Rj0Wu6Bvzhad/x9gE5XBmMXC/7wVCsBcKKDhAzNPsmZgj9M+phsevC7CO8EeD+JNWZTUmmv41/vxIHYwWo+5UkM8kqnisK1GhQ0PXqOpKBqVy4kWO6Euihy6HuSOxeDxnSrPn+pxmmaB3yCTolFCHfMjAAAAA=='}],
  ['assets/lake-dragonfly.jpg',{src:'assets/search-thumbs/lake-dragonfly.webp',placeholder:'data:image/webp;base64,UklGRvIAAABXRUJQVlA4IOYAAADQBwCdASooAB0APtFepUyoJaOiMBqtUQAaCWQAqScACKiGmVBISOuoJZtEnbn1GwLMGp0QVpvu7iNSvuFl4zIpTj97XrGwAAD+M3Dlvb6MTjF99CSo88lqbSUOnjl6eN0m8weAWQW8N6/ziHjkmvlH8K3F5dZHGzZY7QBr2JAtfaXvEH2RHjdyjUtPKnsseRw2+C2GPe1qV7ltKtzPz5r1kEHWBd96oOn78aurnAC3fqnIWW2czKA5SCLowPr9Q6XKj72GXSff3YUddPd71VpwUDJ1rL7KhakoizhAd930NmpCDCeoAA=='}],
  ['assets/eco-evidence-quillwort.webp',{src:'assets/search-thumbs/eco-evidence-quillwort.webp',placeholder:'data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAAAwBQCdASooAB4APtlapkyoJSOiKq35ABsJYwC/sDzaOdEunZxK0znCT4nhhkU2maetAADae2c2YK8BQS2wvQF1b4d3N17/Dse+3RAbo4b0gqjoNXjmeIRHWEtWTWBXORocImSke/gv6IRg3BFAkbUQ8Iy91Jt/3gAuPSISmPhI8YtSu1j8u1BgAAA='}],
  ['assets/eco-evidence-nymph.webp',{src:'assets/search-thumbs/eco-evidence-nymph.webp',placeholder:'data:image/webp;base64,UklGRugAAABXRUJQVlA4INwAAADQBwCdASokADAAPslSnkynpKKiNUqo8BkJYwC9FApEXKsfDUwNJsWxXFpj2QVH4qqWpYNGKfJINtCDYlMOwWC90cA/KTn5IAD8YcPCdzmiAjA/SgcuJ1XA6WSGej+NiqgmgT91N7+i+Ic5tZAVhRkjeHGZoX0XZnCYG7AcX1v555v4KCabNGAUzbMr/pvrRGVtKIB55Zkzd/rLAMXp86gcGXcg+c+6eBDjukZQqAEHOKjnOPS+MNpEWHeQHBMVTi6zJfRmAOxm7SYzFu2gxosYu8gOKOA37iVN0AAA'}],
  ['assets/eco-moorhen.webp',{src:'assets/search-thumbs/eco-moorhen.webp',placeholder:'data:image/webp;base64,UklGRrgAAABXRUJQVlA4IKwAAACQBQCdASooABsAPsVOoEynpCMiNUwA8BiJYwC4qndYq+enk4Oh9dXlQgGo+zSnM1/STq9rDAD+2Zs5u3mq2IH258L+lZf3zrXaKgF7Bx0tFF49Ny28s6ZQIkPa1sil3KWfZDKw2253HWY0yvFk/Stqf2roZXWZmANXenZ8+yjzb/aB0kFeTlA6/AUQ1xIb/FfnPAb2AYufOs1vkuExZrmOm54LoMOquRdq5gAA'}],
  ['assets/eco-little-egret.webp',{src:'assets/search-thumbs/eco-little-egret.webp',placeholder:'data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAACwBACdASooAB4APs1WokynpSMiNUgA8BmJYwC9eVcE9UdFCWmekr+VwwTH0y8AAP7mpUa4wDAn/GyEXosnel9hhOReZ52xq9sICxeWrBoyFUckkZUvHnKlfCpkKGZUubQ3cHyyJcNkJwDayb1n9pODFwO53KXst8E5IYIBMezCiUbAAAA='}],
  ['assets/eco-pond-lily-close.webp',{src:'assets/search-thumbs/eco-pond-lily-close.webp',placeholder:'data:image/webp;base64,UklGRigBAABXRUJQVlA4IBwBAADwBwCdASogADAAPtlepkyoJaOiMBVdUQAbCWQAxQtBOhBAfXvevWRNdG1U4pkt45Py6L7spUOkp1EvlZLfQUBdH/Xt5P9kAgAA/veYwk4uOMFP/Enc0EZnnmVosKp0R8pikEIHkE5VSXDjVaQzuLVpj/vBqIFJ1e8Fnxo0n2OikkRpGp7CxyeXYQyzIWTTPg0Faz8dGXvfYyhYleQ7k/hhMIEa9dmPcikrhuTtJce90i/+4T/Y2r/fcPwUwN0O1sPB1OZTtCcRA13fLKrqdM7yS4EUae6BtbbdAVwRrC+FGgyQ3wnXIZgnIzQsGKL2LimAj8xZJBVQ8kGW9AIYI5L6JqP1HkBad6IHZQ+OWGWO8n1eCa3pO7f+ZuAAAA=='}],
  ['assets/eco-riftia-gills.webp',{src:'assets/search-thumbs/eco-riftia-gills.webp',placeholder:'data:image/webp;base64,UklGRiYBAABXRUJQVlA4IBoBAADwBwCdASooAB4APvFqqE4ppqOiMBVdUTAeCWgAtwFBV15LEK0aXH8CHz8GBVoF2zPJ8dBSy3fR1OQHkdNYtXmaFdVI3lgUDAAA/pBSC47+x+DROyxtu70ybYj/S5jyiYf5JOExYzTe6w/2w7B5jlQEm7iUfAWwrRIA6+kRqh00j88kGRWFIz8s3AI2PK5SVJBshOLinXlIA68pNtZuWIt5PodOenDwxW448xi2p8DI5mm2Oum34DBk7P9XtABH/UFneeEjq7NdT+Vf5AZIcc4tMowDygI7KziMzTLcBZxYdMtOhyJAfzbXTCPvj3Q0Cm19+JI+oCmIzoh26eA5Rzrh6INLWfgk2KO+tf8gA4NEXKellWEUi50TAAA='}],
  ['assets/eco-proof-stony-coral-polyps.webp',{src:'assets/search-thumbs/eco-proof-stony-coral-polyps.webp',placeholder:'data:image/webp;base64,UklGRlQBAABXRUJQVlA4IEgBAADQCACdASooACgAPvVqr1EqpaQirjgIAVAeiWMAyn70QH7gvAR7lWrm95dqbenpBeXZcPE7OcyA/NeLbNuvg+3M8KcIfiEBswPgN+UsvzQAAPiy1kFzcH3/00I4jcN8DEstLjZ/ubIGVk2bIZnwaBP25+KXV/+qexj4tYV9ohTmeECXh6jGbJet4te1qvxZf8Vy/A350q9Gjey8SxKdKruGh0E3PCIOXq5q89T34AAFTlnBfB9h7Y1Z75Cx1M+MesPDiQ2C72fL6NAwxnFNgvbu87yJBB7TcO+/zNd78kA5HEj1YQHY1our7Vbk8BlQsei4ONgWZbDpLc6U8tTUTmNz0sqdz8ukFTWr1MVRbMusDrfjUAq1tj/KssAyAJhCqAXGICvTTNB+WcBgWuSOfA43KVUFRpSa9uVvo1WG9NxUnwOBSY5BIAAA'}],
  ['assets/eco-diadema-ring.jpg',{src:'assets/search-thumbs/eco-diadema-ring.webp',placeholder:'data:image/webp;base64,UklGRigBAABXRUJQVlA4IBwBAAAQBwCdASooABsAPvVeqE4qpKOiNVgIAVAeiWIAvdMwYSHSZeMPtxI6uByKP5HvfH+V2vWUbezHHqNroNUmF9u6BAD2sRaOD3dgs+nwYnY5jtxRSPUObiFDOK0Zu7i5w9k+QGjXY/XkqIvSIWxCth3XZNBb31D5Q1cuD8MZxtL6nTZpzRKXVQTH3uCbiBLpYYizGX0qbSBWFzXquHt6F6puNYF6JQZhPGOzyn9DfE+rw9Q0mWyEyosRohnPALkyDJDrgz23wtd2Mii8ayeyBpCzr0xS25Dw4pjMa5ee5ga8wNBkSKXm3eJJXKv4nGj6oMucIPki0VciQFrSwGsknkbyOVVGaKzpu1vZybihj58JlITMzmxVk9gE/uAAAA=='}],
  ['assets/eco-indo-pacific-sergeant.jpg',{src:'assets/search-thumbs/eco-indo-pacific-sergeant.webp',placeholder:'data:image/webp;base64,UklGRrQAAABXRUJQVlA4IKgAAABQBgCdASooAB4APvFgqE4ppSOiNVgIATAeCWQAwOgQAGXfwgxFyg4qkftsoyAgczhVKviYcHff0Y8jQAD++EediG3u49jKJP1PQAznR2/ecU/D7CWPyI9rbooC2n1ScP0XGWesUsnUmkeDDL9sLasn2EjrSJNrCkpPtNIjfd4J7IJCAa5WBPi26vusQWcUXZVR7iF1jRm3MctOsYUP47yRw0dafb1AAAA='}],
  ['assets/eco-stream-salmon.webp',{src:'assets/search-thumbs/eco-stream-salmon.webp',placeholder:'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAABQBQCdASooAB4APvVqrE4qpqSiKrgN+VAeiUAXJACPYqJvskm9G+GotDcYj5wKCSMvhAAAx9w6qe6GeyTttisr9feUOw+JF02GHeyw+4/5iE5/bbe4xJSKXadVAFll6xiOaml9uTiWCfHEtCQs4a8277yW78f+ldhDADjx9pax4TpRriVabAlHfAAAAA=='}],
  ['assets/eco-evidence-mudskipper.webp',{src:'assets/search-thumbs/eco-evidence-mudskipper.webp',placeholder:'data:image/webp;base64,UklGRsQAAABXRUJQVlA4ILgAAACwBQCdASooAB4APvFmqk4ppaQiMBVdUTAeCWUAzNBRQKEC/Tdce8rL9M/a8dBR+7RN+AK2ftAA9wQR4izMxYYeyQW7N0ndcjqxb4tOAtkZM+4TWRsNvNrAW/QR0pepKWKbTmXXnvlsB7Jq4EwUTVVWpzny7L8crI5MrUOCs9fiLQkdgz75EqlnUx6nU4tSv2lKtEGQ0o5Tg75LKg258xYLIagsKlFuNHMwJqE/rI/d1DO1l5eiAAAA'}],
  ['assets/eco-evidence-alder.webp',{src:'assets/search-thumbs/eco-evidence-alder.webp',placeholder:'data:image/webp;base64,UklGRvwAAABXRUJQVlA4IPAAAACQBgCdASooAB4APvV2sFIqp6SiqrgIAVAeiUAXugQBdYlwcpWJh824PBcwXb2hHD5yYR65AZKgPM//dAegAPfKHtdsKe08BzOgHvX3QkuRwwtaU3FdG9/bnJte1N9u/Z6TEHK5b3rlVD/oUPF3dJELe4a8vmv5U6Lq8OhffajSXhBzQgR0QtdftBKzvZ0YK9+WING6wI8WoyZpJBC4NYeEUB1V5EposyVwBAHmkeNgz8j+zZuBDmxma2hrAqcW2AoPMY0dx6njKx7YlcsjvmyNN1HX0av42mKVl+COaVyfO794QKwtmvUBUMw7msfHIAA='}],
  ['assets/eco-evidence-crab.webp',{src:'assets/search-thumbs/eco-evidence-crab.webp',placeholder:'data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAACQBQCdASooAB4APt1coE4opSMiNUwBEBuJZ2R5VxgUgJje5kQW/Gnzl/KKWOBe4rLgCCsuAAD+DVDj5NHiwrgi+ReSnIOVdJyparDQZSE6UXS3UtcSRv6nIh4lSxD33LA28e+ggzyXKhbl84uyECOIkkkKYvncliadRbLO4Z4nbFiSkyKmwJc3AAA='}],
  ['assets/estuary-spoonbill.jpg',{src:'assets/search-thumbs/estuary-spoonbill.webp',placeholder:'data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAADwBgCdASooABsAPvVmrVCqpSQiqrgMAVAeiWcA0bxDo24BmA0Y+7mVqTBsvP8TfPsLZ+9SeGI3Xbi2ocq1yxpoAP5em5Q9cDHpQMgjcqTwxCXUnTV11V6eSCnzThqFASnchyrXGE11/olbaOZS0jyq6ATktVjVsFsNqSv+zWAnY7nFvZIRyHD5JJP6h1ZMwPst4LnjI9nSISUrDuAAAA=='}],
  ['assets/coast-ulva.jpeg',{src:'assets/search-thumbs/coast-ulva.webp',placeholder:'data:image/webp;base64,UklGRgABAABXRUJQVlA4IPQAAABQBwCdASooAB4APvVqrVEqpaQisBVYAVAeiWwArk9sih9KIHqfii8pAQD9L6DQE4ywSEYNmVHLqbiCvq65jWA+ixaWAOTpGwc12f4c36GKtWbs47kDPvYq15d3rbBBKXEW+2Q+K640Zctkbt7kCjEwgXQWhzob8wjmVRRvXo3ac863x1Zhqtk0gu9CXiJCgS86dzRiQEjDlz2u6hE0kQm7lAPj5hR9zfw9g0TAIeKKr95cg76mORMA0jlTcdYwJbxJO2UFJeu9mH6z6220QY81lxQhvnZs7yYBqwJ5a0xkP1ybqonNhpQr7TAT44pNgfkeAAAA'}],
  ['assets/eco-evidence-miscanthus.webp',{src:'assets/search-thumbs/eco-evidence-miscanthus.webp',placeholder:'data:image/webp;base64,UklGRsAAAABXRUJQVlA4ILQAAAAQBgCdASooABsAPvVyr1EqpyQiqqgBUB6JYwC4666QT3tWtwPYXlQdJ2fnYDsHMEmNBIdala/tK6AA9g/he8/SfVMzOx0XC6xiMNW+/8j/sv5/B/6/yWhkBq2it0Y4MeJrEnxHjf3pQEhY1dDVdpCR9mplIkbTnCqYy0jTf/p5vzPRVXe1fsVkxT2NPCYWiS/OWKIZsZm2xrGUg/c28MeMA72iIopsuRKouLYiwGmwAnZQAAA='}],
  ['assets/eco-evidence-lark.webp',{src:'assets/search-thumbs/eco-evidence-lark.webp',placeholder:'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAACQBACdASooABsAPvVmrE6qpSQiKrgN+VAeiWUAw6wvCYp1Lt0BB8Ae9xTt4AAAuRWzM7Ng3HYMZa+Gm25z8gx6TEXeJGNb5ru2UNqXrzXo+QiOlXo1UIBSwXDTauMdNsMfZ4oj2KrUpfdy2UvrSgAA'}],
  ['assets/eco-juniper.jpg',{src:'assets/search-thumbs/eco-juniper.webp',placeholder:'data:image/webp;base64,UklGRsQAAABXRUJQVlA4ILgAAABwBgCdASooABsAPtlcpE4oJaOiOrmYAQAbCWIAsOwh14kNVPjklmNpjfLEMGlAMYWVjQXiQmjt6YtHPgAA/iEVha7kGDVwa/MeY0wM/2x30W/j8cK8AfiymfFq6bJYDaIm06pn8SGJeaz/R3Sbs0cvZgf589vEpEK3SLSP/QX2OTzEkJaywD1xKeRdcQhGNtXp+tj52X2s/zTZQwl419rWFZlKeXTm2b5bNUsc9rVsEPrLPXojO0AA'}],
  ['assets/eco-evidence-accentor.webp',{src:'assets/search-thumbs/eco-evidence-accentor.webp',placeholder:'data:image/webp;base64,UklGRqAAAABXRUJQVlA4IJQAAAAQBgCdASooAB4APuVeqk4pJSQiNVgMASAciWUAuwBFbrsoPSzdCA5BmRZl1EihIjN6zjsVAKJqTKAA/gLXZh4D8pxHo5ojd+zKrmndxm4u95auvqIKMLihInrRyjq28rQinVPPzgSlyUsgW9wL8w7WbIU6sJV1Q6vYIZY5rQ1m2MKzTvngkrn38fW3qCmCRQYfAAAA'}],
  ['assets/eco-fir.webp',{src:'assets/search-thumbs/eco-fir.webp',placeholder:'data:image/webp;base64,UklGRr4AAABXRUJQVlA4ILIAAABwBgCdASooABsAPvViqk6qpSOiMBVdUVAeiUAWHYFX/4yFEU+a7yj8tTIcjVKM/dU3y2syf9MqkGZJ8AAA/uZkqX+UqcOEkahn1StafKeIQ6hxVYtzVtlYRYyclw7dELq4Qltu5zw9nwyUnWdiDtOhpKdaiH4jX31RQN/Gn4MQeAfm0oeHv9Q2tt71Vqo4zyxLysZEzaqQBb+Dh60TWTuDfpc16zTjWGCKyRtEju3yWkAA'}],
  ['assets/eco-mikado-real.jpg',{src:'assets/search-thumbs/eco-mikado-real.webp',placeholder:'data:image/webp;base64,UklGRrYAAABXRUJQVlA4IKoAAABwBgCdASooAB4APvVwr1KqpiQipWsxUB6JQBgbjKTaLGGa2fvVVDa4x7Q++9vEJ5McsI0qu2YJZU/rl4AA/I2CfWoi28XT6TQOhg4XGpqPyQSQREbn53MXdE0SrgQ39xa0Dogp9Ht9PykkASxi1n+LV7O3nXpmKU++daNQEBiAoWqrLoGR18CGJ1wKFNYKlKbohQpmUH3W4KbII5QQbWMpUNJouk3v+qioAA=='}],
  ['assets/eco-maple-specimen.jpg',{src:'assets/search-thumbs/eco-maple-specimen.webp',placeholder:'data:image/webp;base64,UklGRuYAAABXRUJQVlA4INoAAADwBwCdASokADAAPvV0r1MqpqQipzgKSVAeiWcAyrQsIlR84YtDP7+7gHgmh125nRSYVk/YorYcFvoruOLwmoihbIlxWHMrCKAA/iGvz7myYYpNuNW7i0yen7hq0+6t9cBzUzI/4VzlamH81W20xTCTnpaHY9pkHGf28zRJ19GsitqcXgAAtCf0RbnHGPBhDlxRgbTlPTJYweRQXISiadx3lZrllP1Yn0InpEQNd17yrqUcrNQc5JfHFYjMbq9UpY+oO93OCDyKn3ge6Y4l0HUFqV4sMPSllEAAAA=='}],
  ['assets/eco-evidence-squirrel.webp',{src:'assets/search-thumbs/eco-evidence-squirrel.webp',placeholder:'data:image/webp;base64,UklGRrQAAABXRUJQVlA4IKgAAACwBQCdASooABsAPvVorlAqpaQiqrgMAVAeiWMAw6wHf/s7gF82jLhM5tAB5SRo7cs5vGZp4AAA/iSE8gyV7Nn7JMUkOfG163N8YTSSOBpa5I2JJ9QHJj3abxbnv5kB9qAVOqatSl/wGSdIBjnOlmsQdpiUb4gju8KwbcYJneBNxhOy5WV1BjDGGDF0zN/zEArAE7uD30YCkiAG5SdJTwX4+NmDeFt/gAA='}],
  ['assets/eco-evidence-macaque.webp',{src:'assets/search-thumbs/eco-evidence-macaque.webp',placeholder:'data:image/webp;base64,UklGRvAAAABXRUJQVlA4IOQAAAAwBwCdASooABsAPuVgp04pJaOiNVgMASAciWYAnTNtQ7AbVXmOVD71cd28hOlAT6Ih7zMfnhz8SXgmFo+exbT8b0AA/o74P6T8mDgY/z5b6znVdzEfsSVCeyJHrVRnojIvz5JFsh0N0fOPTAbPC0Avdg6JSpElyREfC5cT5PYOdIBzZPzcDv9DtOY8Q5e10Zf/WIQu6ECInOheNYqieySTcUK5RxLYn4pukWitF/sBZaOUqkAq7JwBPt1AnhGAsEBfopMORY4mtLL+D+PBWtOhdH5+XgkJupeQAHhfG7lFVcGAAAA='}],
  ['assets/eco-proof-camphor-leaf.webp',{src:'assets/search-thumbs/eco-proof-camphor-leaf.webp',placeholder:'data:image/webp;base64,UklGRnYBAABXRUJQVlA4IGoBAAAwCgCdASokADAAPvFqqk4ppqQiLjgMyTAeCWQAnTMIQcK0693qoGGKt+307liUYOzLpXMZv4BiclZPCAUfmnA9DYoKyuTtMqhUdW/sYQUwiuqKeALfFfbRwIAAzeVEyd25cJWbds0rPuYzyTKMYAE4nu/bb2hEjjN/agsLCZYvQx0tgGNqyUrwWNpDJEP8QwUhokITfWrKGLWqTx4yOnTqtJ0XWP1ifmFkO0RjlZiDegbawfsXzc4HlUDLs8zL9wQ8KNDJ4HR3cfLzehGG6Lqmpk9QEj11b/7R/XYqq9G7awm5aRvR4uN76C5PvF2Vt5jJiDD85XoljveyBmiLq4GGbH0pgQyD/3YzosarDzWxeh6Te1PUyTcb2C0JKsE9W2/bjhUGCMzJLIgRmKQHwWAbNL44JJWWtF+VJXKMzthjOax0PPKBCiWDHSyXgDhsgWSgzvZxT1Sji0ZtQBW6UAFsYEUqVnHBU1aAAA=='}],
  ['assets/eco-evidence-fern.webp',{src:'assets/search-thumbs/eco-evidence-fern.webp',placeholder:'data:image/webp;base64,UklGRugAAABXRUJQVlA4INwAAACQBgCdASooAB4APvVosFGqpSSiqrgKAVAeiUAZsTaQVfqr5waOxS8iHQR3Hxdd1yX+YfjA1UOhUtL1zGhAAP7onWOmpmt5fbMbrj9PsoHGqNpyM4HlXaFAemrCIyPUPyqpSdFpXlKuyCjwjueQ9agaMqX1JsjFC91RCHhI4cR3yPTEdodp9UgajZwYc5PbycPrEBGQpxYBfbrsi0sbjfL5r2815bSW5vg71t6CKaaUcGKjZ0MWp6fx3YZNgbS75zkgRnxJGgVyha9YEBWYvUzLqt56d07ePe6r5WAA'}],
  ['assets/eco-caddis-larva-full.jpg',{src:'assets/search-thumbs/eco-caddis-larva-full.webp',placeholder:'data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAADQBACdASooABcAPvVwq0+qpyOiKrgMAVAeiWMAvzhDnRN2/m+eEPHnherpoIAcAAD8xgcEQDATL3MTtWPrlmacHILpLpmbqfU/RJ1c4F9vdxOp3JxVow72i/i9mW3SeRO0e3kpyUFJSO3rwAq9PRdUwaonSny29H2l/PT2ulAqNcgA'}],
  ['assets/eco-forest.webp',{src:'assets/search-thumbs/eco-forest.webp',placeholder:'data:image/webp;base64,UklGRggBAABXRUJQVlA4IPwAAABwCACdASokADAAPvVmq04qpaQiLjgMyVAeiWUAykG+QIOsChzlOzusvmPIMz9FtVJtEd3+/LYRf8ujM+1DG97q7gDzHWAbbETHxThAAP24CcijVFA51t87p85X3TZAsAYhkYzqa1DnmQc+pUeqRgzRHbeHc+JGb233T9/h20YSJqvJ/cdOMnysb4YI+HVqeR2jiJOUA1iCtBF1C1fcJNA6NgwBKAozMmQWIYkC4SB2JlnYNLMhVhqz8Zcjc86jDrOgrlq/BWzSYwZDYo3KQoSlUU+qzOjCSuem10VxNi5qRWCUcix4CdzM6YjDWoOhh9wGB3PdxPRhMyrAAAA='}],
  ['assets/forest-dorrigo-epiphyte-454.webp',{src:'assets/search-thumbs/forest-dorrigo-epiphyte-454.webp',placeholder:'data:image/webp;base64,UklGRioBAABXRUJQVlA4IB4BAADQBwCdASodADAAPvVurk8qpqSiMBqoAVAeiWQAuweqmwYEgPnKaC9DlLkvRaXN9MVWB0mP0FZKTa6NDM49l5esIdWg84i/AAD2AgfYHNGgo9Pyefku0vp735irfm2oRVsfnvfBJZr5ZTyt85+yNdnjEd2ZsFghH+6b4KLb44fHiu1YGanxmMBw0ksVkTYjdmS9n7P6WrKGcZ3NyXzp6YuJWD9It9M0mxdp5pO6OnSXH1mg7LNaTf9fQGA0ypOAXZ852JI2QoKnvAK4w8k4x2tjqveewiym/jck8rYWq8Pg7O16TmjVSBIIqAn7fNibSG5h+CxXPiS5WgJx0hvL3HYxCh3RPGtxJg97vpwym0Hn3zHuD6nihmRzdGvMQAAA'}],
  ['assets/forest-fir-foliage.jpg',{src:'assets/search-thumbs/forest-fir-foliage.webp',placeholder:'data:image/webp;base64,UklGRvoAAABXRUJQVlA4IO4AAADQBgCdASooABsAPvFsrk4ppqSiMBqqqTAeCWQAxnwWcheCUG26eFr7Xy0swFcMQG/Gd3N1TPcK40Sl0w3fmQAA/uWZzbUs06dgTpOE9DiTXcQlqaJvRQrUad2lEM5puCZ2Zk4Nt6UInXgLpdSeDDqQK83xN8FDMt3HFinjw9FaDp4BRWFFpMprPwpZjdzBFNWyaJLEfWK+t0gOogF06lNIWKwCXPfqWLIemJyw8OvrwQHhMzDvdUGMkuKrCkCll1fsGXMX2P1HCgjVDev5MiLK29Gq4srZ+UTVzaCPsYEDaV6CfJnjmHPBnnO9QAAA'}],
]);
// C4: these exact, independently checked search previews have no existing fallback.
// Keep card detail images and unrelated or recoverable previews on their original behavior.
const verifiedSearchPreviewFailures=new Map([
  ['article:mars.html',['assets/mars-viking-mosaic.jpg','仍可閱讀文章']],
  ['scene:mountain-band-alpine',['assets/mountain-realistic-ai-20261117-preview.webp','仍可進入場景']],
  ['article:ecosystem-estuary-shorebirds.html',['assets/eco-kentish-plover.webp','仍可閱讀文章']],
  ['card:kandelia-obovata',['assets/eco-evidence-kandelia.webp','仍可查看知識卡']],
  ['card:diatoms',['assets/eco-proof-diatoms.webp','仍可查看知識卡']],
  ['card:red-cypress',['assets/eco-evidence-cypress.webp','仍可查看知識卡']],
  ['card:yushan-rhododendron',['assets/eco-evidence-rhodo.webp','仍可查看知識卡']],
  ['card:swinhoes-pheasant',['assets/eco-forest-bird.webp','仍可查看知識卡']],
  ['card:antlion',['assets/dune-antlion-larva-880.webp','仍可查看知識卡']],
  ['card:rhizome',['assets/card-diagrams/rhizome.svg','仍可查看知識卡']],
  ['card:barnacle-cirri',['assets/coast-barnacle-patagonia.webp','仍可查看知識卡']],
  ['experiment:electron-slits',['assets/quantum-guide-cover.webp','仍可開啟實驗']],
  ['card:wafer-alignment-exposure',['assets/card-diagrams/wafer-alignment-exposure.webp','仍可查看知識卡']],
  ['card:wafer-inspection-sorting',['assets/card-diagrams/wafer-inspection-sorting.webp','仍可查看知識卡']],
  ['experiment:moon-phase',['assets/search-thumbs/city-phase-model.webp','仍可開啟實驗']],
  ['scene:ecosystem-nearshore',['assets/search-thumbs/nearshore-realistic-cover.webp','仍可進入場景']],
  ['scene:ecosystem-ocean',['assets/search-thumbs/ocean-realistic-cover.webp','仍可進入場景']],
  ['scene:mountain-band-nan-oak',['assets/forest-panorama-ai-v1-small.webp','仍可進入場景']],
  ['card:fibrous-roots',['assets/dune-switchgrass-detail.webp','仍可查看知識卡']],
  ['card:heart-valves',['assets/human/card-valves.webp','仍可查看知識卡']],
  ['card:wafer-loading',['assets/card-diagrams/wafer-loading.webp','仍可查看知識卡']],
  ['card:wafer-film-resist',['assets/card-diagrams/wafer-film-resist.webp','仍可查看知識卡']],
  ['card:wafer-pattern-transfer',['assets/card-diagrams/wafer-pattern-transfer.webp','仍可查看知識卡']],
  ['card:pulmonary-circuit',['assets/human/card-pulmonary.webp','仍可查看知識卡']],
  ['card:gut-peristalsis',['assets/human/card-peristalsis.webp','仍可查看知識卡']],
  ['scene:ecosystem-forest',['assets/catalog-covers/forest-overview.webp','仍可進入場景']],
  ['scene:ecosystem-grass',['assets/catalog-covers/highland-grass.webp','仍可進入場景']],
  ['card:wafer-dicing',['assets/card-diagrams/wafer-dicing.webp','仍可查看知識卡']],
  ['card:wafer-packaging',['assets/card-diagrams/wafer-packaging.webp','仍可查看知識卡']],
  ['card:wafer-final-test',['assets/card-diagrams/wafer-final-test.webp','仍可查看知識卡']],
  ['card:intestinal-villi',['assets/human/card-villi.webp','仍可查看知識卡']],
  ['scene:mountain-band-rong',['assets/catalog-covers/lowland-forest-floor.webp','仍可進入場景']],
  ['scene:mountain-band-mixed',['assets/catalog-covers/mixed-leaves.webp','仍可進入場景']],
  ['scene:mountain-band-tsuga',['assets/catalog-covers/tsuga-canopy.webp','仍可進入場景']],
  ['card:habitat',['assets/catalog-covers/habitat-profile.webp','仍可查看知識卡']],
  ['card:lunar-impact-crater',['assets/catalog-covers/lunar-crater-section.webp','仍可查看知識卡']],
  ['card:kentish-plover',['assets/catalog-covers/kentish-plover-outline.webp','仍可查看知識卡']],
  // For these later entries, require both the original src and exact thumb (including no thumb).
  ['article:moon-research.html',['assets/earth-moon-article.webp','仍可閱讀文章','assets/search-thumbs/earth-moon-article.webp']],
  ['article:pesticide.html',['assets/pesticide-garden.jpg','仍可閱讀文章','assets/search-thumbs/pesticide-garden.webp']],
  ['scene:ecosystem-coast',['assets/shore-v148-rock-460.webp','仍可進入場景',null]],
  ['scene:mountain-band-fir',['assets/catalog-covers/fir-cones.webp','仍可進入場景',null]],
  ['card:deep-sea-anglerfish',['assets/eco-anglerfish.webp','仍可查看知識卡',null]],
  ['card:bioelectrical-impedance',['assets/card-diagrams/bioelectrical-impedance.svg','仍可查看知識卡',null]],
  ['concept:quantum-interference',['assets/concept-diagrams/quantum-interference.svg','仍可查看觀念',null]],
  ['concept:quantum-amplitude',['assets/concept-diagrams/quantum-amplitude.svg','仍可查看觀念',null]],
  ['concept:quantum-phase',['assets/concept-diagrams/quantum-phase.svg','仍可查看觀念',null]],
  ['experiment:city-observatory-sky',['assets/city-observatory-sky.webp','仍可開啟實驗',null]],
  ['article:ecosystem-estuary-story.html',['assets/eco-estuary.webp','仍可閱讀文章','assets/search-thumbs/eco-estuary.webp']],
  ['article:moon.html',['assets/card-lunar-mare.webp','仍可閱讀文章','assets/search-thumbs/card-lunar-mare.webp']],
  ['article:ecosystem-alpine-story.html',['assets/eco-alpine.webp','仍可閱讀文章','assets/search-thumbs/eco-alpine.webp']],
  ['scene:ecosystem-broadleaf',['assets/broadleaf-ai-forest-preview.webp','仍可進入場景','assets/search-thumbs/broadleaf-ai-forest-preview.webp']],
  ['scene:ecosystem-ridge',['assets/ridge-scene-preview.webp','仍可進入場景','assets/search-thumbs/ridge-scene-preview.webp']],
  ['card:copepods',['assets/ocean-copepod.jpg','仍可查看知識卡',null]],
  ['article:ecosystem-ocean-story.html',['assets/eco-deep.webp','仍可閱讀文章','assets/search-thumbs/eco-deep.webp']],
  ['article:ecosystem-coast-story.html',['assets/eco-coast.webp','仍可閱讀文章','assets/search-thumbs/eco-coast.webp']],
  ['article:ecosystem-freshwater-story.html',['assets/eco-stream.webp','仍可閱讀文章','assets/search-thumbs/eco-stream.webp']],
  ['article:ecosystem-dune-story.html',['assets/eco-grassland.webp','仍可閱讀文章','assets/search-thumbs/eco-grassland.webp']],
  ['concept:quantum-wave-function',['assets/concept-diagrams/quantum-wave-function.svg','仍可查看觀念',null]],
  ['concept:quantum-measurement',['assets/concept-diagrams/quantum-measurement.svg','仍可查看觀念',null]],
  ['scene:ecosystem-alpine',['assets/alpine-bamboo-slope-preview.webp','仍可進入場景','assets/search-thumbs/alpine-bamboo-slope-preview.webp']],
  ['scene:ecosystem-freshwater',['assets/freshwater-scene-preview.webp','仍可進入場景','assets/search-thumbs/freshwater-scene-preview.webp']],
  ['card:taro',['assets/card-diagrams/taro-plant.svg','仍可查看知識卡',null]],
  ['scene:ecosystem-mixed',['assets/mixed-scene-preview.webp','仍可進入場景','assets/search-thumbs/mixed-scene-preview.webp']],
  ['scene:ecosystem-conifer',['assets/conifer-scene-preview.webp','仍可進入場景','assets/search-thumbs/conifer-scene-preview.webp']],
  ['scene:ecosystem-lake',['assets/lake-ai-shore-preview.webp','仍可進入場景','assets/search-thumbs/lake-ai-shore-preview.webp']],
  ['scene:ecosystem-estuary',['assets/estuary-ai-mudflat-preview.webp','仍可進入場景','assets/search-thumbs/estuary-ai-mudflat-preview.webp']],
  ['scene:ecosystem-dune',['assets/dune-ai-habitat.webp','仍可進入場景','assets/search-thumbs/dune-ai-habitat.webp']],
  ['concept:quantum-de-broglie-wavelength',['assets/concept-diagrams/quantum-de-broglie-wavelength.svg','仍可查看觀念',null]],
  ['concept:quantum-electron-diffraction',['assets/concept-diagrams/quantum-electron-diffraction.svg','仍可查看觀念',null]],
  ['concept:quantum-superposition',['assets/concept-diagrams/quantum-superposition.svg','仍可查看觀念',null]],
  ['concept:quantum-born-rule',['assets/concept-diagrams/quantum-born-rule.svg','仍可查看觀念',null]],
  ['concept:quantum-normalization',['assets/concept-diagrams/quantum-normalization.svg','仍可查看觀念',null]],
  ['concept:quantum-uncertainty',['assets/concept-diagrams/quantum-uncertainty.svg','仍可查看觀念',null]],
  ['concept:quantum-schrodinger-equation',['assets/concept-diagrams/quantum-schrodinger-equation.svg','仍可查看觀念',null]],
  ['concept:quantum-hamiltonian',['assets/concept-diagrams/quantum-hamiltonian.svg','仍可查看觀念',null]],
  ['concept:quantum-stationary-state',['assets/concept-diagrams/quantum-stationary-state.svg','仍可查看觀念',null]],
  ['concept:quantum-energy-levels',['assets/concept-diagrams/quantum-energy-levels.svg','仍可查看觀念',null]],
  ['concept:quantum-infinite-well',['assets/concept-diagrams/quantum-infinite-well.svg','仍可查看觀念',null]],
  ['concept:quantum-finite-well',['assets/concept-diagrams/quantum-finite-well.svg','仍可查看觀念',null]],
  ['concept:quantum-potential-barrier',['assets/concept-diagrams/quantum-potential-barrier.svg','仍可查看觀念',null]],
  ['concept:quantum-boundary-matching',['assets/concept-diagrams/quantum-boundary-matching.svg','仍可查看觀念',null]],
  ['concept:quantum-probability-current',['assets/concept-diagrams/quantum-probability-current.svg','仍可查看觀念',null]],
  ['concept:quantum-tunneling',['assets/concept-diagrams/quantum-tunneling.svg','仍可查看觀念',null]],
  ['concept:quantum-harmonic-oscillator',['assets/concept-diagrams/quantum-harmonic-oscillator.svg','仍可查看觀念',null]],
  ['concept:quantum-spin',['assets/concept-diagrams/quantum-spin.svg','仍可查看觀念',null]],
  ['concept:quantum-stern-gerlach',['assets/concept-diagrams/quantum-stern-gerlach.svg','仍可查看觀念',null]],
  ['concept:quantum-qubit',['assets/concept-diagrams/quantum-qubit.svg','仍可查看觀念',null]],
  ['concept:quantum-entanglement',['assets/concept-diagrams/quantum-entanglement.svg','仍可查看觀念',null]],
  ['article:ecosystem-lake-waterline.html',['assets/eco-lake.webp','仍可閱讀文章',null]],
  ['article:ecosystem-pond-birds.html',['assets/eco-pond-lily.webp','仍可閱讀文章',null]],
  ['article:quantum-double-slit.html',['assets/quantum-tonomura.jpg','仍可閱讀文章',null]],
  ['card:vivipary',['assets/eco-kandelia-propagules.webp','仍可查看知識卡','assets/search-thumbs/eco-kandelia-propagules.webp']],
  ['card:moon-phase',['assets/card-moon-phases.webp','仍可查看知識卡','assets/search-thumbs/card-moon-phases.webp']],
  ['card:marine-snow',['assets/card-marine-snow.webp','仍可查看知識卡','assets/search-thumbs/card-marine-snow.webp']],
  ['card:atomic-clock',['assets/card-nist-f2.webp','仍可查看知識卡','assets/search-thumbs/card-nist-f2.webp']],
  ['card:antenna-array',['assets/card-alma-array.webp','仍可查看知識卡','assets/search-thumbs/card-alma-array.webp']],
  ['card:treeline',['assets/card-xueshan-treeline.webp','仍可查看知識卡','assets/search-thumbs/card-xueshan-treeline.webp']],
  ['card:coral-bleaching',['assets/card-coral-bleaching.webp','仍可查看知識卡','assets/search-thumbs/card-coral-bleaching.webp']],
  ['card:tide-pool',['assets/eco-shore-pools.webp','仍可查看知識卡','assets/search-thumbs/eco-shore-pools.webp']],
  ['card:bamboo',['assets/eco-bamboo.webp','仍可查看知識卡','assets/search-thumbs/eco-bamboo.webp']],
  ["card:bird",["assets/eco-alpine-bird.webp","仍可查看知識卡","assets/search-thumbs/eco-alpine-bird.webp"]],
  ["card:roots",["assets/eco-breathing-roots.webp","仍可查看知識卡","assets/search-thumbs/eco-breathing-roots.webp"]],
  ["card:lunar-regolith",["assets/research-soil.jpg","仍可查看知識卡","assets/search-thumbs/research-soil.webp"]],
  ["card:natural-enemies",["assets/pesticide-parasitoid.jpg","仍可查看知識卡","assets/search-thumbs/pesticide-parasitoid.webp"]],
  ["card:caddisfly-case",["assets/freshwater-caddis-usgs.jpg","仍可查看知識卡","assets/search-thumbs/freshwater-caddis-usgs.webp"]],
  ["card:soft-coral",["assets/eco-soft-coral.webp","仍可查看知識卡","assets/search-thumbs/eco-soft-coral.webp"]],
  ["card:radio-telescope",["assets/card-radio-telescope.jpg","仍可查看知識卡","assets/search-thumbs/card-radio-telescope.webp"]],
  ["card:beach-morning-glory",["assets/eco-dune.webp","仍可查看知識卡","assets/search-thumbs/eco-dune.webp"]],
  ["card:fabric-blood-stain",["assets/card-diagrams/blood-stain-fabric.svg","仍可查看知識卡",null]],
  ["card:bath-itch",["assets/card-diagrams/bath-itch-timeline.svg","仍可查看知識卡",null]],
  ["card:lunar-mare",["assets/card-diagrams/lunar-mare.svg","仍可查看知識卡",null]],
  ["card:pesticide-resistance",["assets/card-diagrams/pesticide-resistance.svg","仍可查看知識卡",null]],
  ["card:ipm",["assets/card-diagrams/ipm.svg","仍可查看知識卡",null]],
  ["card:cold-trap",["assets/card-diagrams/cold-trap.svg","仍可查看知識卡",null]],
  ["card:giant-impact",["assets/card-diagrams/giant-impact.svg","仍可查看知識卡",null]],
  ["card:synchronous-rotation",["assets/card-diagrams/synchronous-rotation.svg","仍可查看知識卡",null]],
  ["card:chemosynthesis",["assets/card-diagrams/chemosynthesis.svg","仍可查看知識卡",null]],
  ["card:bt",["assets/card-diagrams/bt.svg","仍可查看知識卡",null]],
  ["card:magnetosphere",["assets/card-diagrams/magnetosphere.svg","仍可查看知識卡",null]],
  ["card:pesticide-fate",["assets/card-diagrams/pesticide-fate.svg","仍可查看知識卡",null]],
  ["card:intertidal-zone",["assets/card-diagrams/intertidal-zone.svg","仍可查看知識卡",null]],
  ["card:stolon",["assets/card-diagrams/stolon.svg","仍可查看知識卡",null]],
  ["card:magnetotail",["assets/card-diagrams/magnetotail.svg","仍可查看知識卡",null]],
  ["card:isotope",["assets/card-diagrams/isotope.svg","仍可查看知識卡",null]],
  ["card:magnetosheath",["assets/card-diagrams/magnetosheath.svg","仍可查看知識卡",null]],
  ["card:neutral-hydrogen",["assets/card-diagrams/neutral-hydrogen.svg","仍可查看知識卡",null]],
  ["card:wavelength",["assets/card-diagrams/wavelength.svg","仍可查看知識卡",null]],
  ["card:solar-wind",["assets/card-diagrams/solar-wind.svg","仍可查看知識卡",null]],
  ["card:pesticide-selectivity",["assets/card-diagrams/pesticide-selectivity.svg","仍可查看知識卡",null]],
  ["card:symbiotic-algae",["assets/card-diagrams/symbiotic-algae.svg","仍可查看知識卡",null]],
  ["card:photosynthesis",["assets/card-diagrams/photosynthesis.svg","仍可查看知識卡",null]],
  ["card:food-web",["assets/card-diagrams/food-web.svg","仍可查看知識卡",null]],
  ["card:ionosphere",["assets/card-diagrams/ionosphere.svg","仍可查看知識卡",null]],
  ["card:forest-type",["assets/forest-story-layers.svg","仍可查看知識卡",null]],
  ["card:forest-vegetation-belt",["assets/forest-story-conditions.svg","仍可查看知識卡",null]],
  ["card:cupule",["assets/forest-story-leaf-acorn.svg","仍可查看知識卡",null]],
  ["card:slope-aspect",["assets/forest-story-monsoon.svg","仍可查看知識卡",null]],
  ["card:turbidity",["assets/freshwater-turbidity-usgs.jpg","仍可查看知識卡",null]],
  ["card:organic-detritus",["assets/card-diagrams/organic-detritus.svg","仍可查看知識卡",null]],
  ["card:preharvest-interval",["assets/card-diagrams/preharvest-interval.svg","仍可查看知識卡",null]],
  ["card:pesticide-mrl",["assets/card-diagrams/pesticide-mrl.svg","仍可查看知識卡",null]],
  ["card:vascular-cambium",["assets/card-diagrams/vascular-cambium.svg","仍可查看知識卡",null]],
  ["card:moonquake",["assets/card-diagrams/moonquake.svg","仍可查看知識卡",null]],
  ["card:hydrothermal-vent",["assets/card-diagrams/hydrothermal-vent.svg","仍可查看知識卡",null]],
  ["card:platelets",["assets/card-diagrams/platelets.svg","仍可查看知識卡",null]],
]);
// Reuse the board's WebP when this catalogue cover lacks a search thumbnail.
const diagramCovers=new Map([
  ...['eco-lake','eco-kentish-plover','eco-pond-lily','human/red-blood-cells','human/jejunum-histology']
    .map(path=>['assets/'+path+'.webp','assets/diagram-thumbs/'+path.split('/').at(-1)+'.webp']),
  ['assets/quantum-tonomura.jpg','assets/diagram-thumbs/quantum-tonomura.webp'],
  ['assets/mars-viking-mosaic.jpg','city/orrery/plates/mars-viking-mosaic.webp']
]);
function appendPreview(item,li,meta,useThumbnail=false){
  const photo=Boolean(item.source),ai=item.credit.startsWith('AI');
  if(item.src?.startsWith('assets/military-technology/')&&item.src.endsWith('.svg'))li.classList.add('topic-illustration');
  const islandModel=item.credit==='島上模型・非實拍';
  const art=el('div',photo?'art photo':ai?'art ai':'art');
  const img=el('img');
  if(photo||ai){
    img.addEventListener('load',()=>{
      art.classList.toggle('portrait',img.naturalHeight>img.naturalWidth);
    },{once:true});
  }
  img.alt='';
  img.loading='lazy';
  // C4: limit messages to verified preview positions. Keep original dimensions and links.
  const newFailure=useThumbnail&&verifiedSearchPreviewFailures.get(item.type+':'+item.id);
  const previewFailure=
    item.type==='card'&&item.src?.startsWith('assets/military-technology/')?'仍可開啟詞卡':
    islandModel?(item.type==='guide'?'仍可查看導覽':'仍可進入場景'):
    item.type==='article'&&diagramEntry(item.id)?'仍可開啟圖解':
    item.type==='experiment'&&(['city-museum-ribbon','city-museum-shadow','city-wafer-line','qiaotou-sugar-press'].includes(item.id)||
      (item.id==='city-power-five-stations'&&item.src==='assets/city-power-five-stations.webp')||
      (item.id==='radio'&&item.src==='assets/search-thumbs/city-radio-model.webp')||
      (item.id==='studySolar'&&item.src==='city/orrery/saturn.jpg'))?'仍可開啟實驗':
    item.type==='article'&&((item.href==='human-circulation.html'&&item.src==='assets/human/red-blood-cells.webp')||
      (item.href==='ecosystem-forest-story.html'&&item.thumb==='assets/search-thumbs/forest-quercus-glauca-preview.webp')||
      (item.href==='human-digestion.html'&&item.src==='assets/human/jejunum-histology.webp'))?'仍可閱讀文章':
    item.type==='concept'&&(item.id==='math-probability-density'||(item.id==='math-expectation-value'&&item.src==='assets/concept-diagrams/math-expectation-value.svg'))?'仍可查看觀念':
    newFailure&&newFailure[0]===item.src&&(newFailure.length===2||(item.thumb??null)===newFailure[2])?newFailure[1]:null;
  if(previewFailure){
    img.addEventListener('error',()=>{
      art.classList.add('preview-failed');
      const message=el('span','preview-unavailable','預覽載入失敗，'+previewFailure);
      message.setAttribute('role','status');
      art.append(message);
    },{once:true});
  }
  if(islandModel){li.classList.add('island-model');img.width=960;img.height=480;}
  if(item.id==='studySolar'){img.width=526;img.height=266;}
  const guide=item.type==='guide'&&guidePreviews.get(item.src);
  const cover=useThumbnail&&(item.type==='series'||item.type==='article')&&searchCovers.get(item.src);
  const illustration=guide||cover;
  if(illustration){
    img.width=illustration.width;
    img.height=illustration.height;
    art.style.background='center / contain no-repeat url("'+illustration.placeholder+'")';
    const clear=()=>art.style.removeProperty('background');
    img.addEventListener('load',clear,{once:true});
    img.addEventListener('error',()=>{
      clear();
      if(cover){
        // Broken images lose their intrinsic height on narrow cards.
        img.style.aspectRatio=cover.width+' / '+cover.height;
        if(item.type==='series')img.style.color='#fff';
        img.alt='封面載入失敗';
      }else img.alt=item.name+'：導覽圖暫時無法載入';
    },{once:true});
  }
  const preview=item.type==='card'&&!item.thumb&&cardPreviews.get(item.src);
  if(preview){
    art.style.background='center / cover no-repeat url("'+preview.placeholder+'")';
    const clearPreview=()=>art.style.removeProperty('background');
    const showAlt=()=>{
      clearPreview();
      img.alt=cardRecords.get(item.id)?.photo?.alt||item.name;
    };
    img.addEventListener('load',clearPreview,{once:true});
    if(useThumbnail){
      img.addEventListener('error',()=>{
        img.addEventListener('error',showAlt,{once:true});
        img.src=item.src;
      },{once:true});
    }else img.addEventListener('error',showAlt,{once:true});
  }
  const diagramCover=!item.thumb&&item.type==='article'&&diagramEntry(item.id)&&diagramCovers.get(item.src);
  img.src=preview&&useThumbnail?preview.src:item.thumb||diagramCover||item.src;
  // Per-card tile framing (photo.tile in knowledge-card-data.js) keeps the subject inside the 2:1 tile.
  const tile=item.type==='card'&&cardRecords.get(item.id)?.photo?.tile;
  if(tile?.position)img.style.objectPosition=tile.position;
  if(tile?.fit==='contain'){img.style.objectFit='contain';if(tile.background)art.style.setProperty('--diagram-surface',tile.background);}
  art.append(img);
  if(photo||item.type==='card'){
    const figure=el('figure','result-preview');
    const cap=el('figcaption','photo-attribution');
    // Knowledge cards credit their photos inside the opened card (sources line and enlarged view).
    if(photo&&item.type==='card'&&cardRecords.get(item.id)?.definition)cap.append(el('span','preview-type','實拍'));
    else if(photo){
    const original=el('a','photo-original',item.credit.replace(/^實拍：/u,''));
    original.title=original.textContent;
    original.href=item.source;
    original.setAttribute('aria-label',item.name+'：'+original.textContent+'，查看原圖');
    cap.append(original);
    if(item.license){
      const license=el('a','photo-license','授權');
      license.href=item.license;
      license.setAttribute('aria-label',item.name+'的圖片授權');
      cap.append(' · ',license);
    }
    for(const link of cap.querySelectorAll('a')){
      link.target='_blank';
      link.rel='noopener noreferrer';
    }
    }else cap.append(el('span','preview-type',ai?'AI 情境示意・非實拍':'圖解'));
    figure.append(art,cap);
    li.append(figure);
  }else li.append(art);
  if(item.type!=='card')meta.append(el('span','media-credit',photo?'實拍':ai?'AI 情境示意・非實拍':(islandModel||item.credit==='原創圖解・非實拍')?item.credit:'圖解'));
  return img;
}
function canonicalCard(id){
 const u=new URL(location.pathname,location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
 u.searchParams.set('content','card');u.searchParams.set('card',id);u.hash='found-card-'+id;
 return u.pathname+u.search+u.hash;
}
function legacyArticleReturn(cardId){
 try{
  const query=params(), back=query.get('return');
  const candidate=back&&query.get('card')===cardId?new URL(back,location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/'):null;
  if(!candidate||candidate.origin!==location.origin||candidate.username||candidate.password||
     !/^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/[a-z0-9-]+(?:\.html)?$/.test(candidate.pathname)||
     (candidate.hash&&!/^#[a-z0-9][a-z0-9=-]{0,63}(?:\.\d{1,3})?$/.test(candidate.hash)))return;
  const path=raw=>new URL(raw,location.origin+'/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/').pathname.replace(/\.html$/,'');
  const legacy=knowledgeArticleListings.some(row=>path(row.href)===path(candidate.href));
  // A reader may have a separate canonical filename (e.g. forest's scroll reader).
  // Only the shared article route table and the corresponding indexed section can authorize it.
  const routes=typeof labContentRoutes==='undefined'?{}:labContentRoutes.articles;
  const canonicalId=Object.keys(routes).find(id=>path(routes[id])===path(candidate.href));
  const indexed=canonicalId&&typeof knowledgeArticleSections!=='undefined'&&
    (knowledgeArticleSections[canonicalId]??[]).some(section=>
      path(section.href)===path(candidate.href)&&new URL(section.href,location.href).hash===candidate.hash);
  if(legacy||indexed){candidate.searchParams.set('resume','1');return route(el('a',null,'← 回到剛才的文章位置'),candidate.href);}
 }catch{}
}
// These five published search illustrations intentionally differ from the card's media.
const inlineCardCoverAlts=new Map([
  ['card:forest-vegetation-belt:assets/forest-story-conditions.svg','森林條件受高度與地方環境共同影響'],
  ['card:cupule:assets/forest-story-leaf-acorn.svg','闊葉與殼斗果實示意'],
  ['card:habitat:assets/catalog-covers/habitat-profile.webp','棲地的圖解（非實拍）'],
  ['card:lunar-impact-crater:assets/catalog-covers/lunar-crater-section.webp','撞擊坑的圖解（非實拍）'],
  ['card:kentish-plover:assets/catalog-covers/kentish-plover-outline.webp','東方環頸鴴的圖解（非實拍）']
]);
function inlineCardImageAlt(item,record,diagramFirst){
  const ownCover=(!item.thumb||item.thumb===item.src)
    ? inlineCardCoverAlts.get(item.type+':'+item.id+':'+item.src) : undefined;
  return ownCover||(diagramFirst?record.diagram:record.photo??record.diagram)?.alt||item.name;
}
function makeInlineCard(item,resultId){
 const r=cardRecords.get(item.id);
 // Cards written in the six-part format (definition, explanation, look, examples, related, sources).
 if(r.definition)return makeFormattedCard(item,resultId,r);
 // These three existing covers intentionally use the diagram, not the photo.
 // Keep the original searchable SVG first and offer the actual credited photo in the supplement.
 const diagramFirst=['lunar-mare','intertidal-zone','stolon'].includes(item.id)&&r.photo&&r.diagram&&item.src===r.diagram.path;
 const panel=el('section','inline-card-panel');panel.id='inline-card-'+item.id;
 panel.setAttribute('aria-labelledby',panel.id+'-title');
 const head=el('div','inline-card-head'),title=el('h3',null,item.name),close=el('button',null,'收起');
 title.id=panel.id+'-title';close.type='button';close.dataset.closeCard=item.id;head.append(title,close);
 const media=el('div','inline-card-media');
 if(item.src){
  appendPreview(item,media,el('div')).alt=inlineCardImageAlt(item,r,diagramFirst);
 }
 const body=el('div','inline-card-reading');body.tabIndex=0;body.setAttribute('role','region');body.setAttribute('aria-label',item.name+'：內文可上下捲動');
 if(r.latin)body.append(el('i',null,r.latin));
 body.append(el('p',null,r.description));
 for(const part of r.sections??[]){
  body.append(el('h4',null,part.title),el('p',null,part.text),route(el('a',null,part.sourceName),part.reference));
 }
 if(r.handling){
  const box=el('aside','inline-card-handling'); box.append(el('strong',null,r.handling.title),el('p',null,r.handling.text));
  if(r.handling.reference)box.append(route(el('a',null,r.handling.sourceName||'處理建議'),r.handling.reference));
  body.append(box);
 }
 if(r.article){
  const article=new URL(r.article,location.href);article.searchParams.set('fromCard',r.id);
  const origin=new URL(location.href);origin.search=searchParameters();
  if(r.topic!=='military-technology')origin.searchParams.set('content','card');
  origin.searchParams.set('card',r.id);origin.hash=resultId;
  article.searchParams.set('searchReturn',origin.pathname+origin.search+origin.hash);
  body.append(route(el('a','inline-card-article','延伸閱讀：'+r.articleTitle+' →'),article.href));
 }
 const extra=el('details','inline-card-extra');extra.append(el('summary',null,'補充資料'));
 if(r.photo?.photoNote)extra.append(el('p',null,r.photo.photoNote));
 for(const p of [r.photo&&r.diagram ? (diagramFirst?r.photo:r.diagram):null,r.comparisonPhoto].filter(Boolean)){
  const figure=el('figure','inline-card-extra-figure'),pic=el('img');pic.src=p.path;pic.alt=p.alt;pic.loading='lazy';figure.append(pic);
  if(p.source){const cap=el('figcaption'); if(diagramFirst&&p===r.photo)cap.append('實拍 ');cap.append(route(el('a',null,p.credit+'／原圖'),p.source));if(p.license)cap.append(' · ',route(el('a',null,p.licenseLabel||'授權'),p.license));figure.append(cap);}
  extra.append(figure);
 }
 if(typeof ecologyCardArticles!=='undefined'){
  for(const link of ecologyCardArticles[r.id]??[]){
   if(link.href===r.article)continue;
   const line=el('p');line.append(route(el('a',null,link.title),resultDestination(item,resultId,link.href,'searchReturn')));extra.append(line);
  }
 }
 if(item.placements?.length)extra.append(habitatShortcuts(item,resultId,'',activeHabitat()));
 if(r.reference)extra.append(el('p',null));if(r.reference)extra.lastElementChild.append(route(el('a',null,'參考資料 ↗'),r.reference));
 body.append(extra);
 const backlink=legacyArticleReturn(r.id);if(backlink)body.append(backlink);
 if(item.src)panel.append(head,media,body);
 else{panel.classList.add('no-media');panel.append(head,body);}
 return panel;
}
function appendCredit(node,p){
 node.append(route(el('a',null,p.credit),p.source));
 if(p.license)node.append(' · ',route(el('a',null,p.licenseLabel||'授權'),p.license));
}
// One figure of a formatted card. Tapping it opens the full image with its credit.
function cardFigure(p,name,cls){
 const figure=el('figure',cls),button=el('button','card-zoom-trigger'),pic=el('img');
 button.type='button';button.setAttribute('aria-label','放大圖片：'+p.alt);
 pic.src=p.path;pic.alt=p.alt;pic.decoding='async';
 button.append(pic);figure.append(button);
 figure.append(el('figcaption',null,p.source?'實拍 · 點圖放大':'原創圖解・非實拍 · 點圖放大'));
 button.addEventListener('click',()=>openCardZoom(p,name));
 return figure;
}
let cardZoom;
function openCardZoom(p,name){
 if(!cardZoom){
  cardZoom=el('dialog','card-zoom');
  const close=el('button','card-zoom-close','關閉');close.type='button';close.addEventListener('click',()=>cardZoom.close());
  cardZoom.addEventListener('click',e=>{if(e.target===cardZoom)cardZoom.close()});
  cardZoom.append(close,el('img'),el('p','card-zoom-caption'));
  document.body.append(cardZoom);
 }
 const img=cardZoom.querySelector('img'),cap=cardZoom.querySelector('.card-zoom-caption');
 img.src=p.path;img.alt=p.alt;cap.replaceChildren(p.alt);
 if(p.source){cap.append(' · 攝影 ');appendCredit(cap,p);}else cap.append(' · '+name+'｜本站原創圖解');
 cardZoom.showModal();
}
// Six-part card: title (+ scientific name for organisms), definition, explanation,
// what to look for in the image, examples, and related cards / articles / sources.
function makeFormattedCard(item,resultId,r){
 const panel=el('section','inline-card-panel card-format');panel.id='inline-card-'+item.id;
 panel.setAttribute('aria-labelledby',panel.id+'-title');
 const head=el('div','inline-card-head'),titles=el('div','inline-card-titles'),title=el('h3',null,r.name),close=el('button',null,'收起');
 title.id=panel.id+'-title';close.type='button';close.dataset.closeCard=item.id;titles.append(title);
 if(r.latin&&r.kind==='organism')titles.append(el('i','inline-card-latin',r.latin));
 head.append(titles,close);
 const body=el('div','inline-card-reading');body.tabIndex=0;body.setAttribute('role','region');body.setAttribute('aria-label',r.name+'：內文可上下捲動');
 // The image keeps its own proportions (never stretched or cropped) and is shown at full
 // resolution, not the search thumbnail. Credits go to the enlarged view and the sources line.
 const media=[r.photo,r.diagram,r.comparisonPhoto].filter(Boolean);
 const main=media.find(p=>p.path===item.src)??(item.src?{path:item.src,alt:inlineCardImageAlt(item,r,false)}:null);
 if(main)body.append(cardFigure(main,r.name,'card-figure'));
 body.append(el('p','card-definition',r.definition),el('p','card-explanation',r.explanation));
 if(r.note)body.append(el('p','card-note',r.note));
 const section=(label,cls)=>{const box=el('section','card-part '+cls);box.append(el('h4',null,label));body.append(box);return box};
 if(r.look?.length){
  const box=section('看圖重點','card-look'),list=el('ul');
  for(const line of r.look)list.append(el('li',null,line));
  box.append(list);
  // The grid preview shows one image; a second one (diagram beside a photo) follows the hints.
  const second=media.find(p=>p!==main&&p.path!==main?.path);
  if(second)box.append(cardFigure(second,r.name,'card-second-figure'));
 }
 if(r.examples?.length||r.sections?.length){
  const box=section(r.sections?.length?'分情況看':'例子','card-examples'),list=el('ul');
  for(const line of r.examples??[])list.append(el('li',null,line));
  for(const part of r.sections??[]){
   const li=el('li');li.append(el('strong',null,part.title+'：'),part.text+' ');
   if(part.reference)li.append(route(el('a',null,part.sourceName||'來源'),part.reference));
   list.append(li);
  }
  box.append(list);
 }
 if(r.handling){
  const box=el('aside','inline-card-handling'); box.append(el('strong',null,r.handling.title),el('p',null,r.handling.text));
  if(r.handling.reference)box.append(route(el('a',null,r.handling.sourceName||'處理建議'),r.handling.reference));
  body.append(box);
 }
 const more=section('相關','card-related');
 const related=(r.related??[]).filter(id=>cardRecords.has(id));
 if(related.length){
  const line=el('p');line.append(el('span','card-label','相關卡片'));
  related.forEach((id,i)=>{if(i)line.append('、');line.append(route(el('a',null,cardRecords.get(id).name),canonicalCard(id)))});
  more.append(line);
 }
 const articles=[];
 if(r.article)articles.push({href:r.article,title:r.articleTitle});
 if(typeof ecologyCardArticles!=='undefined')for(const link of ecologyCardArticles[r.id]??[]){
  const page=link.href.split(/[?#]/)[0];
  if(!articles.some(a=>a.href.split(/[?#]/)[0]===page))articles.push(link);
 }
 if(articles.length){
  const line=el('p');line.append(el('span','card-label','出現在'));
  articles.forEach((link,i)=>{
   if(i)line.append('、');
   const article=new URL(link.href,location.href);article.searchParams.set('fromCard',r.id);
   line.append(route(el('a','inline-card-article',link.title),resultDestination(item,resultId,article.pathname+article.search+article.hash,'searchReturn')));
  });
  more.append(line);
 }
 if(r.tool){const line=el('p');line.append(el('span','card-label','動手試'),route(el('a',null,r.tool.label+' →'),r.tool.href));more.append(line);}
 if(item.placements?.length)more.append(habitatShortcuts(item,resultId,'',activeHabitat()));
 const sources=r.sources??(r.reference?[{name:'參考資料',url:r.reference}]:[]);
 if(sources.length){
  const line=el('p','card-sources');line.append(el('span','card-label','來源'));
  sources.forEach((s,i)=>{if(i)line.append('、');line.append(route(el('a',null,s.name),s.url))});
  more.append(line);
 }
 const credited=media.filter(p=>p.source&&body.querySelector('img[src="'+CSS.escape(p.path)+'"]'));
 if(credited.length){
  const line=el('p','card-sources');line.append(el('span','card-label','圖片'));
  credited.forEach((p,i)=>{if(i)line.append('；');appendCredit(line,p)});
  more.append(line);
 }
 const backlink=legacyArticleReturn(r.id);if(backlink)body.append(backlink);
 panel.append(head,body);
 return panel;
}
function toggleInlineCard(id){
 if(!cardRecords.has(id))return;
 const opening=openedCard!==id;
 retainedCard=!opening&&openedCardInjected?id:'';
 openedCard=opening?id:'';
 sync();render();
 const target=opening?document.querySelector('#inline-card-'+id+' button'):document.getElementById('found-card-'+id);
 target?.focus({preventScroll:true});
 target?.scrollIntoView({block:'nearest'});
}
let conceptDialog, conceptTrigger;
function openConceptCard(item, trigger){
  // 觀念卡（concept-card.js）載入時，觀念一律用它在原地打開。
  if(item?.type==='concept'&&window.ConceptCard?.has(item.id))return window.ConceptCard.open(item.id,trigger);
  if(!item?.inlineConcept||typeof HTMLDialogElement==='undefined')return false;
  if(!conceptDialog){
    conceptDialog=el('dialog','concept-card-dialog');
    conceptDialog.setAttribute('aria-labelledby','concept-card-title');
    conceptDialog.addEventListener('close',()=>{conceptTrigger?.focus({preventScroll:true});conceptTrigger=null;});
    conceptDialog.addEventListener('click',event=>{if(event.target===conceptDialog)conceptDialog.close();});
    document.body.append(conceptDialog);
  }
  const frame=el('div','concept-card-body');
  const head=el('div','concept-card-head'),title=el('h2',null,item.name),close=el('button',null,'關閉');
  title.id='concept-card-title';close.type='button';close.addEventListener('click',()=>conceptDialog.close());
  head.append(title,close);
  const detail=item.inlineConcept;
  const card=cardRecords.get(detail.cardId);
  frame.append(head,el('p',null,card&&!card.graphConcept?card.description:item.summary));
  if(item.src){
    const figure=el('figure','concept-diagram-figure'),image=el('img');
    image.src=item.src;image.alt=item.alt||'';image.decoding='async';
    figure.append(image,el('figcaption',null,item.credit||'原創圖解・非實拍'));frame.append(figure);
  }
  if(card){
    const media=card.graphConcept?(card.diagram??card.photo):null;
    const figure=media?el('figure','inline-card-extra-figure'):null;
    if(figure){
      const image=el('img');image.src=media.path;image.alt=media.alt;image.loading='lazy';
      figure.append(image);
      if(!card.graphConcept)frame.append(figure);
    }
    for(const part of card.sections??[]){
      const group=el('section','concept-card-section');
      group.append(el('h3',null,part.title),el('p',null,part.text),route(el('a',null,part.sourceName),part.reference));
      frame.append(group);
    }
    if(card.article){
      const group=el('section','concept-card-section');
      group.append(el('h3',null,'應用：'+card.name),el('p',null,card.teaser));
      if(card.graphConcept&&figure)group.append(figure);
      group.append(route(el('a',null,card.articleTitle),card.article));
      frame.append(group);
    }
    if(card.reference){
      const source=el('p','concept-card-more');source.append(route(el('a',null,'參考資料 ↗'),card.reference));frame.append(source);
    }
    const backlink=legacyArticleReturn(card.id);if(backlink)frame.append(backlink);
  }
  if(detail.example){
    const example=el('p','concept-card-example');
    example.append(el('strong',null,'例：'),detail.example);
    frame.append(example);
  }
  if(detail.goal){
    const goal=el('p','concept-card-goal');
    goal.append(el('strong',null,'學習目標：'),detail.goal);
    frame.append(goal);
  }
  const conceptLink=sibling=>{
    const link=route(el('a',null,sibling.name),sibling.href);
    link.addEventListener('click',event=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      if(openConceptCard(sibling,conceptTrigger))event.preventDefault();
    });
    return link;
  };
  const byConceptId=id=>all.find(row=>row.id===id&&row.inlineConcept);
  const requirements=(detail.prerequisites??[]).map(({id,reason})=>({concept:byConceptId(id),reason})).filter(row=>row.concept);
  if(requirements.length){
    const group=el('section','concept-card-section'),list=el('ul','concept-card-prerequisites');
    for(const {concept,reason} of requirements){
      const entry=el('li');entry.append(conceptLink(concept),el('small',null,reason));list.append(entry);
    }
    group.append(el('h3',null,'直接先備觀念'),list);frame.append(group);
  }
  const related=(detail.related??[]).map(byConceptId).filter(Boolean);
  if(related.length){
    const group=el('section','concept-card-section');
    const links=el('p','concept-card-related');
    links.append(...related.map(conceptLink));
    group.append(el('h3',null,'相關觀念'),links);frame.append(group);
  }
  if(detail.application){
    const use=el('section','concept-card-section');
    const more=el('p','concept-card-more');
    more.append(route(el('a',null,'在量子觀念圖中看位置'),detail.application));
    use.append(el('h3',null,'應用：量子力學'),el('p',null,detail.applicationSummary),more);
    frame.append(use);
  }
  if(detail.graphHref){
    const footer=el('div','concept-card-section');
    const more=el('p','concept-card-more');
    const graphHref=trigger?.id ? resultDestination(item,trigger.id,detail.graphHref,'searchReturn') : detail.graphHref;
    more.append(route(el('a',null,'在量子知識圖看關係'),graphHref));
    footer.append(more);frame.append(footer);
  }
  conceptDialog.replaceChildren(frame);
  conceptTrigger=trigger;
  if(!conceptDialog.open)conceptDialog.showModal();
  close.focus({preventScroll:true});
  return true;
}
function setHighlightedText(node, text, query){
  let cursor=0;
  for(const {start,end} of highlightRanges(text,query)){
    node.append(text.slice(cursor,start),el('mark',null,text.slice(start,end)));
    cursor=end;
  }
  node.append(text.slice(cursor));
  return node;
}
function habitatShortcuts(item, resultId, query, habitat){
  const words = normalize(query).split(' ').filter(Boolean);
  const score = ({name,parentName}) => words.filter(word => compact(name).includes(word) || compact(parentName).includes(word)).length;
  const places = [...item.placements].sort((a,b) => Number(b.scene===habitat)-Number(a.scene===habitat) || score(b)-score(a));
  const links = places.map(({id,name,cue,href}) => {
    const title = places.filter(place => place.name === name).length > 1 ? name + ' · ' + cue : name;
    const link = setHighlightedText(el('a','habitat-link'),title,query);
    link.id = resultId + '-at-' + id;
    link.setAttribute('aria-label',item.name + ' · ' + title);
    return route(link,resultDestination(item,link.id,href,'searchReturn'));
  });
  const context = el('div','result-context result-habitats');
  const visible = el('div','habitat-links');
  visible.append(...links.slice(0,2));
  context.append(el('p',null,'在剖面上找'),visible);
  if (links.length > 2) {
    const more = el('details');
    const rest = el('div','habitat-links');
    rest.append(...links.slice(2));
    more.append(el('summary',null,'看其餘 ' + (links.length - 2) + ' 處'),rest);
    context.append(more);
  }
  return context;
}
// Only an unsuccessful natural-language search pays for the question index.
// Keep the ordinary search synchronous, even if the network is unavailable.
const questionRoutes=new Map(Array.from(passport.values()).filter(hit=>hit.id)
  .map(hit=>['goal:'+hit.id,hit]));
const catalogueKeys=new Map(all.map(item=>[item.type+':'+item.id,item]));
let findRelated, loadingQuestions, questionTimer, questionGeneration=0, questionRetry=0, questionFailed=false;

async function readQuestions(){
  let timeout;
  try{
    const controller=new AbortController();
    const deadline=new Promise((resolve,reject)=>{
      timeout=setTimeout(()=>{
        controller.abort();
        reject(Error('Question index timeout'));
      },8000);
    });
    const request=fetch(new URL('./data/question-index.json?v=4',import.meta.url),{
      signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',
      cache:questionRetry?'reload':'default'
    }).then(response=>{
      if(!response.ok)throw Error('Question index unavailable');
      return response.json();
    });
    // A failed module import can be cached by the browser document.
    const url='./question-search.js?v=2'+(questionRetry?'&retry='+questionRetry:'');
    const [module,data]=await Promise.race([Promise.all([import(url),request]),deadline]);
    const records=new Map(catalogueKeys);
    for(const [key,hit] of questionRoutes){
      records.set(key,{name:hit.name,summary:hit.instruction||hit.source,aliases:[hit.source,hit.zone]});
    }
    findRelated=await module.questionFinder(data,records,compact);
  }catch{
    questionFailed=true;
  }finally{
    clearTimeout(timeout);
  }
}

function suggestQuestions(term,scope){
  clearTimeout(questionTimer);
  const generation=++questionGeneration;
  // A short title that isn't in the catalogue must not look like a hit on
  // some other work. Keep keyword recovery for short, unmarked names.
  const length=compact(term).length;
  const asking=/[?？嗎怎誰哪幾]|為何|什麼|甚麼|如何|多少|能否|我想/.test(term);
  if(length<4||(length<6&&!asking)||!/[\p{Script=Han}]/u.test(term)||/^《.+》$/.test(term))return {};
  if(questionFailed)return {failed:true};
  if(!findRelated){
    const show=()=>{
      if(generation!==questionGeneration)return;
      render();
      // A diagram's return URL (or browser Back) can arrive before the lazy results.
      const key=location.hash.slice(1)||history.state?.hubFocus?.key;
      if(document.activeElement===document.body&&key?.startsWith('found-'))
        focusResult(key,false,false);
      if(document.activeElement===$('#heading'))revealHeading();
    };
    // A tap on Search can land while the first input is already loading.
    // Subscribe to the same request instead of starting a second timer.
    if(loadingQuestions)loadingQuestions.then(show);
    else questionTimer=setTimeout(()=>{
      loadingQuestions=readQuestions().finally(()=>{loadingQuestions=null});
      loadingQuestions.then(show);
    },140);
    return {waiting:true};
  }
  const allowed=new Set(scope), items=[];
  let goal;
  for(const {key} of findRelated(term)){
    const destination=questionRoutes.get(key);
    const item=destination?.item||catalogueKeys.get(key);
    if(!allowed.has(item)||items.includes(item)||
       (type!=='all'&&type!==item.type&&!(type==='interactive'&&['experiment','scene'].includes(item.type))))continue;
    if(destination)goal=destination;
    items.push(item);
    if(items.length===3)break;
  }
  return {items,goal};
}

function revealHeading(){
  const heading=$('#heading');
  if($('#items').getAttribute('aria-busy')==='true')return;
  if(innerWidth<=600&&heading.getBoundingClientRect().top>innerHeight*0.5)
    heading.scrollIntoView({block:'center'});
  else heading.scrollIntoView({block:'nearest'});
}

const questionNotice=el('div');
questionNotice.id='question-retry';
questionNotice.hidden=true;
const retryQuestions=el('button',null,'重試相關搜尋');
retryQuestions.type='button';
retryQuestions.id='retry-questions';
questionNotice.append(el('p',null,'相關搜尋暫時無法載入。仍可用關鍵字搜尋。'),retryQuestions);
$('#empty').before(questionNotice);
retryQuestions.onclick=()=>{
  questionFailed=false;
  questionRetry++;
  render();
  $('#heading').focus();
};

function render(legacyConcept=null){
  const cardBrowse=type==='card';
  const articleBrowse=type==='article';
  const organisms=onlyOrganisms();
  const habitat=activeHabitat();
  const reading=activeReading();
  const series=activeSeries();
  const readingStates=new Map();
  if(articleBrowse&&progress){
    for(const record of progress.read()){
      const continuation=progress.continuation(record);
      if(record.finished||continuation)readingStates.set(record.id,{finished:record.finished,continuation});
    }
  }
  $('#reading-filter').hidden=!articleBrowse||!progress;
  $('#organism-filter')?.toggleAttribute('hidden',!ecologyCards());
  $('#habitat-filter').hidden=!organisms;
  $('#organism-map')?.toggleAttribute('hidden',!organisms);
  $('#organism-map').href='ecology-profile.html'+(habitat?'?'+new URLSearchParams({scene:habitat}):'');
  $('#search-title').textContent=organisms?'找生物':cardBrowse?'瀏覽知識卡':articleBrowse?'圖解與文章':'搜尋資料庫';
  $('#search-intro').textContent=organisms
    ?'可搜尋名稱、別名、學名或類群，也可以先選一處棲地。'
    :cardBrowse
    ?'從生物、構造或科學概念開始。可輸入名詞或選主題，再開啟卡片看圖解與說明。'
    :articleBrowse
    ?'從主題找圖解與文章，也可以搜尋內文。'
    :generalSearchIntro;
  const q=$('#q').value.trim(),label=topicNames.get(topic),unscopedPool=all.filter(item=>
    (topic==='all'||item.topic===label)&&(!organisms||item.kind==='organism'));
  const pool=series?unscopedPool.filter(item=>item.series===series)
    :habitat?unscopedPool.filter(item=>item.placements?.some(place=>place.scene===habitat))
    :unscopedPool;
  const filterReading=items=>reading?items.filter(item=>{
    const status=readingStates.get(item.id);
    return reading==='finished'?status?.finished:status?.continuation;
  }):items;
  // Clipboard selection can carry zero-width separators and completion marks.
  const term=q.replace(/[\u200B-\u200D\u2060\uFEFF]/g,'');
  const exact=passport.get(compact(term));
  const matches=filterReading((!q||normalize(term))?match(pool,exact?.name||term,type):[]);
  const index=exact?matches.indexOf(exact.item):-1;
  const outside=Boolean(exact&&index<0);
  if(index>0)matches.unshift(...matches.splice(index,1));
  passportResult(exact,outside);
  // Respect a literal match hidden behind a filter. In that case the original
  // "broaden search" control is a better answer than unrelated suggestions.
  const filtered=type!=='all'||topic!=='all'||series||habitat||reading;
  const canSuggest=term&&!exact&&!matches.length&&!legacyConcept&&
    !(filtered&&match(all,term,'all').length);
  const related=suggestQuestions(canSuggest?term:'',canSuggest?filterReading(pool):[]);
  if(related.items?.length)matches.push(...related.items);
  if(reading&&!q){
    const rank=new Map([...readingStates.keys()].map((id,index)=>[id,index]));
    matches.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
  }
  found=!q&&type==='all'?spread(matches):matches;
  // Lead a topic's own directory with its itinerary, without re-ranking queries.
  if(!q&&type==='all'&&topic!=='all'){
    const lead=found.findIndex(r=>r.type==='guide'&&r.id===topic);
    if(lead>0)found.unshift(...found.splice(lead,1));
  }
  if(legacyConcept&&!found.slice(0,take).includes(legacyConcept))
    found=[legacyConcept,...found.filter(row=>row!==legacyConcept)];
  const pinnedId=openedCard||retainedCard;
  const needsPin=Boolean(pinnedId)&&!found.slice(0,take).some(row=>row.type==='card'&&row.id===pinnedId);
  openedCardInjected=Boolean(openedCard)&&needsPin;
  if(needsPin){
    const pinned=all.find(row=>row.type==='card'&&row.id===pinnedId);
    if(pinned)found=[pinned,...found.filter(row=>row!==pinned)];
  }
  $('#heading').textContent=related.items?.length?'相關內容':q?'搜尋結果':series?seriesById.get(series).name+' · '+labels.article
    :organisms?'生態生物卡':topic!=='all'?label+' · '+(type==='all'?'所有內容':labels[type])
    :type==='all'?'可以從這裡開始':'瀏覽'+labels[type];
  const shown=Math.min(take,found.length),remaining=found.length-shown;
  const count=outside?'護照 1 項'+(found.length?'，篩選內另有 '+found.length+' 筆':''):'共 '+found.length+' 筆';
  if(related.waiting)$('#count').textContent='正在比對問題…';
  else if(related.items?.length)$('#count').textContent='「'+q+'」未逐字命中，推薦 '+related.items.length+' 筆';
  else $('#count').textContent=(q?'「'+q+'」':'')+count+(remaining?'，已顯示 '+shown+' 筆，還有 '+remaining+' 筆':'');
  $('#clear').hidden=!q;
typeSummary.textContent=typeHint(type)||[typeHint('card'),typeHint('concept')].filter(Boolean).join('；')||'各種搜尋結果怎麼用？';
for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',String(b.dataset.t===type));for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',String(b.dataset.v===view));
const root=$('#items');
root.classList.toggle('list',view==='list');
root.dataset.content=type;
root.setAttribute('aria-busy',String(Boolean(related.waiting)));
root.toggleAttribute('data-related',Boolean(related.items?.length));
questionNotice.hidden=!related.failed;
const frag=document.createDocumentFragment();
for(const item of found.slice(0,take)){
  const li=el('li'),copy=el('div','copy'),meta=el('div','result-meta');
  li.dataset.key=item.type+':'+item.id;
  const resultId='found-'+item.type+'-'+item.id;
  const diagram=item.type==='article'&&diagramEntry(item.id);
  const kind=el('span','kind',diagram?'圖解':labels[item.type]);
  kind.id='type-'+resultId;
  meta.append(kind,el('span','topic',item.topic));
  if(articleBrowse&&!series&&item.series)meta.append(el('span','topic',seriesById.get(item.series).name));
  const readingState=readingStates.get(item.id);
  if(readingState?.finished)meta.append(el('span','topic reading-finished','已讀完'));
  if(organisms&&item.organismGroup)meta.append(el('span','topic',item.organismGroup));
  if(view==='cards' && item.src)appendPreview(item,li,meta,true);
  const candidate=exact||related.goal;
  const goal=candidate?.item===item?candidate:null;
  const h=el('h3'),a=el('a');
  a.id=resultId;
  a.setAttribute('aria-describedby',kind.id);
  if(item.type==='card'&&cardRecords.has(item.id)){
    route(a,canonicalCard(item.id));a.dataset.inlineCard=item.id;
    a.setAttribute('aria-expanded',String(openedCard===item.id));
  }else if(item.inlineConcept){
    route(a,item.inlineConcept.graphHref?resultDestination(item,resultId):item.href);a.dataset.inlineConcept=item.id;a.setAttribute('aria-haspopup','dialog');
  }else if(goal?.id){
    route(a,resultDestination(item,resultId,goal.href,'returnTo'));
  }else route(a,resultDestination(item,resultId,diagram?.href||item.href));
  a.append(setHighlightedText(el('span'),goal?.title||item.name,q));
  h.append(a);
  const detailMatches=highlightRanges(item.detail,q).length;
  const preview=detailMatches&&!highlightRanges(item.summary,q).length
    ?snippet(item.detail,q,100):item.summary;
  const instruction=goal?.instruction||(goal?.id?(goal.boarding?'從知識島嶼的太空中心登艙，停靠後跟著引導前往'+goal.source+'。':
    '在知識島嶼的太空中心跟著引導，抵達後操作設備，取得「'+goal.name+'」的讀值。'):preview);
  copy.append(meta,h,setHighlightedText(el('p'),instruction,q));
  li.append(copy);
  if(readingState?.continuation){
    const resume=readingState.continuation;
    const context=el('div','result-context result-resume');
    const link=el('a',null,'續讀 · '+resume.chapter);
    link.id=resultId+'-resume';
    route(link,resultDestination(item,link.id,resume.href));
    context.append(link);
    li.append(context);
  }
  if(item.placements?.length)li.append(habitatShortcuts(item,resultId,q,habitat));
  if(q){
    const hit=sectionHit(item,q);
    if(hit){
      const context=el('div','result-context');
      const label=hit.references?'前往參考資料：':'前往段落：';
      const link=setHighlightedText(el('a','hit'),label+hit.title,q);
      link.id=resultId+'-section';
      route(link,resultDestination(item,link.id,hit.href));
      context.append(setHighlightedText(el('p','excerpt'),snippet(hit.text,q,110),q),link);
      li.append(context);
    }
    const names=(item.observations||[]).filter(n=>compact(n).includes(compact(q)));
    if(names.length)li.append(setHighlightedText(el('p','result-context match'),'可觀察：'+names.join('、'),q));
  }
  if(item.type==='card'&&openedCard===item.id&&cardRecords.has(item.id)){
    li.dataset.inlineOpen='';
    li.append(makeInlineCard(item,resultId));
  }
  frag.append(li);
}
root.replaceChildren(frag);
$('#quick-search').hidden=Boolean(q||type!=='all'||topic!=='all');
$('#empty').hidden=Boolean(found.length||outside||related.waiting);
if(!$('#empty').hidden)renderRecovery(q,label,pool,unscopedPool,habitat,filterReading);
$('#more').hidden=remaining===0;$('#more').textContent='再顯示 '+Math.min(12,remaining)+' 筆'}
function change(){openedCard='';retainedCard='';if(!onlyOrganisms())habitatSelect.value='';if(type!=='article')readingSelect.value='';updateSeriesOptions();sync();render()}
topicSelect.addEventListener('change',()=>{topic=topicSelect.value;take=12;change()});
organismToggle?.addEventListener('change',()=>{take=12;change()});
habitatSelect.addEventListener('change',()=>{take=12;change()});
readingSelect.addEventListener('change',()=>{take=12;change()});
seriesSelect.addEventListener('change',()=>{take=12;change()});
$('#types').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){type=b.dataset.t;take=12;change()}});$('#styles').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){view=b.dataset.v;change()}});
$('#q').addEventListener('input',e=>{if(!e.isComposing){take=12;change()}});$('#q').addEventListener('compositionend',()=>{take=12;change()});
$('#searchform').addEventListener('submit',e=>{
  e.preventDefault();
  change();
  $('#heading').focus({preventScroll:true});
  revealHeading();
});
$('#clear').onclick=()=>{$('#q').value='';take=12;change();$('#q').focus()};
$('#loosen').onclick=()=>{
  if(broader?.reading){
    readingSelect.value='';
    applyShortcut($('#q').value);
  }else if(broader?.series){
    seriesSelect.value='';
    applyShortcut($('#q').value);
  }else if(broader?.habitat){
    habitatSelect.value='';
    applyShortcut($('#q').value);
  }else if(broader){
    seriesSelect.value='';
    applyShortcut($('#q').value,broader.type,broader.topic?topic:'all');
  }
};
for(const button of $('#quick-search').querySelectorAll('button'))button.onclick=()=>applyShortcut(button.textContent);
$('#reset-filters').onclick=()=>{
  $('#q').value=''; type='all'; topic='all'; topicSelect.value='all'; if(organismToggle)organismToggle.checked=false; take=12;
  change(); $('#q').focus();
};
$('#more').onclick=()=>{const idx=take;take+=12;change();$('#items').children[idx]?.querySelector('h3 a').focus()};$('#items').addEventListener('click',e=>{
  if(e.button!==0||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
  const concept=e.target.closest('[data-inline-concept]');
  if(concept&&openConceptCard(all.find(item=>item.id===concept.dataset.inlineConcept),concept)){e.preventDefault();return;}
  const target=e.target.closest('[data-inline-card],[data-close-card]');
  if(!target)return;
  e.preventDefault();toggleInlineCard(target.dataset.inlineCard||target.dataset.closeCard);
});
$('#items').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&openedCard){e.preventDefault();toggleInlineCard(openedCard);}
});
window.addEventListener('popstate',read);document.querySelector('header [aria-current]').addEventListener('click',e=>{e.preventDefault();$('#q').focus()});read();
// Restore only this history entry's result; never carry search terms into storage.
$('#items').addEventListener('click',e=>{const a=e.target.closest('a'),item=a?.closest('li[data-key]');if(!item||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;try{history.replaceState({...history.state,hubFocus:{key:a.id||item.querySelector('h3 a').id}},'')}catch{}});
function focusResult(key,section,preventScroll){
  if(typeof key!=='string'||!key.startsWith('found-'))return;
  const anchor=document.getElementById(key)||
    (key.endsWith('-resume')?document.getElementById(key.slice(0,-7)):null);
  if(anchor?.closest('#passport-hit')){
    anchor.focus({preventScroll});
    return true;
  }
  const item=anchor?.closest('li[data-key]');
  if(!item||item.parentElement!==$('#items'))return;
  const visibleCard=item.hasAttribute('data-inline-open')?item.querySelector('[data-close-card]'):null;
  const target=visibleCard||(section?item.querySelector('.hit')||anchor:anchor);
  const more=target.closest('.result-habitats details');
  if(more)more.open=true;
  target.focus({preventScroll});
  return true;
}
function refreshReadingResults(){
  if(type!=='article'||!progress)return;
  const key=document.activeElement?.id;
  render();
  if(key?.startsWith('found-')&&!focusResult(key,false,true))$('#heading').focus({preventScroll:true});
}
// A native fragment navigation can reset focus after the initial hidden
// search title is replaced by the open reader. On a normal canonical load,
// restore focus to the actual visible close control without scrolling again.
// Do not take focus from a user or override the browser's history restore.
function restoreCanonicalOpenFocus(){
  const p=params();
  if(!openedCard||p.getAll('card').length!==1||p.get('card')!==openedCard||
     p.get('content')!=='card'||location.hash!=='#found-card-'+openedCard||
     (document.activeElement!==document.body&&document.activeElement!==document.documentElement))return;
  const close=document.getElementById('inline-card-'+openedCard)?.querySelector('[data-close-card]');
  if(close?.dataset.closeCard===openedCard&&close.getClientRects().length&&!close.disabled)
    close.focus({preventScroll:true});
}
progress?.onStorage(refreshReadingResults);
addEventListener('pageshow',e=>{
  if(!e.persisted&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')
    requestAnimationFrame(()=>requestAnimationFrame(restoreCanonicalOpenFocus));
  if(e.persisted)refreshReadingResults();
  if(e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
    const point=history.state?.hubFocus;
    if(point&&!focusResult(point.key,point.section,true)&&activeReading())$('#heading').focus();
  }
});
$('#dynamic-results').hidden=false;document.documentElement.classList.add('search-ready');
if(location.hash.startsWith('#found-')&&!focusResult(location.hash.slice(1),false,false)&&activeReading())$('#heading').focus();
})();