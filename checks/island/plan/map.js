// The map is a read-only document. No game engine, remote fonts or player
// state are needed to inspect a street, even when opened as a local file.
const $=id=>document.getElementById(id);
const data=JSON.parse($('survey').textContent);
const canvas=$('atlas'),ctx=canvas.getContext('2d');
const places=new Map(data.entries.map(p=>[p.id,p]));
const layerNames={ground:'地面',basement:'B1 捷運',upper:'上層',roof:'屋頂',air:'空中'};
const overlays={base:'配置',z01:'Z01 試走',walk:'步行碰撞',near:'近景載入',gap:'留白初篩',network:'步行連線'};
const liftSteps=data.lifts;
const state={layer:'ground',overlay:'base',active:'',area:'all',lift:liftSteps[0],labels:true,transit:true,route:null,probe:null};
const viewport={x:0,z:0,s:1,w:0,h:0,dpr:1};
const palette=['#cb8c62','#6779ae','#cd7066','#559c97','#b69536','#6e9e68','#bf839f','#7577ab','#42848f'];
const ink='#183f43',tint='#166866',accent='#b44816',paper='#fffef9',water='#21849e';
const one=(v,n=2)=>Number(v.toFixed(n)).toString();
const markerColors={ground:tint,basement:'#4b538e',upper:'#8f4d58',roof:'#975620',air:'#175775'};
const mid=([l,r,n,s])=>[(l+r)/2,(n+s)/2];
const frame=pts=>{
  const x=pts.map(q=>q[0]),z=pts.map(q=>q[1]);
  return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)];
};
const pad=([l,r,n,s],p)=>[l-p,r+p,n-p,s+p];
const groupParts=id=>data.parts.filter(p=>p.layer==='ground'&&
  (id===p.id||(places.get(id)?.owner==='mall'&&p.id==='shopping-centre')));
