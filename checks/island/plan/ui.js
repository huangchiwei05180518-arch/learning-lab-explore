const git='https://github.com/huangchiwei05180518-arch/learning-lab-explore/blob/main/';
const handbook=git+'checks/island/plan/README.md';
const publicRoot='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const toGame=url=>location.protocol==='file:'||location.protocol==='about:'?publicRoot+url:url;
document.querySelector('.mast .island').href=toGame('knowledge-city.html');
const escapeHTML=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const svg=icon=>'<svg class="icon" aria-hidden="true"><use href="#'+icon+'"/></svg>';
const point=([x,z])=>'('+one(x)+', '+one(z)+')';
const vector=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const other=(edge,id)=>edge.from===id?edge.to:edge.from;
const adjacent=id=>data.links.filter(t=>[t.from,t.to].includes(id)).sort((a,b)=>a.length-b.length);
const names=ids=>ids.map(id=>places.get(id).name).join(' → ');
const sizeOf=poly=>{
  const [a,b,c,d]=frame(poly);
  return one(b-a)+' × '+one(d-c)+' m';
};
const iconFor=p=>{
  const color=p.color||(p.eco?'#306748':tint);
  return '<span class="mark" style="--accent:'+escapeHTML(color)+';--tint:'+escapeHTML(color)+'16">'+
    (p.path?'<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+escapeHTML(p.path)+'"/></svg>':svg(p.eco?'tree':'pin'))+'</span>';
};
const summaryFor=p=>iconFor(p)+'<span class="place-copy"><b>'+escapeHTML(p.name)+'</b><small>'+escapeHTML(p.floor)+' · '+escapeHTML(p.group)+'</small></span>';
const option=(key,label)=>'<option value="'+escapeHTML(key)+'">'+escapeHTML(label)+'</option>';
const toggle=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const row=(k,v)=>'<div><dt>'+k+'</dt><dd>'+escapeHTML(v)+'</dd></div>';
const fact=(k,v)=>v!=null?row(k,v):'';
const note=txt=>'<p class="warn">'+txt+'</p>';
const control=(label,attrs,secondary=true)=>'<button class="pill'+(secondary?' secondary':'')+'" '+attrs+'>'+label+'</button>';
const presetsForLevel=()=>state.layer==='upper'?
  {all:['上層全覽',[]],hall:['商場與消防局',['cinema','fire-station']],rim:['體育館跑道',['sports']]}:
  state.layer==='basement'?{all:['B1 全覽',[]],m1:['市中心站',['metro-centre']],m2:['校園站',['metro-campus']]}:presets;
function layerPoints(id){
  if(state.layer==='basement'){
    const p=data.transit.subway.find(q=>q.id===id);
    return [onMap(id),p.boarding,p.train,p.stair,p.end,...p.fixtures.flat()];
  }
  if(state.layer==='upper'){
    if(id==='sports')return data.details.loop[0];
    return [...data.parts.filter(q=>q.layer==='upper'&&q.id===id).flatMap(q=>q.poly),...floorStops(id).flatMap(t=>t.line)];
  }
  return [onMap(id),...groupParts(id).flatMap(q=>q.poly),...data.zones.filter(q=>q.id===id).flatMap(q=>q.poly)];
}
function limits(){
  const {w,h}=viewport,[l,r,n,b]=data.extent;
  return [Math.min(.8,w/(r-l+8),h/(b-n+8)),96];
}
function confine(){
  const [l,r,n,b]=data.extent;
  viewport.x=limit(viewport.x,l,r);
  viewport.z=limit(viewport.z,n,b);
}
function fit(bounds,padding=0){
  const box=pad(bounds,padding);
  const {w,h}=viewport,[l,r,n,b]=box;
  const top=h<300?12:state.layer==='air'&&innerWidth<1100?104:60;
  const bottom=h<300?15:mobile()?78:54;
  // Leave some space beside routes and multi-storey details for labels.
  const rail=state.layer==='upper'||(mobile()&&h<480&&state.layer!=='basement')||!!state.route;
  const right=rail?(mobile()?54:64):0;
  const spare=(w<500?22:42)+right;
  viewport.s=limit(Math.min((w-spare)/Math.max(1,r-l),Math.max(90,h-top-bottom)/Math.max(1,b-n)),...limits());
  [viewport.x,viewport.z]=mid(box);
  viewport.x+=right*.5/viewport.s;
  // A long gallery can put all the equipment in one half of the plan.
  // Centre its horizontal span for button zoom without losing the outline.
  if(padding&&state.layer==='upper'&&state.active){
    const fixtures=data.parts.filter(p=>p.layer==='upper'&&p.id===state.active&&p.type!=='deck');
    if(fixtures.length>1){
      const [x]=mid(frame(fixtures.map(p=>mid(frame(p.poly)))));
      viewport.x+=limit(x-viewport.x,-padding,padding);
    }
  }
  viewport.z+=(bottom-top)*.5/viewport.s;
  // Allow for either row of tools, even if the map is tall enough not
  // to need a side rail. Keep the scale and every visible pin.
  if(mobile()&&state.layer==='ground'&&state.area!=='all'&&!state.active&&!state.route){
    // Padding is extra map space. Only the selected area's actual
    // outline has to fit between the reserved top and bottom rows.
    const slack=Math.max(0,(h-top-bottom-(b-n-2*padding)*viewport.s)/2);
    const pins=data.entries.map(p=>pixel(p.point)),tools=controls();
    const inView=(x,y)=>x>=0&&x<=w&&y>=0&&y<=h;
    const clear=([dx,dz])=>pins.every(([x,y])=>inView(x+dx,y+dz)
      ?!tools.some(rect=>contains(rect,x+dx,y+dz)):!inView(x,y));
    // Only offsets that take a pin past a control edge can clear it.
    // Try the least motion first, without consuming the legend margin.
    const offsets=[[0,0]];
    if(!clear(offsets[0])){
      for(const dx of right?[0,right/2]:[0]){
        for(const [x,y] of pins)for(const [left,t,r,b] of tools){
          if(x+dx<left||x+dx>r)continue;
          for(const dz of [t-2-y,b+2-y])if(Math.abs(dz)<=slack)offsets.push([dx,dz]);
        }
      }
    }
    const offset=offsets.sort(([x,y],[u,v])=>x*x+y*y-u*u-v*v).find(clear);
    if(offset){viewport.x-=offset[0]/viewport.s;viewport.z-=offset[1]/viewport.s;}
  }
  confine();redraw();
}
function fitCurrent(){
  const area=presetsForLevel()[state.area];
  if(state.route)return fit(frame(state.route.flatMap(r=>r.line)),4);
  if(state.layer==='ground'&&state.overlay==='z01'&&state.area==='all'){
    if(!state.active)return fit([-68,19,-46,98],4);
    if(state.active==='plaza')return fit([-18.5,18.5,-23,11.5],2);
    if(state.active==='hospital'||state.active==='fire-station')return fit([-42,-15,6,44],3);
  }
  if(state.active){
    const id=state.active,margin=state.layer==='basement'?1.8:state.layer==='upper'?2.2:places.get(id).eco?14:6;
    return fit(frame(layerPoints(id)),margin);
  }
  if(area?.[1].length)return fit(frame(area[1].flatMap(layerPoints)),state.layer==='basement'?1.5:4.5);
  fit(boundary[state.layer]);
}
function resize(){
  const {clientWidth:w,clientHeight:h}=canvas;
  if(!w||!h)return;
  const dpr=limit(devicePixelRatio||1,1,2);
  if(w===viewport.w&&h===viewport.h&&dpr===viewport.dpr)return;
  const first=!viewport.w;
  Object.assign(viewport,{w,h,dpr});
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  if(first||!state.manual)fitCurrent();
  else redraw();
}
// Keep the buttons and keyboard reversible across input methods.
const zoomStep=4/3;
function zoom(f,px=viewport.w/2,py=viewport.h/2){
  const [x,z]=world(px,py);
  viewport.s=limit(f*viewport.s,...limits());
  const [nx,nz]=world(px,py);
  viewport.x+=x-nx;viewport.z+=z-nz;
  state.manual=true;confine();redraw();
}
function pan(dx,dy){
  viewport.x-=dx/viewport.s;viewport.z-=dy/viewport.s;
  state.manual=true;confine();redraw();
}
let newRecord=false;
function drawer(open,focus=true){
  open=!!open&&mobile();
  document.querySelector('.index').classList.toggle('open',open);
  $('reveal').setAttribute('aria-expanded',String(open));
  $('shade').hidden=!open;
  // Hidden elements can retain the previous place's scroll offset. Reset
  // only for a new record, after the mobile panel has a layout box.
  if(open&&state.active&&newRecord){$('info').scrollTop=0;newRecord=false;}
  document.querySelector('.chart').inert=open;
  document.querySelector('.mast').inert=open;
  if(mobile()&&focus)(open?state.active?$('fold'):$('q'):$('reveal')).focus({preventScroll:true});
}
const publicDoors=id=>data.doors.filter(d=>d.id===id&&d.access);
function search(){
  const norm=x=>x.toLowerCase().replace(/\s+/g,'');
  const q=norm($('q').value),category=$('family').value;
  const list=data.entries.filter(p=>(!category||category===p.group)&&
    [p.name,p.id,...p.aliases,...publicDoors(p.id).flatMap(d=>[d.label,d.access.id,...d.access.aliases])]
      .some(s=>norm(s).includes(q)));
  $('count').textContent=list.length+' 個地點';
  $('results').innerHTML=list.map(p=>'<button class="pick" data-id="'+escapeHTML(p.id)+'">'+
    summaryFor({...p,name:[p.name,...publicDoors(p.id).map(d=>d.label)].join(' · ')})+svg('dr')+'</button>').join('')||
    '<p class="empty">這個分類沒有符合的地點。</p>'+control('清除搜尋與分類','data-reset-search');
  $('results').scrollTop=0;
}
// Shortest network distance among the sampled links. The game has its own
// guides; this only highlights verifiable on-foot segments in the plan.
function fromPlaza(end){
  const q=new Set(places.keys()),dist=new Map([['plaza',0]]),previous=new Map();
  while(q.size){
    let best=Infinity,id;
    for(const x of q)if(dist.get(x)<best){id=x;best=dist.get(x);}
    if(!id||id===end)break;
    q.delete(id);
    for(const t of adjacent(id)){
      const v=other(t,id),d=best+t.length;
      if(q.has(v)&&d<(dist.get(v)??Infinity)){dist.set(v,d);previous.set(v,t);}
    }
  }
  const result=[];
  for(let id=end;id!=='plaza';){
    const e=previous.get(id);
    if(!e)return [];
    result.unshift(e);id=other(e,id);
  }
  return result;
}
function via(legs,id){
  const list=[id];
  for(const t of legs)list.push(other(t,list.at(-1)));
  return names(list);
}
function listRoutes(p){
  const id=p.id;
  let text='<section><h3>相鄰步行連線</h3><p>選一條看路徑。長度依平面折線計。</p>';
  for(const link of adjacent(id)){
    const to=other(link,id);
    text+='<button class="line" data-route="'+escapeHTML(to)+'">'+svg('route')+escapeHTML(places.get(to).name)+
      '<small>'+(link.kind==='guide'?'導覽':'抽驗')+' · '+one(link.length,1)+' m</small>'+svg('dr')+'</button>';
  }
  if(id!=='plaza')text+=control('看中央廣場步行連線','data-route="start"');
  return text+'</section>';
}
const floorFor=p=>p.owner==='metro'?['basement',p.id,'看 B1 樓梯與轉乘']:
  p.owner==='mall'?['upper','cinema','看二樓影城動線']:p.id==='sports'?['upper',p.id,'看上層跑道']:
  p.id==='fire-station'?['upper',p.id,'看二樓展廊']:null;
function floorInfo(p){
  if(state.layer==='basement'){
    const q=data.transit.subway.find(s=>s.id===p.id);
    return '<section><h3>'+q.code+' · 地面到月台</h3><dl>'+
      row('地面落點',point(p.point))+row('梯頂',point(q.stair))+row('梯底',point(q.end))+
      row('候車點',point(q.boarding))+row('月台高度',one(data.clearance.subwayY)+' m')+
      row('列車中心',point(q.train))+'</dl><p>由橘色樓梯下行，經綠色月台到紫色軌道旁候車。地面與月台按高度分開判定。</p></section>';
  }
  if(state.layer==='upper'){
    const legs=data.galleries.find(g=>g.id===p.id)?.legs.filter(k=>k.line.some(v=>v[2]>0));
    const k=p.id==='cinema'?'mall':p.id==='sports'?'gym':'fire';
    return '<section><h3>上層 · +'+one(data.clearance[k])+' m</h3>'+
      (legs?'<p>以館內導覽順序列出跨層和樓上路段。</p><ol>'+legs.map(t=>'<li>'+escapeHTML(t.label)+'</li>').join('')+'</ol>':
        '<p>橘色為跑道樓梯。淺藍為上層可站立取樣，地面球場另看地面層。</p>')+'</section>';
  }
  return '';
}

function groundInfo(p){
  const parts=groupParts(p.id),doors=data.doors.filter(d=>d.id===p.id||p.id==='cinema'&&d.id==='shopping-centre');
  const entry=parts.flatMap(q=>q.poly),zone=data.zones.find(q=>q.id===p.id);
  const [x,z]=p.point;
  const height=readField('roof',x,z),lift=readField('air',x,z);
  const clear=state.layer==='air'?'<p>'+airText(lift)+'</p>':'';
  const envelope=state.layer==='roof'?'<p>'+roofText(height)+'</p>':'';
  const footnote=p.eco?'生態落點沿地形分布，棲地邊界待核。':p.id==='plaza'?'廣場標記是步行起點，進島後可切換全景。':
    p.floor.includes('獨立室內')?'量測止於街面門樓，室內使用自己的座標。島上連結直接進館。':
    p.owner==='mall'?'共用商場外殼與走廊。影城由一樓上樓，服飾店有自己的街口。':
    p.owner==='port'?'圖面標出岸邊上蓋投影，水域無新增地面占地。':
    p.owner==='metro'?(state.layer==='basement'?'地面投影與月台可重疊，進出須經梯口。':'地面入口通往 B1。請在 B1 圖層查候車點。'):
    p.owner==='shuttle'?'標記為路側候車落點，公車位置隨時間變動。':'';
  let text='<section><h3>地面配置</h3><dl>'+row('落點 X, Z',point(p.point))+row('站立朝向',one(p.azimuth,1)+'°')+
    fact('場館朝向',p.heading!=null?one(p.heading,1)+'°':null)+fact('局部比例',p.scale!=null?'× '+one(p.scale,4):null)+
    row('地形高度',one(p.terrain)+' m')+fact('外框寬 × 深',entry.length?sizeOf(entry):null)+
    fact('範圍',zone?.kind)+fact('別名',p.aliases.join('、')||null)+'</dl>'+
    (footnote?note(footnote):'')+clear+envelope;
  if(doors.length)text+='<details><summary>入口位置與開口寬 · '+doors.length+'</summary><dl>'+
      doors.map(d=>row(escapeHTML(d.label||'門口'),point(d.point)+' · '+one(vector(...d.edge))+' m')).join('')+'</dl></details>';
  if(entry.length)text+='<details><summary>占地分件 · '+parts.length+'</summary>'+
    parts.map(q=>'<p>'+(escapeHTML(q.label)||'投影')+' · '+sizeOf(q.poly)+'</p><small class="micro">'+
      (q.poly.length>8?'曲線分段 '+q.poly.length+' 點，外框 '+point(frame(q.poly).filter((_,k)=>k%2===0))+' 至 '+point(frame(q.poly).filter((_,k)=>k%2===1)):q.poly.map(point).join(' '))+'</small>').join('')+'</details>';
  text+='</section><section><h3>載入與歸屬</h3><dl>'+row('地點 ID',p.id)+
    row('近景單位',p.owner||'共用場景')+row('落點首選',p.at||'無獨立近景')+
    fact('接近基準',p.range!=null?one(p.range)+' m':null)+
    fact('入口範圍',p.approach?sizeOf(p.approach):null)+fact('沿街範圍',p.frontage?sizeOf(p.frontage):null)+
    '</dl><p>落點首選採初始面向。近景圖固定朝北，實際會依進入方向、載具和前一區調整。</p>'+
    '<a href="'+git+'city/'+escapeHTML(p.source)+'" target="_blank" rel="noopener">查位置來源 '+escapeHTML(p.source)+'</a></section>';
  return text;
}
function showDetails(){
  const p=places.get(state.active);
  $('catalog').hidden=!!p;$('info').hidden=!p;
  $('total').textContent=p?layerNames[state.layer]:String(places.size);
  $('side-title').textContent=p?'地點配置':'地點索引';
  $('clear-location').hidden=!p;
  $('reveal').innerHTML=(p?summaryFor(p):svg('search')+'<strong>搜尋 '+places.size+' 個地點</strong>')+svg('dr');
  if(!p){$('info').replaceChildren();return;}
  const level=floorFor(p);
  let html='<button class="back" data-back>‹ 回地點索引</button>'+
    '<div class="name">'+summaryFor(p)+'</div>'+
    '<a class="pill" href="'+toGame(escapeHTML(p.href))+'">到島上看'+escapeHTML(p.name)+svg('ext')+'</a>';
  for(const {label,access} of publicDoors(p.id)){
    html+='<a class="pill" href="'+toGame(escapeHTML(access.href))+'">到'+escapeHTML(label)+svg('ext')+'</a>'+
      '<p>門外步行起點 '+point(access.landing)+'</p>';
  }
  if(state.layer!=='ground')html+=control('回到地面落點','data-location="ground/'+p.id+'"');
  if(level&&state.layer!==level[0])html+=control(level[2],'data-location="'+level[0]+'/'+level[1]+'"');
  if(state.route?.length){
    const distance=state.route.reduce((sum,k)=>sum+k.length,0);
    const start=state.routeRoot;
    html+='<section><h3>連線約 '+one(distance,1)+' m</h3><p>'+escapeHTML(via(state.route,start))+'</p>'+
      '<p>橘色實線是既有導覽，虛線是步行抽驗。未計入移動車輛。</p>'+control('收起連線','data-hide-route')+'</section>';
  }
  if(state.overlay==='z01'&&state.layer==='ground'){
    if(p.id==='plaza')html+=note('在日晷西側向左，過物理實驗樓外的花臺後右轉。循綠邊經西口，左轉沿藍邊到北側水塔。也可循綠邊到分流處，沿橘邊從博物館東側回廣場。');
    if(['hospital','fire-station'].includes(p.id))html+=note('急診走紅棚西側的斑馬紋。藍線是後軸走向，淺藍範圍含後視鏡。救護車和接駁分時通行。');
  }
  html+=floorInfo(p)+groundInfo(p)+listRoutes(p);
  $('info').innerHTML=html;$('info').scrollTop=0;
  newRecord=!$('info').offsetWidth;
}
const legend={
  z01:[['預留地','#92521a','dash'],['北側兩口','#117469','stroke'],['水塔步道','#136a90','stroke'],['急診藍線','#175a9b','stroke'],['管線預留','#765086','dash'],['記憶點','#a74927','dot']],
  base:[['建築','#fcfaf2'],['入口','#ca6929','stroke'],['步行導覽','#167665','dash'],['公車','#bf622a','stroke'],['鐵路','#455b61','stroke']],
  walk:[['可站立','#57a789'],['入口','#ca6929','stroke'],['未通過或未測','#f1f2eb']],
  network:[['導覽','#167665','dash'],['抽驗步行','#4766a8','dash'],['公車','#bf622a','stroke'],['鐵路','#455b61','stroke']],
  gap:[['留白待核','#d99725'],['已建範圍','#fcfaf2'],['落點',tint,'dot']],
  near:[['近景分區','#559c97'],['預載範圍','#bc5f20','dash'],['入口','#ca6929','stroke']],
  basement:[['候車區','#9fd9c5'],['樓梯','#cc7626'],['軌道','#616285','stroke'],['設備','#939da1']],
  upper:[['展廊','#fbcdab'],['影城','#afded0'],['跑道','#abd3e0'],['梯道／電梯','#efa762']],
  roof:[['< 4 m','#d9dc99'],['4–8 m','#efb268'],['8–12 m','#dd7748'],['≥ 12 m','#9d4655']],
  air:[['可通過','#88c7bd'],['高度不足','#ba4f2e'],['未確認','#94a5b5']]
};
const explanations={
  z01:'Z01 地面與供水。公園西口的綠邊分出一條藍邊小路，沿醫院後方到 W 北側水塔。南側深藍線為救護車後軸測線，淡藍虛線為回程。放大可見車身和後視鏡掃過的範圍。接駁與救護車分時。四個記憶點依序是中央廣場、物理實驗樓、博物館、電力教學站。R1 西街、R2 東街留白、P 公園、D 行政、Q 靜思、K 轉乘、W 供水、U 變電、G 回收、S 污水。虛框和管線先預留。選廣場或教學醫院看局部。',
  base:'實色輪廓對應既有建築分件，虛框是活動或上蓋範圍。橘色短線只標有明確寬度的門口。未提供邊界的區域只標落點，斜線區域待核。',
  walk:'每 0.5 m 測格心能否從地面原地站穩。門後的獨立室內、車輛與轉層中的動態判斷另驗。連線是否可走請看步行連線層。',
  network:'綠虛線跟隨既有轉乘與館間導覽。藍虛線採樣靜態地面，雙向小步檢查。這些線供施工前後核對，島上導航仍走原本的路線。',
  near:'每格採用朝北、初次到達的近景選擇。相同顏色可能重用，點圖可查 ID。選取場館時綠色為所選單位，深虛框是接近區，橘色虛框是室內預載帶。',
  gap:'橘色只表示既有城區格心周圍 '+data.gap+' m 方形緩衝帶避開已知占地、路網及取樣遮擋。仍須複核景觀、車輛與未登記設施，不能據此決定建地。',
  basement:'由空心圓地面入口下橘色樓梯，抵達高度 '+one(data.clearance.subwayY)+' m 的月台。設備與軌道不可穿越。背景淡化的是上方地面。',
  upper:'本層顯示有獨立通行規則的影城、消防局展廊和體育館跑道。選地點後可以查標高和樓上導覽。其餘裝飾樓層待核。',
  roof:'色帶是飛行避障用的上蓋高度，每格取到 0.1 m 上界。空白表示沒有可讀的上蓋值，實際屋面造型和著陸條件仍待核。',
  air:'選抬升量查看飛行通行取樣。抬升加眼高 '+one(data.clearance.eyeHeight)+' m 參與原判定。灰區在五個測試高度均未通過。起降與載具航線要另驗。'
};
const viewKey=()=>state.layer==='ground'?state.overlay:state.layer;
const symbol=([title,c,style=''])=>'<i class="'+style+'" style="--c:'+c+'"></i>'+title;
function bar(){
  for(const el of $('levels').children)el.setAttribute('aria-pressed',String(state.layer===el.dataset.level));
  for(const el of $('flight').children)el.setAttribute('aria-pressed',String(state.lift===Number(el.dataset.lift)));
  $('flight').hidden=state.layer!=='air';
  const options=presetsForLevel();
  $('area').innerHTML=Object.entries(options).map(([k,[text]])=>option(k,text)).join('')+option('detail','所選位置');
  $('area').value=state.active?'detail':state.area;
  $('area').querySelector('[value="detail"]').disabled=true;
  $('key').innerHTML=legend[viewKey()].filter(([,c])=>state.transit||viewKey()!=='base'||!['#bf622a','#455b61','#167665'].includes(c))
    .map(q=>'<span>'+symbol(q)+'</span>').join('');
  toggle('layers',state.overlay!=='base'&&state.layer==='ground');
}
function guide(help=false){
  const key=viewKey();
  $('guide-title').textContent=help?'讀圖說明':'圖例與檢查';
  const options=Object.entries(overlays).map(([id,name])=>'<label><input type="radio" name="overlay" value="'+id+'" '+
    (state.overlay===id?'checked':'')+'>'+name+'</label>').join('');
  const check=(name,label)=>'<label><input type="checkbox" name="'+name+'" '+(state[name]?'checked':'')+'>'+label+'</label>';
  $('guide-body').innerHTML=help?
    '<aside>可查 '+data.audit.places+' 個地點、'+data.audit.sites+' 個近景載入單位、'+data.audit.entrances+' 處已標寬度的門口。配置規則 v'+escapeHTML(data.version)+'</aside>'+
    '<h3>找場館</h3><p>選區域或搜尋名稱、別名和 ID。點地標看落點、門寬與鄰接路線。手機點底部地名可展開。地點連結會開啟島上原地點。</p>'+
    '<h3>看樓層與入口</h3><p>向上是北。座標 X 向東、Z 向南，方向角從北順時針算。尺寸為模型公尺，外框取東西寬與南北深。橘色指針是落點朝向。</p>'+
    '<h3>移動圖面</h3><p>拖曳或方向鍵平移，雙指、滾輪或 ＋／－ 縮放。Home 回到該層全覽，Esc 關閉視窗或選取。點空白處查格心取樣。</p>'+
    '<h3>核對動線</h3><p>地面圖的「圖例與檢查」可查看碰撞、近景、步行連線和留白。施工前後都要實走進出和返回。資料隨遊戲版本產生，未量測的範圍保留待核。</p>'+
    '<a href="'+handbook+'" target="_blank" rel="noopener">查共用配置規則與檢查方法 ↗</a>'+control('回到圖面','data-close'):
    '<aside>'+explanations[key]+'</aside><div id="legend-list">'+legend[key].map(q=>'<div class="legend-row">'+symbol(q)+'</div>').join('')+'</div>'+
    '<form id="choose">'+(state.layer==='ground'?'<fieldset><legend>地面檢查</legend>'+options+'</fieldset>':'')+
    check('labels','顯示地名')+(state.layer==='ground'?check('transit','公車、鐵路與既有導覽'):'')+
    control('套用圖層','type="submit" data-apply',false)+'</form>';
  $('guide').showModal();$('guide').scrollTop=0;
}

function readLocation(){
  const [layer,id='',style='']=location.hash.slice(1).split('/');
  state.layer=Object.hasOwn(layerNames,layer)?layer:'ground';
  state.active=places.has(id)&&(!namesFor(state.layer)||namesFor(state.layer).includes(id))?id:'';
  state.overlay=state.layer==='ground'&&Object.hasOwn(overlays,style)?style:'base';
  if(state.layer==='air'&&liftSteps.includes(Number(style)))state.lift=Number(style);
  state.area='all';state.route=null;
}
function sync(){
  const suffix=state.layer==='ground'&&state.overlay!=='base'?'/'+state.overlay:state.layer==='air'?'/'+state.lift:'';
  const fragment='#'+state.layer+(state.active||suffix?'/'+state.active:'')+suffix;
  if(location.hash!==fragment)try{history.replaceState(null,'',fragment);}catch{}
}
function refresh(options={}){
  const {reframe=true,close=true}=options;
  if(close)drawer(false,false);
  $('cursor').textContent='';state.probe=null;
  showDetails();bar();sync();
  if(reframe){state.manual=false;fitCurrent();}else redraw();
  $('notice').textContent=layerNames[state.layer]+' · '+(state.active?places.get(state.active).name:presetsForLevel()[state.area][0]);
}
function select(id,layer=state.layer){
  const allowed=namesFor(layer);
  state.layer=allowed&&!allowed.includes(id)?'ground':layer;
  state.route=null;state.area='all';state.active=id;
  refresh();
}
function reset(area='all'){
  state.area=Object.hasOwn(presetsForLevel(),area)?area:'all';state.active='';state.route=null;
  refresh();
}
function switchLevel(layer){
  const p=places.get(state.active),ids=namesFor(layer);
  const to=layer==='upper'&&p?.owner==='mall'?'cinema':state.active;
  const retain=!!to&&(!ids||ids.includes(to));
  state.layer=layer;
  if(retain)select(to,layer);
  else reset();
}
function viewLink(to){
  const links=to==='start'?fromPlaza(state.active):adjacent(state.active).filter(t=>other(t,state.active)===to);
  if(!links.length)return;
  state.route=links;state.routeRoot=to==='start'?'plaza':state.active;
  state.layer='ground';state.overlay='base';state.area='all';refresh();
}
const roofText=v=>v?'上蓋 '+one(v*.1,1)+' m':'無已知上蓋';
const airText=v=>!v?'通行待核':v<=state.lift?'可通過':'高度不足';
function describe([x,z]){
  const f=k=>readField(k,x,z);
  const key=viewKey();
  let s='';
  if(x<data.extent[0]||x>data.extent[1]||z<data.extent[2]||z>data.extent[3])s='圖外待核';
  else if(key==='near')s=data.owners[f('stream')-1]||'無近景';
  else if(key==='gap')s=f('gaps')?'留白待核':'未列留白';
  else if(key==='air')s=airText(f('air'));
  else if(key==='roof')s=roofText(f('roof'));
  else if(key==='upper')s=f('deck')===1?'消防局展廊':f('deck')===2?'影城':f('track')?'上層跑道':'無上層取樣';
  else if(key==='basement')s=f('basement')?'月台可走':'月台外或阻擋';
  else s=f('pass')?'地面可站立':'阻擋或待核';
  return 'X '+one(x,1)+' · Z '+one(z,1)+'　'+s;
}
function pointer(e){
  const r=canvas.getBoundingClientRect();
  return [e.clientX-r.left,e.clientY-r.top];
}
function findAt(x,y){
  const tag=hits.find(q=>q.box&&contains(q.box,x,y));
  if(tag)return tag;
  const nearest=hits.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)}))
    .filter(p=>p.d<(mobile()?15:10)).sort((a,b)=>a.d-b.d)[0];
  if(nearest)return nearest;
  if(state.layer==='ground'&&state.overlay==='base'&&!state.route){
    const [u,v]=world(x,y);
    for(const p of data.parts.filter(p=>p.layer==='ground'&&places.has(p.id))){
      let inside=false;
      for(let j=0;j<p.poly.length;j++){
        const [a,b]=p.poly[j],[c,d]=p.poly[(j+1)%p.poly.length];
        if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)inside=!inside;
      }
      if(inside)return {id:p.id};
    }
  }
}
function tap(x,y){
  const hit=findAt(x,y);
  if(hit){
    if(hit.id===state.active&&mobile())drawer(true);
    else select(hit.id);
  }else{
    state.probe=world(x,y);
    $('cursor').textContent=describe(state.probe);$('notice').textContent=$('cursor').textContent;
    redraw();
  }
}
const fingers=new Map();
let clickOrigin=null;
const pinch=p=>{
  const [[x,y],[u,v]]=p;
  return [(x+u)/2,(y+v)/2,Math.hypot(x-u,y-v)];
};
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,pointer(e));
  clickOrigin=fingers.size===1?pointer(e):null;
});
canvas.addEventListener('pointermove',e=>{
  const pt=pointer(e),[x,y]=pt;
  if(!fingers.has(e.pointerId)){
    if(e.pointerType==='mouse'&&!fingers.size){
      const hover=findAt(x,y);
      canvas.style.cursor=hover?'pointer':'grab';
      if(!state.probe)$('cursor').textContent=hover?places.get(hover.id).name:describe(world(x,y));
    }
    return;
  }
  const prev=fingers.get(e.pointerId),before=fingers.size===2?pinch(fingers.values()):null;
  if(clickOrigin&&vector(pt,clickOrigin)<5)return;
  clickOrigin=null;
  fingers.set(e.pointerId,pt);
  if(before){
    const [u,v,d]=pinch(fingers.values());
    if(before[2]>1&&d>1)zoom(d/before[2],before[0],before[1]);
    pan(u-before[0],v-before[1]);
  }else if(fingers.size===1)pan(x-prev[0],y-prev[1]);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
  if(!fingers.delete(e.pointerId))return;
  if(type==='pointerup'&&clickOrigin&&vector(clickOrigin,pointer(e))<5)tap(...pointer(e));
  clickOrigin=null;
});
canvas.addEventListener('pointerleave',()=>{if(!state.probe)$('cursor').textContent='';});
canvas.addEventListener('wheel',e=>{
  e.preventDefault();zoom(Math.exp(-limit(e.deltaY*(e.deltaMode?15:1)*.0022,-1,1)),...pointer(e));
},{passive:false});
canvas.addEventListener('keydown',e=>{
  const moves={ArrowUp:[0,46],ArrowDown:[0,-46],ArrowLeft:[46,0],ArrowRight:[-46,0]};
  if(moves[e.key])pan(...moves[e.key]);
  else if(e.key==='+'||e.key==='=')zoom(zoomStep);
  else if(e.key==='-')zoom(1/zoomStep);
  else if(e.key==='Home')reset();
  else return;
  e.preventDefault();
});
$('plus-zoom').onclick=()=>zoom(zoomStep);
$('minus-zoom').onclick=()=>zoom(1/zoomStep);
$('reset').onclick=()=>reset();
$('area').onchange=e=>reset(e.target.value);
$('q').oninput=search;
$('family').onchange=search;
$('q').onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;
  // Selection moves focus. Keep this Enter from also activating the new
  // focus target (Back on desktop, the details drawer on a narrow screen).
  e.preventDefault();
  $('results').querySelector('.pick')?.click();
};
$('levels').onclick=e=>{const el=e.target.closest('[data-level]');if(el)switchLevel(el.dataset.level);};
$('flight').onclick=e=>{
  if(!e.target.dataset.lift)return;
  state.lift=Number(e.target.dataset.lift);bar();sync();
  if(state.probe)$('cursor').textContent=describe(state.probe);
  showDetails();redraw();
};
$('results').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.dataset.id){select(button.dataset.id);(mobile()?$('reveal'):$('info').querySelector('[data-back]')).focus({preventScroll:true});}
  else if(button.hasAttribute('data-reset-search')){$('q').value='';$('family').value='';search();$('q').focus();}
};
function back(){
  const id=state.active;
  state.active='';state.route=null;
  refresh({reframe:false,close:false});
  const q=[...$('results').children].find(b=>b.dataset.id===id);
  if(q){q.focus({preventScroll:true});q.scrollIntoView({block:'nearest'});}
  else $('q').focus({preventScroll:true});
}
$('info').onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.hasAttribute('data-back'))back();
  if(button.dataset.route)viewLink(button.dataset.route);
  if(button.hasAttribute('data-hide-route')){state.route=null;refresh();}
  if(button.dataset.location){
    const [layer,id]=button.dataset.location.split('/');
    select(id,layer);
  }
};
$('help').onclick=()=>guide(true);
$('layers').onclick=$('key').onclick=()=>guide();
$('guide').addEventListener('click',e=>{
  if(e.target.closest('[data-close]'))$('guide').close();
  if(e.target===$('guide')){
    const r=$('guide').getBoundingClientRect();
    if(!contains([r.left,r.top,r.right,r.bottom],e.clientX,e.clientY))$('guide').close();
  }
});
$('guide-body').addEventListener('change',e=>{
  if(e.target.name!=='overlay')return;
  const key=e.target.value;
  $('guide-body').querySelector('aside').textContent=explanations[key];
  $('legend-list').innerHTML=legend[key].map(q=>'<div class="legend-row">'+symbol(q)+'</div>').join('');
});
$('guide-body').addEventListener('submit',e=>{
  e.preventDefault();
  const form=new FormData(e.target);
  state.labels=form.has('labels');
  if(state.layer==='ground'){
    state.overlay=form.get('overlay');state.transit=form.has('transit');
  }
  state.route=null;$('guide').close();refresh({reframe:state.overlay==='z01'});
});
$('reveal').onclick=()=>drawer(true);
$('fold').onclick=$('shade').onclick=()=>drawer(false);
$('clear-location').onclick=()=>{state.active='';state.route=null;refresh({reframe:false});};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('guide').open)return;
  if(!$('shade').hidden)drawer(false);
  else if(state.probe){state.probe=null;$('cursor').textContent='';redraw();}
  else if(state.route){state.route=null;refresh();}
  else if(state.active)reset();
});
addEventListener('hashchange',()=>{readLocation();refresh();});
matchMedia('(max-width:720px)').addEventListener('change',()=>drawer(false,false));
$('overview').innerHTML=row('載入單位',data.audit.sites)+row('已標入口',data.audit.entrances)+row('步行連線',data.audit.connections);
$('family').innerHTML=option('','全部分類')+[...new Set(data.entries.map(p=>p.group))].map(name=>option(name,name)).join('');
$('flight').innerHTML=liftSteps.map(n=>'<button data-lift="'+n+'" aria-label="抬升 '+n+' 公尺">+'+n+' m</button>').join('');
readLocation();resize();search();refresh();
new ResizeObserver(resize).observe(canvas);
