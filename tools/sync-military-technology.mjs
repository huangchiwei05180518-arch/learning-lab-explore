// Keep the published D4 records intact. This is the single writer for
// data/military-technology.json's static entry points and search projections.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {districtById} from '../city/districts.js';

const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const {id,topic,publishedOn,credit,guide,stops}=JSON.parse(read('data/military-technology.json'));
assert.match(id,/^[a-z][a-z0-9-]+$/);
const guideURL=id+'.html', topicURL='articles.html?topic='+id;
const esc=t=>t.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const check=process.argv.includes('--check');
const changed=new Map();
function stage(file,text){
  if(read(file)!==text)changed.set(file,text);
}
function cover(row){
  assert.match(row.cover,/^[a-z-]+\.webp$/);
  const path='assets/'+id+'/'+row.cover;
  const bytes=readFileSync(new URL(path,root));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  return path;
}
const tour={
  id,publishedOn,href:guideURL,name:guide.name,topic:id,featuredOnHome:false,
  cover:cover(guide),alt:guide.alt,caption:credit,searchCredit:credit,
  summary:guide.summary,action:guide.action,aliases:[topic,...guide.aliases]
};
const destinations=stops.map(row=>{
  const location=districtById.get(row.id);
  assert.ok(location?.entry?.length,'Missing entrance '+row.id);
  return {
    id:row.id,cover:cover(row),caption:credit,publishedOn,
    href:'knowledge-city.html?place='+row.id+'&guide='+id,
    type:'scene',name:location.name,
    summary:'「'+row.subject+'」的關聯場景。'+row.action+row.cue,action:row.action,
    aliases:[...new Set([row.subject,row.term,...row.aliases])],topic:id
  };
});
const places=[tour,...destinations];
assert.equal(new Set(places.map(p=>p.id)).size,places.length);
assert.equal(stops.length,3);
function project({type='guide',id,href,name,summary,aliases}){
  return {id,type,href,name,aliases,summary,topic};
}

// Project only these four records, preserving order and every unrelated byte.
// Refuse to silently repurpose an existing ID or remove an old scene.
function update(list,rows){
  // Future long-form articles and term cards are owned by their own writers.
  const owned=list.filter(p=>(p.topic===topic||p.topic===id)&&
      (p.type==='scene'||(p.id===id&&(p.type==='guide'||!p.type))));
  if(owned.length)assert.deepEqual(owned.map(p=>p.id),rows.map(p=>p.id));
  for(const row of rows){
    const at=list.findIndex(p=>p.id===row.id);
    if(at<0)list.push(row);
    else{
      const previous=list[at];
      assert.equal(previous.topic,row.topic,'Shared ID '+row.id);
      assert.equal(previous.type,row.type);
      assert.deepEqual(Object.keys(previous).sort(),Object.keys(row).sort(),'Reconcile new fields before refreshing '+row.id);
      list[at]=row;
    }
  }
}
function patch(file,key,edit){
  const text=read(file);
  const marker=new RegExp('^const '+key+'\\s*=\\s*','m').exec(text);
  const start=marker.index+marker[0].length,end=text.lastIndexOf(';');
  const raw=text.slice(start,end);
  const value=JSON.parse(raw), serialize=()=>JSON.stringify(value,null,raw.includes('\n')?2:0);
  assert.equal(serialize(),raw,file+' format changed');
  edit(value);
  stage(file,text.slice(0,start)+serialize()+text.slice(end));
}
patch('content-catalog.js','labContentCatalog',data=>{
  const shortcut={href:topicURL,label:topic};
  if(data.topics[id])assert.equal(data.topics[id],topic);
  if(data.home.topicShortcuts[id])assert.deepEqual(data.home.topicShortcuts[id],shortcut);
  data.topics[id]=topic;
  data.home.topicShortcuts[id]=shortcut;
  update(data.guides,[tour]);
  update(data.destinations,destinations);
});
patch('knowledge-explore-data.js','knowledgeExploreRecords',data=>update(data,places.map(project)));
patch('unified-search-data.js','unifiedSearchItems',data=>update(data,places.map(p=>({
  ...project(p),src:p.cover,credit:p.caption
}))));
patch('content-route-data.js','labContentRoutes',({destinations})=>{
  for(const {id,type='guide',href}of places){
    if(destinations[href])assert.deepEqual(destinations[href],{id,type});
    destinations[href]={id,type};
  }
});

