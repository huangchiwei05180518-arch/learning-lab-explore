// This document reads its own snapshot. Only an explicit link can open the island.
// There is no write, passport action, location request, remote asset or auto-navigation.
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const course=JSON.parse($('#plan').textContent);
const map=JSON.parse($('#geometry').textContent);
const {places,goals,lines,materials}=course;
const byCode=Object.fromEntries(lines.map(line=>[line.code,line]));
const stationList=l=>[l.from,...l.via];
const escape=value=>String(value).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const key=p=>p.code+'·'+p.index;
const url=(href,label)=>'<a href="'+escape(new URL(href,course.base).href)+'" target="_blank" rel="noopener">'+escape(label)+' ↗</a>';
const labels={diagram:'圖解',card:'卡片',scene:'場景',concept:'觀念',experiment:'實驗'};
const titlePlace=p=>key(p)+'　'+p.name;
let selected=lines[0],step=0,practice=false,shown=false,wide=false;
const feature=()=>places[stationList(selected)[step]];
const one=v=>Math.round(10*v)/10;
const pinCode=(line,k)=>k?String(k):(line.code==='A'?'起':'轉');
const levelBands=()=>{
  const {cols,rows,left,north,delta,step}=map.terrain;
  const z=delta.slice();
  for(let i=1;i<z.length;i++)if(i%cols)z[i]+=z[i-1];
  const bands=[-91,-61,-31,24,49,74,99,124,149,174,199].map(t=>({t,edge:[]}));
  for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){
    const n=y*cols+x,f=[z[n],z[n+1],z[n+1+cols],z[n+cols]];
    const lo=Math.min(...f),hi=Math.max(...f);
    for(const b of bands){
      const t=b.t+.5;
      if(lo>t||hi<t)continue;
      const pts=[],corners=[[0,0],[1,0],[1,1],[0,1]];
      for(let j=0;j<4;j++){
        const next=(j+1)%4;
        if((f[j]<t)===(f[next]<t))continue;
        const q=(t-f[j])/(f[next]-f[j]);
        const [dx,dy]=corners[j].map((v,r)=>v+q*(corners[next][r]-v));
        pts.push([left+(x+.5+dx)*step,north+(y+.5+dy)*step]);
      }
      for(let i=1;i<pts.length;i+=2)b.edge.push([pts[i-1],pts[i]]);
    }
  }
  return bands;
};
const contours=levelBands();
function drawMap(line,index,all,w,h,tappable){
  const ids=stationList(line),at=map.landmarks;
  const rows=map.legs.filter(leg=>all||leg.code===line.code);
  const coords=rows.flatMap(r=>r.points).concat(ids.map(id=>at[id]));
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  const margin=all?25:Math.min(56,.17*w,.165*h);
  const scale=Math.min((w-margin*2)/Math.max(9,right-left),(h-margin*2)/Math.max(10,bottom-top));
  const xy=([x,y])=>[one((x-(left+right)/2)*scale+w/2),one((y-(top+bottom)/2)*scale+h/2)];
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'];
  const push=s=>svg.push(s);
  function path(seq,color,stroke='none',width=1,extra=''){
    const pts=seq.map(xy);
    if([0,1].some((k)=>pts.every(p=>p[k]<-5)||pts.every(p=>p[k]>(k?h:w)+5)))return;
    push('<path d="M'+pts.join('L')+(color==='none'?'':'Z')+'" stroke-linejoin="round" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>');
  }
  function dot(pos,r,fill,stroke='none'){
    push('<circle cx="'+pos[0]+'" cy="'+pos[1]+'" r="'+r+'" stroke="'+stroke+'" stroke-width="1.5" fill="'+fill+'"/>');
  }
  push('<rect width="100%" height="100%" fill="#e9efe1"/>');
  const coast=map.coast;
  path([...coast,[coast.at(-1)[0],220],[330,220],[330,-235],[coast[0][0],-235]],'#b9dfe2');
  path(coast,'none','#fff3d2',Math.max(4,scale*1.2));
  path(coast,'none','#61968b');
  for(const {t,edge}of contours){
    let d='';
    for(const [a,b]of edge){
      const p=xy(a);
      if(p[0]<-scale*2||p[0]>w+scale*2||p[1]<-scale*2||p[1]>h+scale*2)continue;
      d+='M'+p+'L'+xy(b);
    }
    if(d)push('<path d="'+d+'" fill="none" stroke="'+(t>0?'#80ad8d':'#528fa0')+'" opacity=".55" stroke-width=".93"/>');
  }
  for(const shape of [map.river,map.pond])path(shape,'#a3cfd6','#67a4ad',1);
  for(const shape of map.paving)path(shape,'#fff9e5');
  for(const shape of map.paths)path(shape,'none','#fff9e8',Math.max(2,scale*1.22));
  for(const shape of map.street)path(shape,'#d9dbce');
  for(const poly of map.structures)path(poly,'#bfd0be','#94af9e',.85);
  for(const r of rows.toSorted((a,b)=>Number(a.code===line.code)-Number(b.code===line.code))){
    const focus=r.code===line.code||!tappable;
    const ride=r.geometry==='transit';
    const ink=ride?'#545991':focus?'#146558':'#7e998a';
    // Some arrivals are a curb, a concourse, or the building threshold.
    // Mark the gap to the public map pin without inventing a walk through a wall.
    for(const [u,v]of [[at[r.from],r.points[0]],[r.points.at(-1),at[r.to]]]){
      if(Math.hypot(u[0]-v[0],u[1]-v[1])<.25)continue;
      path([u,v],'none','#536670',focus?2.1:1,'stroke-dasharray="1 4" stroke-linecap="round"');
      if(focus)dot(xy(u===at[r.from]?v:u),3,'white','#536670');
    }
    path(r.points,'none','#fffdf3',focus?7:3);
    path(r.points,'none',ink,focus?3.7:2,ride?'stroke-dasharray="7 4"':'');
  }
  if(all)for(const p of Object.values(at))dot(xy(p),3.7,'#709582','#fff');
  const points=tappable?(all?lines.map(l=>({id:l.via.at(-1),text:l.code,code:l.code,t:l.title,active:l.code===line.code})):
     ids.map((id,i)=>({id,text:pinCode(line,i),idx:i,t:places[id].name,active:i===index}))):
     (all?lines.map(l=>({id:l.via.at(-1),text:l.code,t:l.title})):ids.map((id,i)=>({id,text:pinCode(line,i),t:places[id].name})));
  const buttons=[],taken=[];
  const hits=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  const outside=rect=>rect[0]<2||rect[2]>w-2||rect[1]<2||rect[3]>h-2;
  const rect=(x,y,rx,ry=rx)=>[x-rx,y-ry,x+rx,y+ry];
  const pin=points.map(q=>{
    const [x,y]=xy(at[q.id]);
    const radius=tappable?21:14;
    let pt;
    // On a small map close entrances need callouts with a leader to the true spot.
    for(let d=0;!pt&&d<=Math.max(w,h);d+=8){
      for(let k=0;k<24;k++){
        const angle=(k%2?1:-1)*Math.ceil(k/2)*Math.PI/12;
        const pos=[one(x+Math.cos(angle)*d),one(y+Math.sin(angle)*d)];
        const box=rect(...pos,radius);
        if(outside(box)||taken.some(b=>hits(b,box)))continue;
        pt=pos;taken.push(box);break;
      }
    }
    if(!pt)pt=[x,y];
    if(Math.hypot(pt[0]-x,pt[1]-y)>6){
      push('<path stroke="#476c61" stroke-width="1.4" d="M'+[x,y]+'L'+pt+'"/>');
      dot([x,y],3.5,'#1f594b','#fff');
    }
    return {...q,pt};
  });
  for(const q of pin){
    const [x,y]=q.pt;
    if(tappable)buttons.push('<button class="pin" style="left:'+x+'px;top:'+y+'px" '+(all?'data-line="'+q.code+'"':'data-step="'+q.idx+'"')+' aria-current="'+q.active+'" data-spot="'+q.text+'" aria-label="'+escape(q.text+' '+q.t)+'" title="'+escape(q.t)+'"></button>');
    else{
      dot(q.pt,12,'#14594c','white');
      push('<text x="'+x+'" y="'+y+'" dy=".34em" font-size="13" fill="white" text-anchor="middle" font-weight="700">'+q.text+'</text>');
    }
  }
  for(const q of pin.toSorted((a,b)=>Number(b.active)-Number(a.active))){
    const [x,y]=q.pt,fs=tappable?14:15;
    const name=all?(tappable?w>425?q.t:'':q.t):q.t;
    if(!name)continue;
    const rw=name.length*fs/2+6,ry=12;
    for(const [dx,dy] of [[rw+20,0],[-rw-20,0],[0,-33],[0,33],[rw-5,-32],[5-rw,32],[5-rw,-32],[rw-5,32]]){
      const l=x+dx,t=y+dy;
      const r=rect(l,t,rw,ry);
      if(outside(r)||taken.some(b=>hits(b,r)))continue;
      taken.push(r);
      push('<rect x="'+(l-rw)+'" y="'+(t-ry+1)+'" width="'+2*rw+'" height="'+(2*ry-1)+'" fill="#fffff7" fill-opacity=".94" rx="4"/><text text-anchor="middle" font-size="'+fs+'" fill="'+(q.active?'#993213':'#204e44')+'" x="'+l+'" y="'+t+'" dy=".34em" font-weight="700">'+escape(name)+'</text>');
      break;
    }
  }
  push('</svg>');
  return svg.join('')+buttons.join('');
}

