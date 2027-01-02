import {readSurvey,createWorld,inspect,proposal,describe,moved,place,still,wrap,spin,frame} from './rules.js';

const $=id=>document.getElementById(id);
const canvas=$('atlas'),ctx=canvas.getContext('2d');
export const poses=new Map();
export const view={x:0,z:0,s:1,w:0,h:0};
let world,sha256='',selected='',tab='list',format='text',findings=[],hits=new Set(),turning=false;
export const current=()=>({world,selected,findings});

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tidy=v=>Math.round(v*10)/10||0,fine=v=>Math.round(v*1000)/1000||0;
const el=(tag,props={},...kids)=>{
  const node=Object.assign(document.createElement(tag),props);
  node.append(...kids.filter(k=>k!==null&&k!==undefined));
  return node;
};
const entry=id=>world.entries.find(e=>e.id===id);
const unitOf=id=>world.units.get(entry(id)?.unit);
const poseOf=id=>poses.get(id)||still;

// Map
export const toScreen=([x,z])=>[(x-view.x)*view.s+view.w/2,(z-view.z)*view.s+view.h/2];
const toWorld=(x,y)=>[view.x+(x-view.w/2)/view.s,view.z+(y-view.h/2)/view.s];
function fit([l,r,n,s],margin=24,most=18){
  view.s=clamp(Math.min((view.w-2*margin)/(r-l),(view.h-2*margin)/(s-n)),.5,most);
  view.x=(l+r)/2;view.z=(n+s)/2;
  draw();
}
const overview=()=>fit(world.data.extent,8);
function zoom(by,x=view.w/2,y=view.h/2){
  const [a,b]=toWorld(x,y);
  view.s=clamp(view.s*by,.5,40);
  const [c,d]=toWorld(x,y);
  view.x+=a-c;view.z+=b-d;
  draw();
}
function trace(points,closed=true){
  ctx.beginPath();
  points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...toScreen(p)));
  if(closed)ctx.closePath();
}
function shape(points,fill,stroke,width=1,dash=[],closed=true){
  trace(points,closed);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
}
const line=(points,color,width,dash)=>shape(points,null,color,width,dash,false);
const colors={cover:'#c3dbd3ba',plot:'#b59364',platform:'#ebd7ac',shelter:'#c5d1e2'};
let pending=0;
function draw(){
  pending||=requestAnimationFrame(()=>{pending=0;paint();});
}
function terrain(){
  const {data}=world,{s}=view,[left,right,north,south]=data.extent,coast=data.coast;
  ctx.fillStyle='#b5dfda';ctx.fillRect(0,0,view.w,view.h);
  const far=400;
  shape([[left-far,north-far],[coast[0][0],north-far],...coast,[coast.at(-1)[0],south+far],[left-far,south+far]],'#e3ebd6');
  line(coast,'#4c9fa6',1);
  shape(data.river,'#8fcbd0');shape(data.pond,'#8fcbd0');
  for(const p of data.zones)if(!moved(poses.get(p.id)))shape(p.poly,'#eee7d0','#bdb59b',.9,[5,3]);
  for(const p of data.paving)shape(p,'#fbf5e4');
  for(const p of data.paths)line(p,'#fbf7e6',Math.max(1.5,s*1.6));
  for(const p of data.street)shape(p,'#9aa8a4');
  const {track,bus}=data.transit;
  line(track,'#fbf4de',clamp(s*2.5,3,60));line(track,'#455b61',clamp(s*.5,1.5,7));
  for(const p of bus){line(p,'#fff5d9',clamp(s*1.43,3,40));line(p,'#bf622a',clamp(s*.25,1.3,4));}
  for(const [tag,[l,n,r,b]] of Object.entries(data.z01.lots)){
    if([...world.units.values()].some(u=>u.lot===tag&&!moved(poses.get(u.id))))continue;
    shape([[l,n],[r,n],[r,b],[l,b]],'#f4d69855','#92521a',1,[4,3]);
  }
}
function building(unit){
  const pose=poseOf(unit.id),at=place(unit,pose),go=moved(pose),on=unit.id===selected;
  const bad=hits.has(unit.id);
  if(go){
    for(const p of unit.solids)shape(p,'#ffffff55','#5c6d68',1.2,[4,4]);
    for(const z of unit.zones)shape(z.poly.map(at),'#eee7d0aa','#bdb59b',.9,[5,3]);
    line([unit.pivot,at(unit.pivot)],'#b44816',1.6,[6,4]);
  }
  for(const p of unit.parts){
    const fill=bad?'#f4b6ae':on||go?'#ffd9a7':unit.anchor?'#e7e2f5':unit.open?colors[p.type]||'#fcfaf2':'#fbe3bd';
    shape(p.poly.map(at),fill,bad?'#b3261e':on||go?'#b35421':unit.anchor?'#4b3a8c':unit.open?'#67827b':'#8a5300',
      bad||on?2.2:clamp(view.s*.13,.85,1.6),p.type==='cover'||!unit.open?[5,3]:[]);
  }
  if(!on&&view.s<3)return;
  for(const d of unit.doors)line(d.map(at),'#ca6929',clamp(view.s*.22,1.6,4));
  const [x,y]=toScreen(at(unit.entry));
  ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fillStyle='#ca6929';ctx.fill();
}
// Keep the turning handle reachable around a small shelter and a large hall.
export function handle(){
  const unit=world?.units.get(selected);
  if(!unit)return null;
  const pose=poseOf(unit.id),at=place(unit,pose),[x,y]=toScreen(at(unit.pivot));
  const reach=Math.max(44,unit.size[1]*view.s/2+30),way=unit.azimuth+pose.turn;
  const [a,b]=spin([0,-reach],way),[c,d]=spin([0,-unit.size[1]*view.s/2],way);
  const fx=clamp(x+a,26,view.w-26),fy=clamp(y+b,26,view.h-26);
  return {x,y,ex:x+c,ey:y+d,hx:fx,hy:fy};
}
function labels(){
  const taken=[],rank=e=>e.unit===selected?0:moved(poses.get(e.unit))?1:hits.has(e.unit)?1:e.anchor?2:e.eco?5:world.units.has(e.id)?3:4;
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const e of [...world.entries].sort((a,b)=>rank(a)-rank(b))){
    const unit=world.units.get(e.unit),whole=world.units.has(e.id);
    const spot=unit?place(unit,poseOf(unit.id))(whole?unit.pivot:e.point):e.point;
    const [x,y]=toScreen(spot);
    if(x<-40||y<-20||x>view.w+40||y>view.h+20)continue;
    if(!whole){
      ctx.beginPath();ctx.arc(x,y,3.6,0,7);ctx.fillStyle=e.eco?'#39734c':'#166866';ctx.fill();
      ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke();
    }
    const text=(e.anchor?'◆ ':'')+e.name+(unit&&!unit.open?'（施工中）':'');
    ctx.font=`${whole?650:500} ${whole?13:12}px system-ui,"PingFang TC","Noto Sans CJK TC",sans-serif`;
    const w=ctx.measureText(text).width/2+3,cy=whole?y:y+13,box=[x-w,x+w,cy-9,cy+9];
    if(rank(e)>0&&taken.some(b=>box[0]<b[1]&&box[1]>b[0]&&box[2]<b[3]&&box[3]>b[2]))continue;
    taken.push(box);
    ctx.strokeStyle='#fffef6';ctx.lineWidth=3.6;ctx.lineJoin='round';ctx.strokeText(text,x,cy);
    ctx.fillStyle=hits.has(e.unit)&&whole?'#8f1a13':e.anchor?'#3b2a75':'#183f43';ctx.fillText(text,x,cy);
  }
}
function paint(){
  if(!world||!view.w)return;
  const dpr=Math.min(2,devicePixelRatio||1);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  terrain();
  const list=[...world.units.values()].sort((a,b)=>(a.id===selected)-(b.id===selected)||moved(poses.get(a.id))-moved(poses.get(b.id)));
  for(const unit of list)building(unit);
  labels();
  const h=handle();
  if(h){
    ctx.beginPath();ctx.moveTo(h.ex,h.ey);ctx.lineTo(h.hx,h.hy);ctx.strokeStyle='#b35421';ctx.lineWidth=1.5;ctx.stroke();
    ctx.beginPath();ctx.arc(h.hx,h.hy,13,0,7);ctx.fillStyle=turning?'#b35421':'#fff';ctx.fill();ctx.lineWidth=2;ctx.stroke();
    ctx.font='700 17px system-ui';ctx.fillStyle=turning?'#fff':'#b35421';ctx.fillText('↻',h.hx,h.hy+1);
  }
  const size=[1,2,5,10,20,50,100].find(n=>n*view.s>=48)||100;
  $('scale').textContent=size+' m';$('scale').style.width=size*view.s+'px';
}

