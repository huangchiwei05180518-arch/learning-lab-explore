(()=>{'use strict';
const {normalize,compact,match,sectionHit,snippet,highlightRanges,broaderMatch,suggestTerms}=window.LabSearchCore;
const all=unifiedSearchItems.map(r=>r.type==='article'?{...r,sections:knowledgeArticleSections[r.href]||[]}:r);
const $=s=>document.querySelector(s),labels={all:'全部',article:'文章',card:'知識卡',interactive:'場景與實驗',scene:'場景',experiment:'實驗',guide:'探索導覽',concept:'觀念',series:'專題'};
const typeHelp=$('.result-help'),typeSummary=typeHelp.querySelector('summary');
const typeNotes=typeHelp.querySelector('p').textContent.split(/[；。]/).filter(Boolean);
const typeHint=key=>typeNotes.find(note=>note.startsWith(labels[key]));
typeHelp.style.flexBasis='100%';
$('#types').after(typeHelp);
const params=()=>new URLSearchParams(location.search),el=(name,cls,txt)=>{const n=document.createElement(name);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};let type='all',topic='all',view='cards',take=12,found=[];
const cardRecords=new Map((typeof knowledgeCardRecords==='undefined'?[]:knowledgeCardRecords).map(row=>[row.id,row]));
let openedCard='';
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
function sync(){let u=new URL(location.href);u.search=searchParameters();u.hash='';if(openedCard){u.searchParams.set('card',openedCard);u.hash='found-card-'+openedCard;const back=params().get('return');if(back)u.searchParams.set('return',back);}try{history.replaceState(history.state,'',u.href)}catch{}}
function resultDestination(item,resultId,href=item.href,parameter=item.type==='card'||item.type==='experiment'?'returnTo':'searchReturn'){
  const result=new URL(location.pathname,location.origin + '/learning-lab-explore/');
  result.search=searchParameters();
  result.hash=resultId;
  const dest=new URL(href,location.href);
  dest.searchParams.set(parameter,result.pathname+result.search+result.hash);
  return dest.pathname+dest.search+dest.hash;
}
function read(){
  const p=params();
  const id=p.get('card');
  const legacyConceptId=cardRecords.get(id)?.conceptSearchId;
  const legacyConcept=legacyConceptId?all.find(item=>item.type==='concept'&&item.id===legacyConceptId):null;
  openedCard=cardRecords.has(id)&&!legacyConcept?id:'';
  $('#q').value=(p.get('q')||'').slice(0,100);
  type=Object.hasOwn(labels,p.get('content'))?p.get('content'):location.hash==='#article-directory'?'article':'all';
  if(openedCard)type='card';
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
]);
function appendPreview(item,li,meta,useThumbnail=false){
  const photo=Boolean(item.source),ai=item.credit.startsWith('AI');
  const art=el('div',photo?'art photo':ai?'art ai':'art');
  const img=el('img');
  if(photo||ai){
    img.addEventListener('load',()=>{
      art.classList.toggle('portrait',img.naturalHeight>img.naturalWidth);
    },{once:true});
  }
  img.alt='';
  img.loading='lazy';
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
  img.src=preview&&useThumbnail?preview.src:item.thumb||item.src;
  art.append(img);
  if(photo||item.type==='card'){
    const figure=el('figure','result-preview');
    const cap=el('figcaption','photo-attribution');
    if(photo){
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
  if(item.type!=='card')meta.append(el('span','media-credit',photo?'實拍':ai?'AI 情境示意・非實拍':item.credit==='原創圖解・非實拍'?item.credit:'圖解'));
  return img;
}
function canonicalCard(id){
 const u=new URL(location.pathname,location.origin + '/learning-lab-explore/');
 u.searchParams.set('content','card');u.searchParams.set('card',id);u.hash='found-card-'+id;
 return u.pathname+u.search+u.hash;
}
function legacyArticleReturn(cardId){
 try{
  const query=params(), back=query.get('return');
  const candidate=back&&query.get('card')===cardId?new URL(back,location.origin + '/learning-lab-explore/'):null;
  const known=candidate&&candidate.origin===location.origin&&!candidate.username&&!candidate.password&&knowledgeArticleListings.some(row=>new URL(row.href,location.origin + '/learning-lab-explore/').pathname.replace(/\.html$/,'')===candidate.pathname.replace(/\.html$/,''));
  if(known){candidate.searchParams.set('resume','1');return route(el('a',null,'← 回到剛才的文章位置'),candidate.href);}
 }catch{}
}
function makeInlineCard(item,resultId){
 const r=cardRecords.get(item.id);
 const panel=el('section','inline-card-panel');panel.id='inline-card-'+item.id;
 panel.setAttribute('aria-labelledby',panel.id+'-title');
 const head=el('div','inline-card-head'),title=el('h3',null,item.name),close=el('button',null,'收起');
 title.id=panel.id+'-title';close.type='button';close.dataset.closeCard=item.id;head.append(title,close);
 const media=el('div','inline-card-media');
 if(item.src){
  appendPreview(item,media,el('div')).alt=(r.photo??r.diagram)?.alt||item.name;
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
  const origin=new URL(location.href);origin.search=searchParameters();origin.searchParams.set('content','card');origin.searchParams.set('card',r.id);origin.hash=resultId;
  article.searchParams.set('searchReturn',origin.pathname+origin.search+origin.hash);
  body.append(route(el('a','inline-card-article','延伸閱讀：'+r.articleTitle+' →'),article.href));
 }
 const extra=el('details','inline-card-extra');extra.append(el('summary',null,'補充資料'));
 if(r.photo?.photoNote)extra.append(el('p',null,r.photo.photoNote));
 for(const p of [r.photo&&r.diagram ? r.diagram:null,r.comparisonPhoto].filter(Boolean)){
  const figure=el('figure','inline-card-extra-figure'),pic=el('img');pic.src=p.path;pic.alt=p.alt;pic.loading='lazy';figure.append(pic);
  if(p.source){const cap=el('figcaption'); cap.append(route(el('a',null,p.credit+'／原圖'),p.source));if(p.license)cap.append(' · ',route(el('a',null,p.licenseLabel||'授權'),p.license));figure.append(cap);}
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
function toggleInlineCard(id){
 if(!cardRecords.has(id))return;
 const opening=openedCard!==id;openedCard=opening?id:'';
 sync();render();
 const target=opening?document.querySelector('#inline-card-'+id+' button'):document.getElementById('found-card-'+id);
 target?.focus({preventScroll:true});
 target?.scrollIntoView({block:'nearest'});
}
let conceptDialog, conceptTrigger;
function openConceptCard(item, trigger){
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
  $('#search-title').textContent=organisms?'找生物':cardBrowse?'瀏覽知識卡':articleBrowse?'瀏覽文章':'搜尋資料庫';
  $('#search-intro').textContent=organisms
    ?'可搜尋名稱、別名、學名或類群，也可以先選一處棲地。'
    :cardBrowse
    ?'從生物、構造或科學概念開始。可輸入名詞或選主題，再開啟卡片看圖解與說明。'
    :articleBrowse
    ?'挑一個主題開始閱讀，或搜尋文章內的段落。'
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
  const matches=filterReading((!q||normalize(q))?match(pool,q,type):[]);
  if(reading&&!q){
    const rank=new Map([...readingStates.keys()].map((id,index)=>[id,index]));
    matches.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
  }
  found=!q&&type==='all'?spread(matches):matches;
  if(legacyConcept&&!found.slice(0,take).includes(legacyConcept))
    found=[legacyConcept,...found.filter(row=>row!==legacyConcept)];
  if(openedCard&&!found.slice(0,take).some(row=>row.type==='card'&&row.id===openedCard)){
    const pinned=all.find(row=>row.type==='card'&&row.id===openedCard);
    if(pinned)found=[pinned,...found.filter(row=>row!==pinned)];
  }
  $('#heading').textContent=q?'搜尋結果':series?seriesById.get(series).name+' · 文章'
    :organisms?'生態生物卡':topic!=='all'?label+' · '+(type==='all'?'所有內容':labels[type])
    :type==='all'?'可以從這裡開始':'瀏覽'+labels[type];const shown=Math.min(take,found.length),remaining=found.length-shown;$('#count').textContent=(q?'「'+q+'」':'')+'共 '+found.length+' 筆'+(remaining?'，已顯示 '+shown+' 筆，還有 '+remaining+' 筆':'');$('#clear').hidden=!q;
typeSummary.textContent=typeHint(type)||[typeHint('card'),typeHint('concept')].filter(Boolean).join('；')||'各種搜尋結果怎麼用？';
for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',String(b.dataset.t===type));for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',String(b.dataset.v===view));
const root=$('#items');
root.classList.toggle('list',view==='list');
root.dataset.content=type;
const frag=document.createDocumentFragment();
for(const item of found.slice(0,take)){
  const li=el('li'),copy=el('div','copy'),meta=el('div','result-meta');
  li.dataset.key=item.type+':'+item.id;
  const resultId='found-'+item.type+'-'+item.id;
  const kind=el('span','kind',labels[item.type]);
  kind.id='type-'+resultId;
  meta.append(kind,el('span','topic',item.topic));
  if(articleBrowse&&!series&&item.series)meta.append(el('span','topic',seriesById.get(item.series).name));
  const readingState=readingStates.get(item.id);
  if(readingState?.finished)meta.append(el('span','topic reading-finished','已讀完'));
  if(organisms&&item.organismGroup)meta.append(el('span','topic',item.organismGroup));
  if(view==='cards' && item.src)appendPreview(item,li,meta,true);
  const h=el('h3'),a=el('a');
  a.id=resultId;
  a.setAttribute('aria-describedby',kind.id);
  if(item.type==='card'&&cardRecords.has(item.id)){
    route(a,canonicalCard(item.id));a.dataset.inlineCard=item.id;
    a.setAttribute('aria-expanded',String(openedCard===item.id));
  }else if(item.inlineConcept){
    route(a,item.inlineConcept.graphHref?resultDestination(item,resultId):item.href);a.dataset.inlineConcept=item.id;a.setAttribute('aria-haspopup','dialog');
  }else route(a,resultDestination(item,resultId));
  a.append(setHighlightedText(el('span'),item.name,q));
  h.append(a);
  const detailMatches=highlightRanges(item.detail,q).length;
  const preview=detailMatches&&!highlightRanges(item.summary,q).length
    ?snippet(item.detail,q,100):item.summary;
  copy.append(meta,h,setHighlightedText(el('p'),preview,q));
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
$('#empty').hidden=Boolean(found.length);
if(!found.length)renderRecovery(q,label,pool,unscopedPool,habitat,filterReading);
$('#more').hidden=remaining===0;$('#more').textContent='再顯示 '+Math.min(12,remaining)+' 筆'}
function change(){openedCard='';if(!onlyOrganisms())habitatSelect.value='';if(type!=='article')readingSelect.value='';updateSeriesOptions();sync();render()}
topicSelect.addEventListener('change',()=>{topic=topicSelect.value;take=12;change()});
organismToggle?.addEventListener('change',()=>{take=12;change()});
habitatSelect.addEventListener('change',()=>{take=12;change()});
readingSelect.addEventListener('change',()=>{take=12;change()});
seriesSelect.addEventListener('change',()=>{take=12;change()});
$('#types').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){type=b.dataset.t;take=12;change()}});$('#styles').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){view=b.dataset.v;change()}});
$('#q').addEventListener('input',e=>{if(!e.isComposing){take=12;change()}});$('#q').addEventListener('compositionend',()=>{take=12;change()});$('#searchform').addEventListener('submit',e=>{e.preventDefault();change()});$('#clear').onclick=()=>{$('#q').value='';take=12;change();$('#q').focus()};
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
progress?.onStorage(refreshReadingResults);
addEventListener('pageshow',e=>{
  if(e.persisted)refreshReadingResults();
  if(e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
    const point=history.state?.hubFocus;
    if(point&&!focusResult(point.key,point.section,true)&&activeReading())$('#heading').focus();
  }
});
$('#dynamic-results').hidden=false;document.documentElement.classList.add('search-ready');
if(location.hash.startsWith('#found-')&&!focusResult(location.hash.slice(1),false,false)&&activeReading())$('#heading').focus();
})();