const stateTitle=()=>selected.code+' 線　'+selected.title;
const hasBack=()=>step>0;
const count=()=>selected.via.length;

const rowLabels={bus:'公車',rail:'地面火車',metro:'地下捷運'};
const tag=(line,num)=>line.code+(num?' · '+num:' · '+(line.code==='A'?'起點':'轉入'));
function showMap(){
  if(practice)return;
  const el=$('#map'),w=el.clientWidth,h=el.clientHeight;
  if(w<80||h<80)return;
  el.innerHTML=drawMap(selected,step,wide,w,h,true);
  $('#map-title').textContent=wide?'全島 · 點字母換線':'停點 · 點站號讀卡';
  $('#scope').textContent=wide?'看本線':'看全島';
  $('#scope').setAttribute('aria-pressed',String(wide));
}
function materialsFor(p){
  const docs=p.materials.map(k=>{
    const v=materials[k];
    const pair=p.observations.find(t=>t.card===k);
    const alias=pair&&pair.localLabel!==v.name?'（現場「'+pair.localLabel+'」）':'';
    return url(v.href,labels[v.type]+' · '+v.name+alias);
  });
  const goalsHere=p.goals.map(id=>url(goals[id].href,goals[id].name));
  $('#materials summary').textContent='教材、護照與待補項目';
  const group=(title,list)=>list.length?'<h3>'+title+'</h3><div class="links">'+list.join('')+'</div>':'';
  $('#materials div').innerHTML='<p>'+escape(p.nextWork)+'</p>'+group('共用素材，供延伸對照',docs)+group('島上既有目標，需完成原任務',goalsHere)+
    '<p class="tag">地點 '+escape(p.id)+'　·　'+escape(p.floor)+'</p>';
}
const lineBtn=(line,prefix='')=>'<button data-line="'+line.code+'">'+escape(prefix+line.code+' 線 · '+line.title)+' →</button>';
function practiceCard(p){
  const requested=step===0&&selected.code!=='A'?'在哪一站可以轉到這條線？':p.prompt;
  const result=step===0&&selected.code!=='A'?'從 '+titlePlace(p)+' 轉入，先找「'+p.cue+'」。':p.evidence;
  return '<div class="kicker">'+tag(selected,step)+'　先想一想，再揭曉</div><p class="question">'+escape(requested)+'</p>'+
   (shown?'<div class="answer"><b>'+escape(p.name)+' · '+escape(p.cue)+'</b><p>'+escape(result)+'</p></div>':'<button id="answer">核對線索</button>');
}
function paint(focus=false){
  document.body.classList.toggle('practice',practice);
  const p=feature(), ids=stationList(selected),last=step===count(),leg=map.legs.find(r=>r.code===selected.code&&r.to===p.id);
  const handoff=!step&&selected.code!=='A';
  const next=last?null:places[ids[step+1]];
  const desc=selected.code==='A'?'主線 · 約 '+ids.reduce((a,b)=>a+(places[b].minutes||0),0)+' 分鐘＋步行':'自選支線提案 · '+count()+' 站';
  $('#meta').textContent=selected.code+' 線　 /　'+(practice?'離線回想':desc);
  $('#title').textContent=selected.title;
  $('#aim').textContent=selected.question;
  $('#recall').textContent=practice?'看路線':'試回想';
  $('#recall').setAttribute('aria-pressed',String(practice));
  $('#version').textContent='島上基準 '+course.source.slice(0,9);
  $('#route-select').value=selected.code;
  for(const btn of document.querySelectorAll('#routes button'))btn.setAttribute('aria-current',String(selected.code===btn.dataset.line));
  $('#sequence').innerHTML=ids.map((id,i)=>'<button data-step="'+i+'" aria-current="'+(i===step)+'"><span class="idx">'+pinCode(selected,i)+'</span>'+escape(places[id].name)+'</button>').join('');
  const info=leg?(leg.geometry==='transit'?rowLabels[leg.mode]+' · 另核轉乘':leg.geometry==='mallFloor'?'商場內 · 核對樓層':'前段取樣約 '+leg.metres+' m'):(handoff?'共用轉接點':'起點');
  const act=handoff?'在這裡先找「'+p.cue+'」。接著前往'+next.name+'，從「'+next.cue+'」開始。':p.action;
  const title=handoff?'從 '+key(p)+' 分岔':p.goal;
  const cue=handoff?'轉入點':p.mode;
  if(practice)$('#entry').innerHTML=practiceCard(p);
  else $('#entry').innerHTML='<div class="card-head"><span>'+tag(selected,step)+'　'+escape(cue)+'</span><span>'+escape(info)+'</span></div>'+
    '<h2>'+escape(p.name)+'</h2><p class="placecue">找一找　'+escape(p.cue)+'</p>'+
    '<div class="todo"><h3>'+escape(title)+'</h3><p>'+escape(act)+'</p></div>'+
    '<details id="prompt"><summary>出口回想</summary><p class="question">'+escape(handoff?selected.review:p.prompt)+'</p>'+
    (handoff?'':'<details><summary>核對線索</summary><p>'+escape(p.evidence)+'</p></details>')+'</details>';
  const branches=p.transfer.filter(l=>l!==selected.code).map(k=>lineBtn(byCode[k],'轉 '));
  if(handoff)branches.push('<button data-home="'+p.id+'">回到 '+key(p)+' 的原站卡 ↗</button>');
  $('#more').innerHTML=url(p.href,'到島上 · '+p.name)+
     (last?'<p class="local">走完這段，試著回想</p><p>'+escape(selected.review)+'</p>':'')+branches.join('');
  $('#prev').disabled=!hasBack();
  $('#next').textContent=last?practice?'回到路線':'從頭回想':practice?'下一題':'下一站 · '+next.name+' →';
  $('#why p').textContent=selected.why;
  $('#why').open=$('#materials').open=false;
  materialsFor(p);
  $('#speak').textContent=stateTitle()+'，'+(practice?'回想第 '+(step+1)+' 題':p.name);
  if(focus){
    $('#station').focus({preventScroll:true});
    if($('#station').getBoundingClientRect().top<0||$('#station').getBoundingClientRect().top>innerHeight*.56||$('#next').getBoundingClientRect().bottom>innerHeight)
      $('#station').scrollIntoView({block:'start'});
  }
  showMap();
}
function go(k,n=0,question=false,focus=true){
  selected=byCode[k];step=n;shown=false;practice=question;wide=false;paint(focus);
}
function page(delta,focus=true){
  if(!step&&delta===-1)return;
  if(delta===1&&step===count()){
    if(practice)go(selected.code,step,false,focus);
    else go(selected.code,0,true,focus);
  }else go(selected.code,step+delta,practice,focus);
}
const compact=s=>s.normalize('NFKC').toLowerCase().replace(/[\s|·・_-]/g,'');
const terms=Object.values(places).map(p=>{
  const label=[p.name,p.id,key(p),p.cue,...(p.id==='power-hall'?['綠坡展廊']:[]),...p.aliases,p.alternateName,...p.observations.map(o=>o.localLabel)].filter(Boolean);
  const related=[...p.goals.flatMap(k=>[goals[k].name,...goals[k].aliases]),...p.materials.map(k=>materials[k].name),p.action];
  return {p,label,related};
});
function search(){
  const query=compact($('#query').value);
  const hit=[];
  for(const {p,label,related}of terms){
    const all=label.concat(related),exact=all.find(t=>compact(t)===query);
    const term=exact||all.find(t=>compact(t).includes(query));
    if(term)hit.push({p,term,rank:exact?label.includes(exact)?0:1:label.includes(term)?2:3});
  }
  hit.sort((a,b)=>a.rank-b.rank);
  $('#hits').textContent=hit.length?hit.length+' 個地點 · 選擇後回到這張路線圖':'沒有找到。可換個線索，如「亮點」或「書架」。';
  $('#results').innerHTML=hit.map(({p,term})=>'<button data-home="'+p.id+'"><b>'+escape(titlePlace(p))+'</b><span>'+escape(!query||term===p.name?p.cue:term)+'</span></button>').join('');
}
$('#routes').innerHTML=lines.map(l=>'<button data-line="'+l.code+'"><b>'+l.code+'</b>'+escape(l.title)+'</button>').join('');
$('#route-select').innerHTML=lines.map(l=>'<option value="'+l.code+'">'+l.code+'　'+escape(l.title)+'</option>').join('');
$('#route-select').onchange=e=>go(e.target.value,0,false,false);
$('#recall').onclick=()=>go(selected.code,step,!practice);
$('#scope').onclick=()=>{wide=!wide;showMap()};
$('#find').onclick=()=>{$('#finder').showModal();$('#query').value='';search();$('#query').focus()};
$('#about').onclick=()=>$('#help').showModal();
$('#query').oninput=search;
$('#query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results button')?.click()};
$('#prev').onclick=()=>page(-1);
$('#next').onclick=()=>page(1);
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if(d.line)go(d.line,0,false,!btn.closest('nav'));
  else if(d.step!=null)go(selected.code,Number(d.step));
  else if(d.home){
    const p=places[d.home];
    if($('#finder').open)$('#finder').close();
    go(p.code,p.index);
  }else if(btn.id==='answer'){
    shown=true;paint(true);
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('dialog[open]')&&!e.isComposing){
    e.preventDefault();$('dialog[open]').close();return;
  }
  if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]')||e.target.matches('input,select,textarea'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();page(e.key==='ArrowRight'?1:-1)}
  if(e.key==='Escape'&&practice)go(selected.code,step);
});
new ResizeObserver(showMap).observe($('#map'));
const fragment=location.hash.slice(1);
const start=Object.hasOwn(places,fragment)?places[fragment]:null;
go(start?.code||'A',start?.index||0,false,false);
// Print the same portable course to A4. Paper uses explicit page breaks;
// the map and all field tasks still read from the one exported data set.
function paper(){
  if($('#paper'))return;
  const wrap=document.createElement('div');wrap.id='paper';
  const pages=[];
  function add(kind,content,cls=''){
    pages.push('<article class="folio '+cls+'"><header><span>知識島嶼　/　記憶路線 02</span><span>'+escape(kind)+'</span></header>'+
      '<div class="paper-body">'+content+'</div><footer><span>學習順序校閱稿　·　島上基準 '+course.source.slice(0,9)+'</span><span>路線手冊　 /　'+String(pages.length+1).padStart(2,'0')+'</span></footer></article>');
  }
  const totals=Object.values(materials);
  const countKind=t=>totals.filter(m=>m.type===t).length;
  const strip=lines.map(l=>'<div class="branch"><b>'+l.code+'</b><strong>'+escape(l.title)+'</strong><span>'+escape(places[l.from].name)+' 出發</span></div>').join('');
  add('全島索引　 /　49 處固定入口','<h1>先記住三個動作，再自由逛</h1>'+
      '<p class="big">從中央廣場出發，看亮點累積、沿銅帶找邊、點亮一盞燈。<br>三站的操作約八分鐘，步行另計。下次從熟悉的門口轉入支線。</p>'+
      '<div class="fig">'+drawMap(lines[0],0,true,828,531,false)+'</div>'+
      '<div class="credit">北方朝上　·　字母在各線終點，出發點見下表　·　虛線表示轉乘</div>'+
      '<div class="directory">'+strip+'</div>'+
      '<p class="closing">A 線沿用島上新手三站。B–J 為銜接提案。點手冊中畫底線的地點名可開啟島上入口。先不看右欄，試著指回剛才的設備，再讀提示。</p>','cover');
  for(const line of lines){
    const ids=stationList(line),start=places[line.from],rows=line.code==='A'?ids:line.via;
    const dense=rows.length>=5;
    const legs=map.legs.filter(r=>r.code===line.code);
    const transfers=legs.filter(r=>r.geometry==='transit');
    const flags=transfers.length?'虛線為轉乘，點線連到站口，另驗上下車。':line.code==='C'?'商場圖示為水平投影，影城在二樓。':line.code==='G'?'等高線顯示模型地勢，並非真實海拔。':'實線為導覽與平面取樣，仍須現場核對。';
    const top='<h1><b>'+line.code+'</b>'+escape(line.title)+'</h1><p class="big">'+escape(line.question)+'</p>';
    const figure='<div class="brief"><div class="fig">'+drawMap(line,0,false,455,rows.length>=7?224:dense?254:315,false)+'</div>'+
      '<div><h3>從 '+url(start.href,start.name)+' 出發</h3><p>'+escape(line.why)+'</p><p class="credit">'+flags+'</p></div></div>';
    const lesson=rows.map(id=>{
      const p=places[id];
      return '<div class="tr"><div><b>'+key(p)+'</b> '+url(p.href,p.name)+'<span>'+escape(p.cue)+'</span></div><div><strong>'+
        escape(p.goal)+'</strong><p>'+escape(p.action)+'</p></div><div><strong>'+escape(p.prompt)+'</strong><p>'+escape(p.evidence)+'</p></div></div>';
    }).join('');
    const branches=ids.flatMap(id=>places[id].transfer.filter(k=>k!==line.code).map(k=>places[id].name+'轉 '+k+' 線'));
    add(line.code==='A'?'初訪主線　 /　從廣場起走':'自選支線提案　 /　從 '+key(start)+' 轉入',
      top+figure+'<div class="tr head"><div>地點與記號</div><div>現場做一件事</div><div>回想與核對</div></div>'+lesson+
      '<div class="closing"><strong>走到最後，試著回想</strong>　'+escape(line.review)+'</div>'+
      (branches.length?'<p class="credit">中途選線　'+escape(branches.join('　／　'))+'</p>':''),
      rows.length>=7?'dense seven':dense?'dense':'');
  }
  const cnt=Object.keys(goals).length;
  const group=(title,txt)=>'<div class="topic"><h2>'+title+'</h2><p>'+txt+'</p></div>';
  add('如何轉移　 /　保留島上的連結','<h1>換個場景，仍能找到同一站</h1>'+
    '<p class="big">學習順序跟著地點 ID 走。座標、樓層、門和道路，從目前的總平面圖讀取。</p>'+
    group('先分清三件事','走到一處，只代表到訪。動手操作、有可比較的讀值或能辨認觀察對象，才有可核對的結果。回想時先收起提示，請對方說出記住的位置和動作。離線練習不寫護照。')+
    group('一個入口只算一次','A 線起點加三站，其餘九條支線從已走過的入口分岔。20 個自然入口中有 14 處棲地與總覽，6 處為山地植群。箭竹草坡在山上，城市的綠坡展廊是電力教學站的支線。')+
    group('地點、館內路線、內容分開','物理樓沿用同一張發射桌。完成初訪的等量比較後，可留在館內參加「記憶迷宮」。一樓準備、發射，二樓對照並記錄，回一樓出口作答。完整路線和廣場的三站回想各有紀錄。')+
    group('不複製文章與學習紀錄','對照表含 '+countKind('diagram')+' 篇圖解、'+countKind('scene')+' 個場景、'+countKind('experiment')+' 個實驗、'+countKind('card')+' 張卡片、'+countKind('concept')+' 個觀念與 '+cnt+' 個既有目標。皮影可從兩館進入，共用同一實驗。森林的目錄 ID 與閱讀網址不同，名稱和網址都由索引帶入。')+
    group('要搬到別的引擎時','先帶走 course.json 內的站序、動作、回想與共用 ID。另接場景座標，再從入口實走。拿掉 ground.json 仍可從 stations.csv 閱讀所有站卡。crosswalk.csv 可反查正式來源。')+
    group('驗收界線','44 段步行通過平面雙向取樣，含商場兩段。4 段搭車另列。這些資料不代表每段已親走或通過實機複驗。現場講稿與錄音須核定後另接。')+
    '<p class="closing">'+url('island-plan.html','開啟島嶼總平面圖')+'　　'+url('knowledge-city.html','回到中央廣場')+'</p>','end');
  wrap.innerHTML=pages.join('');
  document.body.append(wrap);
}
if(matchMedia('print').matches)paper();
window.addEventListener('beforeprint',paper);

})();