// Changes
function assess(){
  hits=new Set();
  for(const [id,pose] of poses)if(moved(pose)){
    const clash=inspect(world,id,poses).filter(i=>i.level==='error'&&!i.existing);
    if(clash.length)hits.add(id);
    for(const i of clash)if(i.code==='overlap')i.with.forEach(w=>hits.add(w));
  }
  findings=selected?inspect(world,selected,poses):[];
  // The first finding stays over the map, where the drag is happening.
  const fresh=findings.filter(i=>!i.existing&&i.level!=='note'),top=fresh.find(i=>i.level==='error')||fresh[0];
  $('hint').textContent=!selected?'點一棟建築開始':top?top.text+(fresh.length>1?`，另 ${fresh.length-1} 項`:''):
    moved(poses.get(selected))?'沒有新的衝突':'拖曳搬移，拉 ↻ 轉向';
  $('hint').dataset.level=top?.level||'';
  const n=[...poses.values()].filter(moved).length;
  $('count').textContent=n;$('count').toggleAttribute('data-some',n>0);
}
export function setPose(id,{x,z,turn}){
  const unit=world.units.get(id),[l,r,n,s]=world.data.extent,[a,b]=unit.pivot;
  const pose={x:fine(clamp(x,l-a,r-a)),z:fine(clamp(z,n-b,s-b)),turn:tidy(wrap(turn+180)-180)};
  if(moved(pose))poses.set(id,pose);else poses.delete(id);
  refresh();
}
function refresh(){
  assess();draw();
  if(tab==='info')showInfo();
  if(tab==='export')showExport();
}
const levels={approval:['需核准','approval-row'],error:['衝突','error'],warn:['注意','warn'],note:['備註','note']};
const rows=list=>el('ul',{className:'findings'},...list.map(i=>
  el('li',{className:levels[i.level][1]},el('b',{textContent:levels[i.level][0]}),el('span',{textContent:i.text}))));