function insert(html,key,content,before){
  const open='<!-- '+key+':start -->',end='<!-- '+key+':end -->';
  const head=html.indexOf(open),tail=html.indexOf(end);
  if(head!==-1||tail!==-1){
    assert.ok(head>=0&&tail>head&&head===html.lastIndexOf(open)&&tail===html.lastIndexOf(end),key);
    return html.slice(0,head+open.length)+content+html.slice(tail);
  }
  const index=html.indexOf(before);
  assert.ok(before&&index>=0&&index===html.lastIndexOf(before),'Missing unique '+key+' position');
  return html.slice(0,index)+open+content+end+html.slice(index);
}

let home=read('index.html');
home=insert(home,id,'<li><a href="'+topicURL+'">'+esc(topic)+'</a></li>','</ul><!-- guide-catalog:end -->');
stage('index.html',home);
let explore=read('explore.html');
const art='<img src="'+tour.cover+'" alt="'+esc(tour.alt)+'" width="960" height="480" loading="lazy">';
const card='<a class="topic-card" id="guide-'+id+'" href="'+guideURL+'"><figure class="guide-cover">'+art+
  '<figcaption>'+esc(credit)+'</figcaption></figure><h3>'+esc(tour.name)+'</h3><p>'+esc(tour.summary)+
  '</p><strong>'+esc(tour.action)+' →</strong></a>';
explore=insert(explore,id,card,'</div><!-- guide-catalog:end -->');
stage('explore.html',explore);
let search=read('articles.html');
const item=p=>'<li><a href="'+esc(p.href)+'">'+esc(p.name)+'</a></li>';
const directory='<details><summary>'+esc(topic)+'（'+places.length+'）</summary><h3>探索導覽</h3><ul>'+
  item(tour)+'</ul><h3>場景</h3><ul>'+destinations.map(item).join('')+'</ul></details>';
search=insert(search,id+'-topic','<option value="'+id+'">'+esc(topic)+'</option>','<!-- hub-topics:end -->');
search=insert(search,id+'-directory',directory,'</section><!-- hub-fallback:end -->');
stage('articles.html',search);

const pages=destinations.map((place,i)=>{
  const row=stops[i];
  const number=String(i+1).padStart(2,'0');
  return [
    '    <li id="'+row.id+'">',
    '      <a class="station" href="'+esc(place.href)+'">',
    '        <div class="platform"><span>'+number+'</span><h2>'+esc(place.name)+'</h2></div>',
    '        <img width="960" height="480" src="'+place.cover+'" alt="'+esc(row.alt)+'">',
    '        <div class="task">'+esc(row.task)+'</div>',
    '        <p>'+esc(row.action+row.cue)+'</p>',
    '        <div class="subject">關聯題目 <strong>'+esc(row.subject)+'</strong> <span>／</span> '+esc(row.term)+'</div>',
    '        <span class="board">前往'+esc(place.name)+' <span aria-hidden="true">→</span></span>',
    '      </a>',
    '    </li>'
  ].join('\n');
});
const title='<h1>'+esc(tour.name)+'</h1>\n    <p>'+esc(tour.summary)+'</p>';
let page=read(guideURL);
page=insert(page,'heading',title);
page=insert(page,'stations','\n'+pages.join('\n')+'\n  ');
page=insert(page,'credit',esc(credit));
stage(guideURL,page);
if(check)assert.equal(changed.size,0,'Run node tools/sync-military-technology.mjs for '+[...changed.keys()]);
for(const [path,text]of changed)writeFileSync(new URL(path,root),text);
console.log(topic,places.map(p=>p.name).join(' → '),changed.size+' files refreshed');