const onMap=(id)=>places.get(id).point;
const floorStops=id=>data.galleries.find(g=>g.id===id)?.legs.filter(t=>t.line.some(q=>q[2]>0))||[];
const boundary={
  ground:data.extent,roof:data.extent,air:data.extent,
  basement:pad(frame([...data.transit.tunnel,...data.transit.subway.flatMap(p=>[onMap(p.id),p.stair])]),1.4),
  upper:pad(frame([...data.parts.filter(p=>p.layer==='upper').flatMap(p=>p.poly),...data.details.loop[0]]),2)
};
const presets={
  all:['全島總覽',[]],centre:['中央廣場與校園',['physics','library','hospital','school','metro-campus']],
  street:['市政街與商場',['police-station','fire-station','shopping-centre','market','metro-centre','power-hall','wafer-hall']],
  orbit:['觀月台與太空中心',['observatory','spaceport','metro-campus']],
  interchange:['車站與轉乘',['island-station','island-sports','shuttle-old','shuttle-plaza','shuttle-shops','metro-centre']],
  south:['航廈與南側展區',['aviation-terminal','camp-visitor','wafer-hall']],
  forest:['山林與溪流',data.entries.filter(p=>p.eco&&p.point[1]<0).map(p=>p.id)],
  sea:['河口至海底',['ecosystem-estuary','ecosystem-nearshore','ecosystem-ocean','passenger-pier']]
};
const namesFor=layer=>layer==='basement'?['metro-centre','metro-campus']:layer==='upper'?['cinema','fire-station','sports']:null;
const focusAt=id=>{
  if(state.layer==='basement')return data.transit.subway.find(p=>p.id===id)?.boarding||onMap(id);
  if(state.layer==='upper'){
    if(id==='sports')return mid(frame(data.details.loop[0]));
    return floorStops(id)[0]?.line[0]||onMap(id);
  }
  return onMap(id);
};
const xs=x=>(x-viewport.x)*viewport.s+viewport.w/2;
const zs=z=>(z-viewport.z)*viewport.s+viewport.h/2;
const pixel=([x,z])=>[xs(x),zs(z)];
const world=(x,y)=>[viewport.x+(x-viewport.w/2)/viewport.s,viewport.z+(y-viewport.h/2)/viewport.s];
const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
const mobile=()=>matchMedia('(max-width:720px)').matches;
const bgCanvas=(w,h)=>{
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el;
};
const gridData=new Map();
for(const [key,f] of Object.entries(data.fields)){
  const field=new Int16Array(f.cols*f.rows);
  if(f.delta){
    for(let i=0;i<field.length;i++)field[i]=f.delta[i]+(i%f.cols?field[i-1]:0);
  }else for(const [j,a] of f.spans.entries())for(let k=0;k<a.length;k+=3){
    const offset=j*f.cols+a[k];
    field.fill(a[k+2],offset,offset+a[k+1]);
  }
  gridData.set(key,field);
}
function readField(key,x,z){
  const f=data.fields[key],i=Math.floor((x-f.left)/f.step),j=Math.floor((z-f.north)/f.step);
  return i<0||j<0||i>=f.cols||j>=f.rows?0:gridData.get(key)[j*f.cols+i];
}
function fieldLayer(key,paint){
  const f=data.fields[key],el=bgCanvas(f.cols,f.rows),g=el.getContext('2d');
  if(paint(0)){g.fillStyle=paint(0);g.fillRect(0,0,f.cols,f.rows);}
  for(const [j,a] of f.spans.entries())for(let k=0;k<a.length;k+=3){
    const color=paint(a[k+2]);
    if(color){g.fillStyle=color;g.fillRect(a[k],j,a[k+1],1);}
  }
  return {el,x:f.left,z:f.north,w:f.cols*f.step,h:f.rows*f.step};
}
// Relief, water depth and contours use the same height samples as walking.
function relief(){
  const t=data.fields.terrain,sample=gridData.get('terrain'),factor=6;
  const el=bgCanvas(t.cols*factor,t.rows*factor),g=el.getContext('2d'),image=g.createImageData(el.width,el.height);
  const h=(i,j)=>sample[limit(j,0,t.rows-1)*t.cols+limit(i,0,t.cols-1)]*.1;
  const mix=(a,b,q)=>a+(b-a)*q;
  for(let j=0;j<el.height;j++){
    const z=(j+.5)/factor-.5,k=Math.floor(z),f=z-k;
    const r=Math.max(0,z),c=data.coast[Math.floor(r)][0],d=data.coast[Math.ceil(r)][0];
    const edge=mix(c,d,r%1);
    for(let i=0;i<el.width;i++){
      const x=(i+.5)/factor-.5,a=Math.floor(x),u=x-a;
      const n=h(a,k),e=h(a+1,k),w=h(a,k+1),b=h(a+1,k+1);
      const v=mix(mix(n,e,u),mix(w,b,u),f),sea=t.left+x+.5>=edge;
      const tone=sea?limit(-v/13,0,1):limit(v/23,0,1);
      const grad=(n-b)*15;
      const scale=sea?2:2.5;
      const isoline=Math.abs(v/scale-Math.round(v/scale));
      const line=(Math.abs(v)>.8&&isoline<.032&&(n!==b||e!==w))?18:0;
      const shade=limit(grad,-12,18)-line;
      const off=4*(j*el.width+i),lo=sea?[177,223,217]:[222,233,206],hi=sea?[98,173,197]:[110,167,135];
      for(let q=0;q<3;q++)image.data[off+q]=mix(lo[q],hi[q],tone)+shade;
      image.data[off+3]=255;
    }
  }
  g.putImageData(image,0,0);
  return {el,x:t.left,z:t.north,w:t.cols,h:t.rows};
}
const sourceLayers={
  land:fieldLayer('pass',v=>v?'#e1ead6':null),terrain:relief(),
  pass:fieldLayer('pass',v=>v?'#238c70':null),
  gaps:fieldLayer('gaps',v=>v?'#d99725':null),
  basement:fieldLayer('basement',v=>v?'#9fd9c5':null),
  deck:fieldLayer('deck',v=>v===2?'#afded0':v?'#fbcdab':null),
  track:fieldLayer('track',v=>v?'#abd3e0':null),
  roof:fieldLayer('roof',v=>!v?null:v<40?'#d9dc99':v<80?'#efb268':v<120?'#dd7748':'#9d4655')
};
function raster(layer,alpha=1){
  const {el,x,z,w,h}=layer;
  ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=layer===sourceLayers.terrain;
  ctx.drawImage(el,xs(x),zs(z),w*viewport.s,h*viewport.s);ctx.restore();
}
function shape(line,fill,stroke,width=1,closed=true,dash=[]){
  if(!line.length)return;
  ctx.beginPath();
  for(const [i,[x,z]] of line.entries())if(i)ctx.lineTo(xs(x),zs(z));else ctx.moveTo(xs(x),zs(z));
  if(closed)ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
}
function path(points,c,w=1,dash=[]){shape(points,null,c,w,false,dash);}
function circle(x,y,r,fill,stroke,w=1){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
}
function label(text,x,y,sz,color=ink,bg=paper,weight=600){
  ctx.font=weight+' '+sz+'px system-ui, "Noto Sans CJK TC", sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(bg){ctx.strokeStyle=bg;ctx.lineWidth=3.7;ctx.strokeText(text,x,y);}
  ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function grid(){
  const {w,h,s}=viewport,step=s>22?2:s>10?5:s>4?10:s>2?20:50;
  const [l,t]=world(0,0),[r,b]=world(w,h);
  ctx.lineWidth=1;
  for(let x=Math.ceil(l/step)*step;x<=r;x+=step){
    path([[x,t],[x,b]],x?'#234e4510':'#28584936');
    if(s>4)label(one(x),xs(x),9,10,'#72837b',null,500);
  }
  for(let z=Math.ceil(t/step)*step;z<=b;z+=step){
    path([[l,z],[r,z]],z?'#234e4510':'#28584936');
    if(s>4)label(one(z),14,zs(z),10,'#72837b',null,500);
  }
}
function drawLand(){
  const {w,h,s}=viewport;
  ctx.fillStyle='#f1f2eb';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#516c6311';ctx.lineWidth=1;ctx.beginPath();
  for(let x=-h;x<w;x+=10){ctx.moveTo(x,0);ctx.lineTo(x+h,h);}
  ctx.stroke();
  raster(sourceLayers.land);
  for(const p of data.zones)shape(p.poly,'#eee9d4','#bdb9a5',1,true,[4,3]);
  raster(sourceLayers.terrain);
  shape(data.river,'#6fbbc1','#4c9fa6',.7);
  shape(data.pond,'#6fbbc1','#4c9fa6',.9);
  path(data.coast,'#f5e4b8',Math.max(1.5,s*.8));
  path(data.coast,'#4c9fa6',.8);
  for(const p of data.paving)shape(p,'#fff8e6',null);
  for(const line of data.paths){
    path(line,'#9b936b42',Math.max(2,s*1.6)+1);
    path(line,'#fffae5',Math.max(2,s*1.6));
  }
  for(const p of data.street)shape(p,'#98a7a3','#728987',.75);
  for(const p of data.zones)shape(p.poly,'#eae2cb6b','#969c8880',.9,true,[5,3]);
  shape(data.details.paving,'#bac6c1','#7e8f8d',1);
  for(const [x,z,h] of data.details.trees){
    circle(xs(x),zs(z),Math.max(1,h*s*.29),'#89ad7c','#759778',.8);
  }
  grid();
}
function built(){
  const {s}=viewport,sel=places.get(state.active);
  for(const p of data.parts){
    if(p.layer!=='ground')continue;
    const chosen=sel&&(p.id===sel.id||sel.owner==='mall'&&p.id==='shopping-centre');
    const fill=p.type==='cover'?'#c3dbd3ba':p.type==='plot'?'#b59364':
      p.type==='platform'?'#ebd7ac':p.type==='shelter'?'#c5d1e2':'#fcfaf2';
    if(p.type==='building'&&s>1){
      ctx.save();ctx.translate(Math.min(4,s*.18),Math.min(7,s*.55));shape(p.poly,'#34584e36');ctx.restore();
    }
    shape(p.poly,chosen?'#ffd9a7':fill,chosen?'#b35421':'#67827b',chosen?1.9:limit(s*.13,.85,1.6),true,p.type==='cover'?[4,3]:[]);
  }
  for(const p of data.details.walls)shape(p,'#859e9c','#98b0aa',.65);
  for(const p of data.details.loop)shape(p,null,'#99b0a9',1,true,[3,3]);
  const [x,z,r]=data.details.well;
  circle(xs(x),zs(z),s*r,'#badfd8','#577c7a');
  for(const f of data.details.street)shape(f,null,'#668b8866',1);
  for(const door of data.doors){
    path(door.edge,'#fdfbf2',Math.max(1.5,s*.37));
    path(door.edge,'#ca6929',limit(s*.19,1.4,3.4));
  }
  for(const p of data.services.vehicles)circle(...pixel(p.point),limit(s*.5,1.4,5),'#ba6446');
  const pad=data.details.pad;
  circle(...pixel(pad),s*1.35,'#e4b174','#93623a',1);
  if(s>10){
    for(const p of data.details.poles)circle(...pixel(p),2.3,ink);
    for(const p of data.services.waterPoints)circle(...pixel(p),3,'#267baf','#fff',1);
    for(const [id,x,z] of data.details.sign)if(!state.active||state.active===id)circle(xs(x),zs(z),2,'#c86536',paper,.8);
  }
}
function drawTransport(){
  const {s}=viewport;
  path(data.transit.track,'#fbf4de',limit(s*1.94,3,16));
  path(data.transit.track,'#455b61',limit(s*.78,1.9,5));
  path(data.transit.track,'#fbf4de',limit(s*.33,1,2.4),[3,3]);
  for(const st of data.transit.stations)circle(...pixel(st.point),limit(s*.34,2.1,5),paper,'#405860',1.3);
  for(const line of data.transit.bus){
    path(line,'#fff5d9',4.4);
    path(line,'#bf622a',2.25);
  }
  for(const link of data.links)if(link.kind==='guide'){
    path(link.line,'#fffefa',3.2);
    path(link.line,'#167665',1.7,[4,3]);
  }
}

const airMasks=new Map(),streamMasks=new Map();
const selectedOwner=()=>places.get(state.active)?.owner;
const lotNames={R1:'住宅西街',R2:'東街留白',P:'公園',D:'郵局',Q:'靜思庭',W:'供水',S:'污水',U:'變電',G:'回收',K:'轉乘'};
function z01Lines(){
  const {body,lots,northWalk,waterWalk,tower,postOffice,postWalk,red,back,sewer,feed,refugeX,anchors}=data.z01;
  const {s}=viewport;
  for(const [tag,[l,n,r,b]]of Object.entries(lots)){
    const built=tag==='W'||tag==='D';
    const color=tag==='W'?'#116684':tag==='D'?'#165a44':tag==='R2'?'#686862':'#92521a';
    const fill=tag==='W'?'#92dbec80':tag==='D'?'#9cdbc488':tag==='R2'?'#d3d8d760':'#f4d69883';
    shape([[l,n],[r,n],[r,b],[l,b]],fill,color,1.2,true,built?[]:[4,3]);
    const x=xs((l+r)/2),y=zs((n+b)/2);
    if(s>1.5)label((r-l)*s>86?tag+' '+lotNames[tag]:tag,x,y,12,color);
  }
  for(const trace of [sewer,feed])path(trace,'#765086',1.8,[2,4]);
  // The coloured sides match the inlays in the 3D scene.
  const stroke=(pts,c,w)=>{path(pts,paper,w+2);path(pts,c,w);};
  stroke(northWalk.slice(0,8),'#117469',3);
  stroke(northWalk.slice(7),'#b55828',3);
  stroke(waterWalk,'#136a90',3);
  if(postWalk)stroke(postWalk,'#165a44',3);
  if(s>4){
    ctx.beginPath();ctx.arc(xs(tower.x),zs(tower.z),tower.r*s,0,2*Math.PI);
    ctx.strokeStyle='#136a90';ctx.lineWidth=1.4;ctx.stroke();
    if(postOffice){
      const [dl,dr]=postOffice.door;
      path([[postOffice.x+dl,postOffice.south],[postOffice.x+dr,postOffice.south]],'#165a44',3);
    }
  }
  // Use the actual vehicle sections, including the outboard mirrors.
  // Fill their union once so a slow turn is no darker than a straight.
  if(s>3){
    ctx.beginPath();
    for(const path of [red,back])for(const [x,z,angle] of path){
      const c=Math.cos(angle),a=Math.sin(angle);
      for(const [w,b,f] of body){
        ctx.moveTo(xs(x-w*c+b*a),zs(z+w*a+b*c));
        ctx.lineTo(xs(x+w*c+b*a),zs(z-w*a+b*c));
        ctx.lineTo(xs(x+w*c+f*a),zs(z-w*a+f*c));
        ctx.lineTo(xs(x-w*c+f*a),zs(z+w*a+f*c));
        ctx.closePath();
      }
    }
    ctx.fillStyle='#378bc142';ctx.fill();
  }
  path(back,'#649fc8',2,[4,2]);
  stroke(red,'#175a9b',2.5);
  path([[refugeX,13.6],[refugeX,22.5]],'#bd6621',2,[2,2]);
  for(const id of anchors){
    const [x,y]=pixel(onMap(id));
    circle(x,y,7.8,null,'#a74927',2);
  }
}
function showGround(){
  const {s}=viewport,p=places.get(state.active);
  switch(state.overlay){
    case 'walk':
      raster(sourceLayers.pass,.48);
      for(const d of data.doors)path(d.edge,'#b8521f',limit(s*.15,2,5));
      break;
    case 'near':{
      const id=selectedOwner(),pick=id?1+data.owners.indexOf(id):0;
      if(!streamMasks.has(pick))streamMasks.set(pick,fieldLayer('stream',v=>!v?null:pick?v===pick?'#108963':'#aaa9a5':palette[(v-1)%palette.length]));
      raster(streamMasks.get(pick),.58);
      if(p?.approach)shape(p.approach,null,ink,1.8,true,[4,3]);
      for(const q of data.prefetch)shape(q.poly,'#ffef9777','#bc5f20',1.5,true,[6,2]);
      break;
    }
    case 'gap':
      raster(sourceLayers.gaps,.8);
      break;
    case 'network':
      for(const t of data.links.filter(t=>t.kind!=='guide')){
        path(t.line,'#ffffffac',3.3);
        path(t.line,'#4766a8',1.6,[3,2]);
      }
      break;
  }
  if(state.transit||state.overlay==='network')drawTransport();
  if(state.overlay==='z01')z01Lines();
}
function belowGround(){
  const {s}=viewport,{tunnel,subway}=data.transit;
  shape(tunnel,'#b7bdd7','#696f94',1.3);
  const line=subway.map(p=>p.train);
  path(line,'#616285',Math.max(3,s*.68));
  path(line,'#eff0fa',Math.max(1,s*.25),[4,4]);
  raster(sourceLayers.basement,.9);
  for(const p of subway){
    const entry=onMap(p.id);
    for(const poly of p.fixtures)shape(poly,'#939da1','#627d80',1);
    path([entry,p.stair,p.end],'#fffaf1',s*1.4+2);
    path([p.stair,p.end],'#cc7626',s*1.4);
    // Round caps on this broad dashed stroke fill the entire gap between
    // treads. Keep their ends square, without changing the platform route.
    ctx.save();
    ctx.lineCap='butt';
    path([p.stair,p.end],'#fff7e7',s*1.4,[1,Math.max(2,s*.4)]);
    ctx.restore();
    path([entry,p.stair,p.end,p.boarding,p.train],ink,1.7,[3,3]);
    circle(...pixel(entry),4,paper,ink,2);
    circle(...pixel(p.train),5,'#55568e',paper,2);
    const [x,y]=pixel(entry);
    if(s>5&&state.labels){
      const left=p.stair[0]===p.end[0]&&y<78;
      label(p.code+' 地面',x+(left?39:0),y-(left?0:16),12);
    }
  }
}
function upstairs(){
  const {s}=viewport;
  raster(sourceLayers.deck);raster(sourceLayers.track);
  const captions=[];
  for(const p of data.parts.filter(p=>p.layer==='upper')){
    if(p.type==='stair')shape(p.poly,'#efa762','#a8591f',1);
    else if(p.type==='object')shape(p.poly,'#445b5f','#415358',1);
    else shape(p.poly,null,'#637c79',.85);
    if(p.type!=='deck'&&s>18&&state.labels){
      const [x,y]=pixel(mid(frame(p.poly)));
      // Leave the through-route along the wide stair visible. Place the
      // label midway inside the wider side when a leg crosses vertically.
      const [l,r,t,b]=frame(p.poly);
      let cx=x;
      for(const leg of floorStops(p.id)){
        const crossing=leg.line.find(([u,v],i)=>{
          const next=leg.line[i+1];
          return next&&u===next[0]&&u>l&&u<r&&Math.min(v,next[1])<=t&&Math.max(v,next[1])>=b;
        });
        if(!crossing)continue;
        const u=crossing[0];
        cx=xs((u+(u-l>r-u?l:r))*.5);
        break;
      }
      // Centre the caption on the visible portion of a clipped fixture
      // without shifting an intentionally offset stair label across its path.
      if(cx===x&&x>=0&&x<=viewport.w){
        cx=(Math.max(0,xs(l))+Math.min(viewport.w,xs(r)))*.5;
      }
      captions.push([p.label,cx,y,11]);
    }
  }
  for(const g of data.galleries){
    const active=g.id===state.active;
    if(!active&&state.active)continue;
    const legs=floorStops(g.id);
    for(const leg of legs){
      path(leg.line,paper,3.5);
      path(leg.line,'#aa6144',1.9);
    }
    if(s<5)continue;
    const stops=legs.map(t=>t.line.at(-1)).filter(pt=>pt[2]>0).map(pixel);
    // On the training tower two traversals pass within half a metre.
    // Compact views show the true points. Only number fully separate stops.
    const number=s>12&&state.labels&&stops.every(([x,y],i)=>
      stops.slice(i+1).every(([u,v])=>Math.hypot(x-u,y-v)>16));
    for(const [i,pt] of stops.entries()){
      circle(...pt,number?7.2:3,'#924739',paper,1);
      if(number)label(String(i+1),...pt,10,paper,null);
    }
  }
  // Keep the outline and lettering above the route even at small scales.
  for(const args of captions)label(...args);
}
function showLayer(){
  drawLand();built();
  if(state.layer==='ground')showGround();
  else{
    ctx.fillStyle=state.layer==='basement'?'#e4e8f0cc':'#fbfaf0ab';
    ctx.fillRect(0,0,viewport.w,viewport.h);
    if(state.layer==='basement')belowGround();
    if(state.layer==='upper')upstairs();
    if(state.layer==='roof')raster(sourceLayers.roof,.96);
    if(state.layer==='air'){
      if(!airMasks.has(state.lift))airMasks.set(state.lift,fieldLayer('air',v=>!v?'#94a5b5':v<=state.lift?'#88c7bd':'#ba4f2e'));
      raster(airMasks.get(state.lift),.63);
    }
  }
  if(state.route){
    for(const t of state.route){
      path(t.line,'#fffaf4',6);
      path(t.line,accent,3.1,t.kind==='guide'?[]:[6,3]);
    }
    for(const t of state.route)for(const id of [t.from,t.to])circle(...pixel(onMap(id)),5,accent,paper,1.5);
  }
  if(state.probe){
    const [x,y]=pixel(state.probe);
    circle(x,y,7,paper,ink,1.7);
    circle(x,y,2.4,ink);
  }
}
// Offer text only where it can be placed without overprinting another
// marker, a control or a previous label. All points stay in the index.
const hits=[];
const priority=['plaza','shopping-centre','sports','aviation-terminal','spaceport','passenger-pier',
  'island-station','ecosystem-alpine','ecosystem-estuary','ecosystem-ocean','ecosystem-lake','ecosystem-forest',
  'ecosystem-conifer','ecosystem-coast','metro-campus','metro-centre','hospital','police-station',
  'fire-station','library','observatory','school','museum','market','cinema','ecosystem-dune'];
const contains=([a,b,c,d],x,y)=>a<=x&&x<=c&&b<=y&&y<=d;
const intersect=([a,b,c,d],[e,f,g,h])=>a<g&&c>e&&b<h&&d>f;
function controls(){
  const rect=canvas.getBoundingClientRect();
  return [...document.querySelectorAll('.area,.steppers,#north,#flight,#cursor,#key,#scale,#overview')]
    .filter(e=>e.offsetWidth).map(e=>{
      const p=e.getBoundingClientRect();
      return [p.left-rect.left-5,p.top-rect.top-6,p.right-rect.left+5,p.bottom-rect.top+6];
    });
}
function overview(){
  const el=$('overview'),{w}=viewport;
  const top=Math.min(...groupParts('sports').flatMap(q=>q.poly).map(q=>zs(q[1])));
  const gap=w<650?zs(data.landscape.north)>157:xs(data.landscape.west)>351&&top>210;
  el.hidden=!!state.manual||!!state.active||state.area!=='all'||!gap||
    state.layer!=='ground'||state.overlay!=='base';
}
function markers(){
  const {w,h,s}=viewport,allow=namesFor(state.layer),taken=controls(),flags=[],captions=[];
  const rank=id=>id===state.active?-3:state.route?.some(t=>t.from===id||t.to===id)?-2:
    priority.includes(id)?priority.indexOf(id):priority.length;
  const items=data.entries.filter(p=>!allow||allow.includes(p.id)).map(p=>{
    const [x,y]=pixel(focusAt(p.id)),active=p.id===state.active;
    const r=active?6.8:limit(s*.55,2.9,4.7);
    return {p,x,y,active,r};
  }).filter(k=>k.x>=0&&k.x<=w&&k.y>=0&&k.y<=h).sort((a,b)=>rank(a.p.id)-rank(b.p.id));
  const avoid=items.map(({x,y,r})=>[x-r-1,y-r-1,x+r+1,y+r+1]);
  if(state.layer==='upper'){
    for(const g of data.galleries)for(const leg of floorStops(g.id)){
      const [x,y]=pixel(leg.line.at(-1));
      avoid.push([x-10,y-10,x+10,y+10]);
    }
    for(const p of data.parts.filter(p=>p.layer==='upper'&&p.type!=='deck')){
      const [x,y]=pixel(mid(frame(p.poly)));
      avoid.push([x-16,y-12,x+16,y+12]);
    }
  }
  if(state.layer==='basement')for(const p of data.transit.subway){
    const [x,y]=pixel(onMap(p.id));
    avoid.push([x-33,y-31,x+33,y+12]);
  }
  if(state.layer==='ground'&&state.overlay==='z01'){
    for(const [l,n,r,b]of Object.values(data.z01.lots)){
      const x=xs((l+r)/2),y=zs((n+b)/2),w=(r-l)*s>86?42:11;
      avoid.push([x-w,y-9,x+w,y+9]);
    }
  }
  hits.length=0;
  const size=mobile()?12:13;
  for(const {x,y,r,active,p} of items){
    hits.push({id:p.id,x,y});
    const tone=active?accent:p.color||(p.eco?'#216955':markerColors[state.layer]);
    flags.push({p,x,y,r,tone,active});
    if(!state.labels&&!active)continue;
    if(!active&&state.layer==='ground'&&state.overlay==='z01'&&s<8&&
      ![...data.z01.anchors,'hospital','fire-station','island-station','market','school'].includes(p.id))continue;
    if(!allow&&!active&&s<1.75&&rank(p.id)>12)continue;
    if(!allow&&!active&&s<4.2&&rank(p.id)>22)continue;
    const name=p.name,fs=size+(active?1:0);
    ctx.font='650 '+fs+'px system-ui, "Noto Sans CJK TC", sans-serif';
    const cw=Math.ceil(ctx.measureText(name).width/2)+9,ch=active?14:12;
    const offset=r+6,outer=active||allow?120:(s<4?40:64);
    let box;
    for(let ext=0;!box&&ext<=outer;ext+=13){
      const shift=cw+offset+ext*.6,rise=ch+offset+ext;
      for(const [dx,dy] of [[shift,0],[-shift,0],[0,rise],[0,-rise],[shift,-rise],[-shift,-rise],[shift,rise],[-shift,rise]]){
        const u=Math.round(x+dx),v=Math.round(y+dy);
        const rect=[u-cw,v-ch,u+cw,v+ch],test=[u-cw-2,v-ch-3,u+cw+2,v+ch+3];
        if(test[0]<3||test[1]<4||test[2]>w-3||test[3]>h-4||
          taken.some(q=>intersect(q,test))||avoid.some(q=>intersect(q,test)))continue;
        box=rect;break;
      }
    }
    if(!box)continue;
    taken.push(box);hits.at(-1).box=box;
    captions.push({x,y,box,name,tone,active,fs});
  }
  for(const {x,y,box:[l,t,b,r],tone} of captions){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(limit(x,l+4,b-4),limit(y,t+4,r-4));
    ctx.strokeStyle=tone;ctx.lineWidth=1.25;ctx.stroke();
  }
  for(const {x,y,r,p,tone,active} of flags.reverse()){
    if(active){
      if(['ground','roof','air'].includes(state.layer)){
        ctx.save();ctx.translate(x,y);ctx.rotate(p.azimuth*Math.PI/180);ctx.beginPath();
        ctx.moveTo(0,-28);ctx.lineTo(11,-5);ctx.lineTo(-11,-5);ctx.closePath();
        ctx.fillStyle='#e36e20be';ctx.fill();ctx.restore();
      }
      circle(x,y,r+5,'#ed742848',tone,1.5);
    }
    circle(x,y,r,tone,paper,active?2:1.3);
  }
  for(const {box:[l,t,b,r],name,tone,active,fs} of captions.reverse()){
    ctx.beginPath();ctx.roundRect(l,t,b-l,r-t,6);
    ctx.shadowColor='#203e3826';ctx.shadowOffsetY=1.3;ctx.shadowBlur=3;
    ctx.fillStyle=active?tone:'#fffef7f5';ctx.fill();
    ctx.shadowColor='transparent';ctx.shadowOffsetY=ctx.shadowBlur=0;
    ctx.lineWidth=.85;ctx.strokeStyle=active?tone:'#acbdb6';ctx.stroke();
    label(name,(l+b)*.5,(t+r)*.5,fs,active?paper:ink,null,650);
  }
}
function paint(){
  const {s,dpr,w,h}=viewport;
  if(!w||!h)return;
  const max=w<400?66:110;
  const step=[.25,.5,1,2,5,10,20,50,100,200,500].filter(x=>x*s<=max).at(-1)||.25;
  $('scale').innerHTML=step+' m<i style="width:'+one(s*step,1)+'px"></i>';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.lineJoin='round';ctx.lineCap='round';
  showLayer();overview();markers();
}
let scheduled=0;
function redraw(){
  if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;paint();});
}