const pair=(k,v)=>el('div',{},el('dt',{textContent:k}),el('dd',{},v));
const coordinate=([x,z])=>`X ${x.toFixed(2)}、Z ${z.toFixed(2)}`;

let shown='';
function showInfo(){
  const box=$('info'),e=entry(shown),unit=e&&unitOf(e.id);
  if(!e){delete box.dataset.id;box.replaceChildren(el('p',{className:'plain',textContent:'在地圖上點一棟建築，或從「地點」選一個。'}));return;}
  const pose=unit?poseOf(unit.id):still;
  // Keep the same inputs while dragging or typing, so focus is never lost.
  if(box.dataset.id!==e.id){
    box.dataset.id=e.id;box.scrollTop=0;
    const pr=unit?.pr&&`https://github.com/huangchiwei05180518-arch/learning-lab-explore/pull/${unit.pr}`;
    box.replaceChildren(el('h2',{textContent:e.name}),
      el('div',{className:'tags'},el('span',{className:unit&&!unit.open?'building':'',textContent:e.status}),el('span',{textContent:e.group})),
      e.anchor||unit?.anchor?el('p',{className:'approval',textContent:'主路線錨點，搬移需特別核准'}):'',
      el('dl',{id:'facts'}));
    if(unit){
      const field=(id,label,step,read)=>el('label',{},label,el('input',{id,type:'number',step,inputMode:'decimal',
        oninput(){if(this.value!==''&&Number.isFinite(this.valueAsNumber))read(this.valueAsNumber);},
        onblur(){this.value='';showInfo();}}));
      const key=(id,text,run)=>el('button',{id,type:'button',textContent:text,onclick:run});
      const shift=change=>setPose(unit.id,{...poseOf(unit.id),...change});
      box.append(el('h3',{textContent:unit.id===e.id?'搬移':'搬移'+unit.name}),
        unit.id===e.id?'':el('p',{className:'plain',textContent:`${e.name}在${unit.name}裡，兩處一起搬。`}),
        el('div',{className:'fields'},field('at-x','中心 X','.1',v=>shift({x:v-unit.pivot[0]})),
          field('at-z','中心 Z','.1',v=>shift({z:v-unit.pivot[1]})),
          field('at-turn','朝向°','1',v=>shift({turn:v-unit.azimuth}))),
        el('div',{className:'keys'},key('left','↺ 15°',()=>shift({turn:poseOf(unit.id).turn-15})),
          key('right','↻ 15°',()=>shift({turn:poseOf(unit.id).turn+15})),key('restore','回原位',()=>setPose(unit.id,still))),
        el('div',{id:'findings'}));
    }else box.append(el('p',{className:'plain',textContent:e.eco?'這是棲地觀察點，沒有建築可以搬。':'這裡是露天廣場，沒有建築可以搬。'}));
    box.append(el('p',{className:'plain'},pr?el('a',{href:pr,textContent:'看施工中的 PR #'+unit.pr}):
      e.href?el('a',{href:e.href,textContent:'到島上看'+e.name}):'從北側步道走得到，地圖沒有單獨入口。'));
  }
  const facts=[pair('ID',e.id)];
  if(unit){
    const at=place(unit,pose),go=moved(pose);
    facts.push(pair('占地',`${unit.area.toFixed(1)} m²（外框 ${unit.size.map(v=>v.toFixed(1)).join(' × ')} m）`),
      pair(go?'原中心':'中心',coordinate(unit.pivot)),go?pair('新中心',coordinate(at(unit.pivot))):'',
      pair('入口落點',coordinate(at(e.point))),pair('朝向',`${tidy(wrap(unit.azimuth+pose.turn))}°`));
    const values={'at-x':at(unit.pivot)[0],'at-z':at(unit.pivot)[1],'at-turn':wrap(unit.azimuth+pose.turn)};
    for(const [id,v] of Object.entries(values))if(document.activeElement!==$(id)||$(id).value==='')$(id).value=Number(v.toFixed(2));
    $('restore').disabled=!go;
    const fresh=findings.filter(i=>!i.existing),old=findings.filter(i=>i.existing),open=$('findings').querySelector('details')?.open;
    $('findings').replaceChildren(el('h3',{textContent:'檢查結果'}),
      fresh.length?rows(fresh):el('p',{className:'clear',textContent:go?'沒有新的衝突。':'還沒搬動。'}),
      old.length?el('details',{open:!!open},el('summary',{textContent:`搬移前就有的 ${old.length} 項`}),rows(old)):'');
  }else facts.push(pair('座標',coordinate(e.point)));
  $('facts').replaceChildren(...facts.filter(Boolean));
}
function showExport(){
  const box=$('export'),p=proposal(world,poses,{sha256,created:new Date().toISOString()});
  if(!p.changes.length){
    box.replaceChildren(el('h2',{textContent:'還沒有變更'}),
      el('p',{className:'plain',textContent:'拖曳建築後，這裡會列出座標變更與警告。重新整理頁面會清空，請先複製。'}));
    return;
  }
  const text=format==='json'?JSON.stringify(p,null,2)+'\n':describe(p);
  const pick=(kind,label)=>el('button',{type:'button',id:'as-'+kind,textContent:label,ariaPressed:String(format===kind),
    onclick(){format=kind;showExport();$('as-'+kind).focus();}});
  box.replaceChildren(el('h2',{textContent:`${p.changes.length} 棟變更`}),
    el('p',{className:'plain',textContent:'複製後貼給施工的人。重新整理頁面會清空。'}),
    el('div',{className:'changes'},...p.changes.map(c=>{
      const fresh=c.warnings.filter(w=>!w.existing),bad=fresh.filter(w=>w.level==='error').length;
      const turn=c.delta.clockwise?`，轉 ${c.delta.clockwise}°`:'';
      return el('button',{type:'button',onclick(){choose(c.id,{focus:true});}},c.name,
        el('small',{textContent:`(${c.from.x}, ${c.from.z}) → (${c.to.x}, ${c.to.z})${turn}`}),
        c.anchor?el('small',{textContent:'主路線錨點，需特別核准'}):'',
        bad?el('small',{className:'bad',textContent:`${bad} 項衝突`}):'');
    })),
    el('div',{className:'keys'},pick('text','文字'),pick('json','JSON'),
      el('button',{type:'button',id:'copy',className:'main',textContent:'複製',onclick:copy})),
    el('textarea',{id:'output',readOnly:true,value:text,ariaLabel:'提案內容',spellcheck:false}),
    el('div',{className:'keys'},el('button',{type:'button',id:'reset',textContent:'全部回原位',
      onclick(){if(confirm('清除全部變更，所有建築回原位？')){poses.clear();refresh();}}})));
}
async function copy(){
  const out=$('output');
  let done=false;
  try{await navigator.clipboard.writeText(out.value);done=true;}
  catch{out.focus();out.select();done=document.execCommand('copy');}
  $('copy').textContent=done?'已複製':'請長按內容自行複製';
  $('notice').textContent=$('copy').textContent;
}

// Panel
function open(name){
  tab=name;
  for(const id of ['list','info','export']){
    $(id).hidden=id!==name;
    $('tab-'+id).setAttribute('aria-selected',String(id===name));
    $('tab-'+id).tabIndex=id===name?0:-1;
  }
  if(name==='info')showInfo();
  if(name==='export')showExport();
}
function list(){
  const q=$('query').value.trim().toLowerCase(),groups=new Map();
  for(const e of world.entries){
    if(q&&![e.id,e.name,...e.aliases].some(t=>t.toLowerCase().includes(q)))continue;
    if(!groups.has(e.group))groups.set(e.group,[]);
    groups.get(e.group).push(e);
  }
  const found=[...groups.values()].flat().length;
  $('total').textContent=q?`找到 ${found} 處`:`${world.count} 處入口，${world.entries.length-world.count} 處支線建築`;
  $('rows').replaceChildren(...[...groups].flatMap(([name,items])=>[el('h2',{textContent:name}),...items.map(e=>{
    const note=e.anchor?'主路線錨點':e.unit&&!unitOf(e.id).open?'施工中':!e.unit?(e.eco?'觀察點':''):e.unit===e.id?'':'在'+unitOf(e.id).name;
    const row=el('button',{type:'button',onclick(){choose(e.id,{focus:true});}},e.name,el('small',{textContent:note}));
    row.dataset.id=e.id;row.setAttribute('aria-current',String(e.id===shown));
    return row;
  })]));
}
export function choose(id,{focus=false}={}){
  shown=id;selected=id?entry(id).unit||'':'';
  assess();list();
  if(id)open('info');else if(tab==='info')showInfo();
  const unit=world.units.get(selected);
  if(id&&focus){
    const e=entry(id);
    if(unit){
      const at=place(unit,poseOf(unit.id)),[l,r,n,s]=frame(unit.solids.flat().map(at)),m=Math.max(10,(r-l)*.4);
      fit([l-m,r+m,n-m,s+m]);
    }else fit([e.point[0]-20,e.point[0]+20,e.point[1]-20,e.point[1]+20]);
  }else draw();
}

// Pointer. A finger pans until a building is selected, so that moving around
// the map never drags a venue by accident. A mouse can pick up at once.
const inPoly=([x,z],p)=>p.reduce((hit,[a,b],i)=>{
  const [c,d]=p[(i+1)%p.length];
  return (b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a?!hit:hit;
},false);
function under(x,y,reach){
  const p=toWorld(x,y),units=[...world.units.values()].sort((a,b)=>(b.id===selected)-(a.id===selected));
  const over=units.find(u=>{const at=place(u,poseOf(u.id));return u.solids.some(s=>inPoly(p,s.map(at)));});
  if(over)return over.id;
  let best=reach,id='';
  for(const e of world.entries){
    const u=world.units.get(e.unit),whole=world.units.has(e.id);
    const [a,b]=toScreen(u?place(u,poseOf(u.id))(whole?u.pivot:e.point):e.point),d=Math.hypot(a-x,b-y)-(e.unit===selected&&whole?6:0);
    if(d<best){best=d;id=e.id;}
  }
  return id;
}
const pointers=new Map();
let act=null;
const spot=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.x,e.clientY-r.y];};
const angle=([x,y],h)=>Math.atan2(y-h.y,x-h.x)*180/Math.PI;
function abandon(){
  if(act?.moved&&(act.kind==='move'||act.kind==='turn'))setPose(act.id,act.from);
  act=null;turning=false;
  draw();
}
canvas.addEventListener('pointerdown',e=>{
  if(!world||e.button>0)return;
  canvas.setPointerCapture(e.pointerId);
  const at=spot(e);
  pointers.set(e.pointerId,at);
  if(pointers.size===2){
    abandon();
    const [[a,b],[c,d]]=pointers.values();
    act={kind:'pinch',size:Math.hypot(a-c,b-d),mid:[(a+c)/2,(b+d)/2]};
    return;
  }
  if(pointers.size>2)return;
  const h=handle(),touch=e.pointerType==='touch';
  if(h&&Math.hypot(at[0]-h.hx,at[1]-h.hy)<(touch?24:16)){
    turning=true;act={kind:'turn',id:selected,from:poseOf(selected),start:angle(at,h),at};
    draw();return;
  }
  const id=under(...at,touch?24:12),unit=world.units.has(id)?id:'';
  act={kind:unit&&(!touch||unit===selected)?'move':'pan',id,from:unit?poseOf(unit):null,at,last:at};
});
canvas.addEventListener('pointermove',e=>{
  const at=spot(e);
  if(!pointers.has(e.pointerId)){
    if(!world)return;
    const h=handle(),id=under(...at,12);
    canvas.dataset.over=h&&Math.hypot(at[0]-h.hx,at[1]-h.hy)<16?'turn':world.units.has(id)?'unit':'';
    return;
  }
  pointers.set(e.pointerId,at);
  if(!act)return;
  if(act.kind==='pinch'){
    if(pointers.size<2)return;
    const [[a,b],[c,d]]=pointers.values(),size=Math.hypot(a-c,b-d),mid=[(a+c)/2,(b+d)/2];
    view.x-=(mid[0]-act.mid[0])/view.s;view.z-=(mid[1]-act.mid[1])/view.s;
    zoom(size/act.size,...mid);
    act.size=size;act.mid=mid;
    return;
  }
  if(!act.moved&&Math.hypot(at[0]-act.at[0],at[1]-act.at[1])<5)return;
  if(!act.moved){
    act.moved=true;
    if(act.kind==='move'&&shown!==act.id)choose(act.id);
  }
  if(act.kind==='pan'){
    view.x-=(at[0]-act.last[0])/view.s;view.z-=(at[1]-act.last[1])/view.s;
    act.last=at;draw();
  }else if(act.kind==='move'){
    setPose(act.id,{...act.from,x:tidy(act.from.x+(at[0]-act.at[0])/view.s),z:tidy(act.from.z+(at[1]-act.at[1])/view.s)});
  }else setPose(act.id,{...act.from,turn:Math.round((act.from.turn+angle(at,handle())-act.start)/5)*5});
});
function release(e){
  if(!pointers.delete(e.pointerId))return;
  if(e.type==='pointercancel')return abandon();
  if(act?.kind==='pinch'){if(!pointers.size)act=null;return;}
  if(act&&!act.moved&&act.kind!=='turn')choose(act.id);
  else if(act?.moved&&act.kind!=='pan'){
    const bad=findings.filter(i=>i.level==='error'&&!i.existing).length;
    $('notice').textContent=`${world.units.get(act.id).name}已移動，${bad?bad+' 項衝突':'沒有新的衝突'}`;
  }
  act=null;turning=false;draw();
}
canvas.addEventListener('pointerup',release);
canvas.addEventListener('pointercancel',release);
canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  if(world)zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0025),...spot(e));
},{passive:false});
canvas.addEventListener('keydown',e=>{
  if(!world||e.ctrlKey||e.metaKey||e.altKey)return;
  const way={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(way){
    if(selected){
      const step=e.shiftKey?1:.1,p=poseOf(selected);
      setPose(selected,{...p,x:p.x+way[0]*step,z:p.z+way[1]*step});
    }else{view.x+=way[0]*50/view.s;view.z+=way[1]*50/view.s;draw();}
  }else if(e.key==='+'||e.key==='=')zoom(1.3);
  else if(e.key==='-')zoom(1/1.3);
  else if(e.key==='Home')overview();
  else if(e.key==='Escape'){if(act)abandon();else choose('');}
  else return;
  e.preventDefault();
});
$('zoom-in').onclick=()=>zoom(1.5);
$('zoom-out').onclick=()=>zoom(1/1.5);
$('zoom-all').onclick=()=>overview();
$('query').oninput=()=>list();
const tabs=['list','info','export'];
for(const id of tabs){
  $('tab-'+id).onclick=()=>world&&open(id);
  $('tab-'+id).onkeydown=e=>{
    const step={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!step||!world)return;
    const next=tabs[(tabs.indexOf(id)+step+3)%3];
    open(next);$('tab-'+next).focus();
  };
}
addEventListener('beforeunload',e=>{if([...poses.values()].some(moved))e.preventDefault();});

new ResizeObserver(([{contentRect:r}])=>{
  const first=!view.w,dpr=Math.min(2,devicePixelRatio||1);
  view.w=r.width;view.h=r.height;
  canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);
  if(world)first?overview():paint();
}).observe(canvas);

// Ask for a fresh copy each time. A proposal against an old plan is misleading.
async function start(){
  $('loading').hidden=false;$('retry').hidden=true;
  $('loading').firstElementChild.textContent='讀取總平面圖…';
  try{
    const reply=await fetch('island-plan.html',{cache:'no-cache'});
    if(!reply.ok)throw new Error(reply.status);
    const {text,data}=readSurvey(await reply.text());
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    sha256=[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');
    world=createWorld(data);
  }catch(error){
    console.error(error);
    $('loading').firstElementChild.textContent='讀不到總平面圖，請檢查網路後再試。';
    $('retry').hidden=false;
    return;
  }
  $('loading').hidden=true;
  list();choose('');
  if(view.w)overview();
  document.documentElement.dataset.ready='';
}
$('retry').onclick=start;
start();
