// Layout proposals over the surveyed plan. Every outline, entrance, road and
// path comes from the survey inside island-plan.html. This file holds only
// the questions to ask about a move, never a copy of a building or address.

// Half extents of the swept vehicles and the widths used for warnings, in
// island metres. checks/island/workshop.mjs compares the vehicles with the game.
export const sizes={
  train:[5.123,1.251],bus:[1.357,.715],
  passage:1.6,doorway:.8,body:.28,vehicle:.3,slope:1
};
// Work that has a parcel in the plan but is not open yet. The entry reads as
// open by itself once the survey carries the finished building.
const construction=[{lot:'D',id:'post-office',name:'島嶼郵局',pr:93,built:z01=>z01.postOffice}];

const rad=Math.PI/180;
const near=(v,n=2)=>Number(v.toFixed(n));
export const wrap=a=>((a%360)+360)%360;
export const frame=points=>{
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
  return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)];
};
const rect=([l,n,r,s])=>[[l,n],[r,n],[r,s],[l,s]];
// X points east and Z south, so a positive angle turns clockwise on the map.
export function spin([x,z],degrees,[u,v]=[0,0]){
  const c=Math.cos(degrees*rad),s=Math.sin(degrees*rad);
  return [u+(x-u)*c-(z-v)*s,v+(x-u)*s+(z-v)*c];
}
const signed=p=>p.reduce((n,[x,z],i)=>{
  const [u,v]=p[(i+1)%p.length];
  return n+x*v-u*z;
},0)/2;
function clip(poly,a,b,side){
  const at=([x,z])=>side*((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]));
  const out=[];
  poly.forEach((p,i)=>{
    const q=poly[(i+1)%poly.length],m=at(p),n=at(q);
    if(m>=0)out.push(p);
    if(m*n<0)out.push([p[0]+(q[0]-p[0])*m/(m-n),p[1]+(q[1]-p[1])*m/(m-n)]);
  });
  return out;
}
// Floor area once, where desks, beds and wings lie over another part.
export function area(polys){
  let total=0;
  const done=[];
  for(const poly of polys){
    let pieces=[poly];
    for(const cut of done){
      const side=Math.sign(signed(cut));
      pieces=pieces.flatMap(piece=>{
        const out=[];
        for(let i=0;i<cut.length&&piece.length>2;i++){
          const a=cut[i],b=cut[(i+1)%cut.length];
          out.push(clip(piece,a,b,-side));
          piece=clip(piece,a,b,side);
        }
        return out.filter(p=>p.length>2&&Math.abs(signed(p))>1e-7);
      });
    }
    total+=pieces.reduce((n,p)=>n+Math.abs(signed(p)),0);
    done.push(poly);
  }
  return total;
}
function toSegment([x,z],[a,b],[c,d]){
  const u=c-a,v=d-b,n=u*u+v*v;
  const t=n?Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/n)):0;
  return Math.hypot(x-a-t*u,z-b-t*v);
}
const edges=p=>p.length<3?p.slice(1).map((q,i)=>[p[i],q]):p.map((q,i)=>[q,p[(i+1)%p.length]]);
// Distance between two convex outlines, or minus the depth of the overlap.
// A point or a segment of a path is a valid, flat outline.
export function gap(a,b){
  let apart=-Infinity;
  for(const p of [a,b])for(const [[x,z],[u,v]] of edges(p)){
    const n=Math.hypot(u-x,v-z);
    if(!n)continue;
    const on=([i,k])=>(i*(v-z)-k*(u-x))/n;
    const A=a.map(on),B=b.map(on);
    apart=Math.max(apart,Math.min(...A)-Math.max(...B),Math.min(...B)-Math.max(...A));
  }
  if(apart<=0)return apart;
  let best=Infinity;
  for(const [p,q] of [[a,b],[b,a]])for(const point of p)
    for(const [m,n] of q.length>1?edges(q):[[q[0],q[0]]])best=Math.min(best,toSegment(point,m,n));
  return best;
}
const inside=([x,z],poly)=>{
  let hit=false;
  for(const [[a,b],[c,d]] of edges(poly))if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  return hit;
};

export function readSurvey(html){
  const text=html.split('id="survey">')[1]?.split('</script>')[0];
  if(!text)throw new Error('No survey in island-plan.html');
  return {text,data:JSON.parse(text)};
}

// One unit moves as a whole: a venue with its wings, yards and doors, and any
// other destination that lives inside the same building.
export function createWorld(data){
  const units=new Map(),entries=[];
  const anchors=new Set(data.z01.anchors);
  const ground=data.parts.filter(p=>p.layer==='ground');
  const named=new Map(data.entries.map(p=>[p.id,p]));
  function unit(id,name,parts,extra){
    const firm=parts.filter(p=>p.type!=='cover'),solids=(firm.length?firm:parts).map(p=>p.poly);
    const azimuth=extra.azimuth||0;
    const [l,r,n,s]=frame(solids.flat().map(p=>spin(p,-azimuth)));
    const u={id,name,parts,solids,zones:[],doors:[],members:[],anchor:anchors.has(id),open:true,...extra,azimuth,
      pivot:spin([(l+r)/2,(n+s)/2],azimuth),size:[r-l,s-n],area:area(solids)};
    u.zones.push(...data.zones.filter(z=>z.id===id));
    u.doors.push(...data.doors.filter(d=>d.id===id).map(d=>d.edge));
    units.set(id,u);
    return u;
  }
  for(const p of data.entries){
    const parts=ground.filter(q=>q.id===p.id);
    if(parts.length)unit(p.id,p.name,parts,{azimuth:p.heading,owner:p.owner,parent:p.parent,group:p.group,entry:p.point});
  }
  for(const p of data.entries){
    const home=units.get(p.id)||(p.owner&&[...units.values()].find(u=>u.owner===p.owner));
    home?.members.push(p.id);
    entries.push({id:p.id,name:p.name,group:p.group,point:p.point,href:p.href,aliases:p.aliases,eco:p.eco,
      anchor:anchors.has(p.id),unit:home?.id,status:'已開放'});
  }
  // A side door with its own address is a destination, not another building.
  for(const {id,access,label} of data.doors)if(access){
    units.get(id).members.push(access.id);
    entries.push({id:access.id,name:label,group:named.get(id).group,point:access.landing,href:access.href,
      aliases:access.aliases,unit:id,status:'已開放'});
  }
  const count=entries.length;
  const branch=(id,name,lot,entry,extra={})=>{
    const poly=rect(data.z01.lots[lot]);
    unit(id,name,[{id,poly,layer:'ground',label:'',type:'building'}],{entry,lot,group:'支線建築',...extra});
    units.get(id).members.push(id);
    entries.push({id,name,group:'支線建築',point:entry,aliases:[],unit:id,status:'已開放・支線',...extra});
  };
  const {tower,lots}=data.z01;
  branch(tower.id,tower.name,'W',[tower.axis,tower.entrance]);
  for(const c of construction){
    const [l,,r,s]=lots[c.lot],built=c.built(data.z01);
    branch(c.id,built?.name||c.name,c.lot,[(l+r)/2,s],built?{}:{open:false,pr:c.pr,status:'施工中・PR #'+c.pr});
  }
  const body=([x,z],angle,[long,wide])=>[[-long,-wide],[long,-wide],[long,wide],[-long,wide]]
    .map(([a,b])=>spin([x+a,z+b],angle,[x,z]));
  const ride=(line,half)=>line.map((p,i)=>{
    const [a,b]=[line[Math.max(0,i-1)],line[Math.min(line.length-1,i+1)]];
    return body(p,Math.atan2(b[1]-a[1],b[0]-a[0])/rad,half);
  });
  const middle=line=>line.flatMap((p,i)=>i?[[(p[0]+line[i-1][0])/2,(p[1]+line[i-1][1])/2],p]:[p]);
  const rescue=[...data.z01.red,...data.z01.back].filter((p,i)=>i%2===0).flatMap(([x,z,yaw])=>
    data.z01.body.map(([w,a,b])=>[[-w,a],[w,a],[w,b],[-w,b]].map(([m,n])=>
      [x+m*Math.cos(yaw)+n*Math.sin(yaw),z-m*Math.sin(yaw)+n*Math.cos(yaw)])));
  const world={data,units,entries,count,anchors,names:new Map(entries.map(e=>[e.id,e.name])),
    lanes:[['rail','列車',ride(middle(data.transit.track),sizes.train)],
      ['bus','接駁車',data.transit.bus.flatMap(line=>ride(line,sizes.bus))],['rescue','救護車藍線',rescue]]
      .map(([code,name,polys])=>({code,name,polys:polys.map(poly=>({poly,box:frame(poly)}))}))};
  world.base=new Map([...units.keys()].map(id=>[id,new Map(measure(world,id,new Map()).map(i=>[i.key,i.gap]))]));
  return world;
}

export const still={x:0,z:0,turn:0};
export const moved=p=>!!p&&(p.x!==0||p.z!==0||p.turn!==0);
export const place=(unit,pose=still)=>([x,z])=>{
  const [a,b]=spin([x,z],pose.turn,unit.pivot);
  return [a+pose.x,b+pose.z];
};
const back=(unit,pose=still)=>([x,z])=>spin([x-pose.x,z-pose.z],-pose.turn,unit.pivot);
const setting=(unit,pose)=>{
  const at=place(unit,pose),solids=unit.solids.map(p=>p.map(at));
  return {solids,zones:unit.zones.map(z=>({kind:z.kind,poly:z.poly.map(at)})),box:frame(solids.flat()),
    openings:[[at(unit.entry)],...unit.doors.map(d=>d.map(at))]};
};
const far=(a,b,d)=>a[0]-b[1]>d||b[0]-a[1]>d||a[2]-b[3]>d||b[2]-a[3]>d;
function closest(solids,box,polys,reach){
  let best=Infinity;
  for(const poly of polys)if(!far(box,frame(poly),reach))for(const s of solids)best=Math.min(best,gap(s,poly));
  return best;
}
function shoreline(data,z){
  const {coast}=data,i=Math.min(coast.length-1,Math.max(0,z-coast[0][1])),a=Math.floor(i),b=Math.ceil(i);
  return coast[a][0]+(coast[b][0]-coast[a][0])*(i-a);
}
function heights(data){
  if(!data.relief){
    const t=data.fields.terrain,values=t.delta.slice();
    for(let i=0;i<values.length;i++)if(i%t.cols)values[i]+=values[i-1];
    Object.defineProperty(data,'relief',{value:([x,z])=>{
      const i=Math.floor(x-t.left),j=Math.floor(z-t.north);
      return i<0||j<0||i>=t.cols||j>=t.rows?0:values[j*t.cols+i]/10;
    }});
  }
  return data.relief;
}
const samples=solids=>solids.flatMap(p=>edges(p).flatMap(([[a,b],[c,d]])=>{
  const n=Math.ceil(Math.hypot(c-a,d-b)*2);
  return Array.from({length:n},(_,i)=>[a+(c-a)*i/n,b+(d-b)*i/n]);
}));

const depth=(p,shapes)=>Math.min(...shapes.map(s=>
  s.length>2?gap([p],s):toSegment(p,s[0],s[1]||s[0])));
const along=(shape,step)=>shape.length<2?shape:[...edges(shape).flatMap(([[a,b],[c,d]])=>{
  const n=Math.ceil(Math.hypot(c-a,d-b)/step);
  return Array.from({length:n},(_,i)=>[a+(c-a)*i/n,b+(d-b)*i/n]);
}),shape.at(-1)];
const same=.01;
// The three ways to ask whether a conflict was there before the move, each at
// its own place. A matching depth somewhere else is another conflict.
// Ground: nothing may be covered that the unit did not cover at home.
const covered=(points,home,undo)=>points.every(p=>depth(undo(p),home)<same);
function pressed(mine,home,targets,undo=p=>p){
  return targets.every(t=>mine.every(shape=>{
    const side=Math.sign(signed(t));
    let piece=shape;
    for(const [a,b] of edges(t))if(piece.length>2)piece=clip(piece,a,b,side);
    return piece.length<3||Math.abs(signed(piece))<1e-7||covered(along(piece,.25),home,undo);
  }));
}
// Clearance: no point of the neighbour may have come closer than it was.
function cleared(mine,home,targets,reach,undo=p=>p){
  const box=frame(mine.flat());
  const spots=targets.filter(t=>!far(box,frame(t),reach)).flatMap(t=>along(t,.1)).map(p=>[p,depth(p,mine)]);
  const limit=Math.max(reach,Math.min(...spots.map(s=>s[1]))+1e-9);
  return spots.every(([p,d])=>d>=limit||d>=depth(undo(p),home)-same);
}
// Vehicles: no position along the route may be hit harder than it was.
const passed=(mine,home,polys)=>polys.every(({poly,box})=>{
  if(far(box,frame(mine.flat()),sizes.vehicle))return true;
  const reach=shapes=>Math.min(...shapes.map(s=>gap(s,poly))),now=reach(mine);
  return now>=sizes.vehicle||now>=reach(home)-same;
});

// Raw findings for one unit. Each has a stable key, a signed measure and a test
// of its place, so a condition that was already there can be told from one the
// move created.
function measure(world,id,poses){
  const {data,units}=world,unit=units.get(id),own=setting(unit,poses.get(id)),list=[];
  const {solids,box}=own,home=setting(unit);
  const found=(code,level,who,value,known)=>list.push({key:code+':'+who,code,level,who:String(who),gap:value,known});
  for(const other of units.values()){
    if(other.id===id)continue;
    const there=setting(other,poses.get(other.id)),undo=back(other,poses.get(other.id));
    const between=closest(solids,box,there.solids,sizes.passage);
    if(between<-1e-6)found('overlap','error',other.id,between,()=>pressed(solids,home.solids,there.solids,undo));
    else if(between<sizes.passage)found('narrow','warn',other.id,between,
      ()=>cleared(solids,home.solids,there.solids,sizes.passage,undo));
    const doorway=(code,mine,holes,known)=>{
      const room=closest(mine,frame(mine.flat()),holes,sizes.doorway);
      if(room<sizes.doorway)found(code,room<sizes.body?'error':'warn',other.id,room,known);
    };
    doorway('door',solids,there.openings,()=>cleared(solids,home.solids,there.openings,sizes.doorway,undo));
    doorway('exit',there.solids,own.openings,()=>cleared(own.openings,home.openings,there.solids,sizes.doorway,undo));
    const yard=(code,mine,before,ground)=>{
      const sunk=closest(mine,frame(mine.flat()),ground,0);
      if(sunk<-1e-6)found(code,'warn',other.id,sunk,()=>pressed(mine,before,ground,undo));
    };
    const plots=u=>u.zones.map(z=>z.poly);
    yard('yard',solids,home.solids,plots(there));
    if(own.zones.length)yard('apron',plots(own),plots(home),there.solids);
  }
  const road=closest(solids,box,data.street,0);
  if(road<-1e-6)found('road','error','street',road,()=>pressed(solids,home.solids,data.street));
  for(const lane of world.lanes){
    let best=Infinity;
    for(const {poly,box:b} of lane.polys)if(!far(box,b,sizes.vehicle))for(const s of solids)best=Math.min(best,gap(s,poly));
    if(best<sizes.vehicle)found(lane.code,best<0?'error':'warn',lane.name,best,()=>passed(solids,home.solids,lane.polys));
  }
  for(const [tag,lot] of Object.entries(data.z01.lots)){
    const holder=[...units.values()].find(u=>u.lot===tag);
    if(holder?.id===id||holder&&!moved(poses.get(holder.id)))continue;
    const sunk=closest(solids,box,[rect(lot)],0);
    if(sunk<-1e-6)found('lot','warn',tag,sunk,()=>pressed(solids,home.solids,[rect(lot)]));
  }
  const parts=points=>points.slice(1).map((p,i)=>[points[i],p]);
  const line=(points,reach)=>closest(solids,box,parts(points),reach);
  const open=(points,reach)=>()=>cleared(solids,home.solids,parts(points),reach);
  for(const link of data.links){
    if(unit.members.includes(link.from)||unit.members.includes(link.to))continue;
    const room=line(link.line,sizes.body);
    if(room<sizes.body)found('link','error',link.from+'/'+link.to,room,open(link.line,sizes.body));
  }
  for(const [i,path] of data.paths.entries()){
    const room=line(path,sizes.doorway);
    if(room<sizes.doorway)found('path',room<sizes.body?'error':'warn',i,room,open(path,sizes.doorway));
  }
  for(const [i,p] of data.paving.entries()){
    const sunk=closest(solids,box,[p],0);
    if(sunk<-1e-6)found('paving','warn',i,sunk,()=>pressed(solids,home.solids,[p]));
  }
  const points=samples(solids);
  const wet=[...points.filter(p=>p[0]>shoreline(data,p[1])||inside(p,data.river)||inside(p,data.pond)),
    ...[...data.river,...data.pond].filter(p=>solids.some(s=>inside(p,s)))];
  if(wet.length)found('water','error','water',-wet.length,()=>covered(wet,home.solids,p=>p));
  const level=points.map(heights(data)),rise=Math.max(...level)-Math.min(...level);
  if(rise>sizes.slope)found('slope','warn','ground',-rise,()=>covered(points,home.solids,p=>p));
  return list;
}

const meters=v=>near(Math.abs(v)).toFixed(2)+' m';
const phrases={
  overlap:(n,g)=>`與${n}重疊，最深 ${meters(g)}`,
  narrow:(n,g)=>`與${n}只隔 ${meters(g)}，通道至少要 ${sizes.passage} m`,
  door:(n,g)=>g<sizes.body?`擋住${n}的入口`:`${n}入口前只剩 ${meters(g)}`,
  exit:(n,g)=>g<sizes.body?`自己的入口被${n}擋住`:`自己的入口離${n}只剩 ${meters(g)}`,
  yard:n=>`壓到${n}的戶外場地`,
  apron:n=>`自己的戶外場地蓋到${n}`,
  road:()=>'壓到車道',
  lane:(n,g)=>g<0?`擋到${n}的行進範圍，深 ${meters(g)}`:`離${n}車身只有 ${meters(g)}`,
  lot:n=>`占用 Z01 預留用地 ${n}`,
  water:()=>'落在水域或海岸線外',
  slope:(n,g)=>`占地範圍內地面高低差 ${near(Math.abs(g),1)} m`
};
const order={approval:0,error:1,warn:2,note:3};

// Everything a reviewer needs to read about one unit at its current pose.
export function inspect(world,id,poses){
  const unit=world.units.get(id),pose=poses.get(id),base=world.base.get(id),name=i=>world.names.get(i)||i;
  const list=[],groups={link:[],path:[],paving:[]};
  for(const item of measure(world,id,poses)){
    const before=base.get(item.key),existing=before!==undefined&&item.gap>=before-same&&item.known();
    if(groups[item.code]){if(!existing)groups[item.code].push(item);continue;}
    const lane=world.lanes.some(l=>l.code===item.code),known=world.units.has(item.who);
    list.push({code:item.code,level:item.level,with:known?[item.who]:[],gap:near(item.gap),existing,
      text:(lane?phrases.lane:phrases[item.code])(known?name(item.who):item.who,item.gap)});
  }
  const add=(code,level,text,who=[])=>list.push({code,level,with:who,existing:false,text});
  if(groups.link.length){
    const pairs=groups.link.map(i=>i.who.split('/').map(name).join('—'));
    add('link','error',`擋住 ${pairs.length} 條步行連線：${pairs.slice(0,3).join('、')}${pairs.length>3?' 等':''}`,
      [...new Set(groups.link.flatMap(i=>i.who.split('/')))]);
  }
  if(groups.path.length){
    const tight=Math.min(...groups.path.map(i=>i.gap));
    add('path',tight<sizes.body?'error':'warn',tight<sizes.body?'擋住步道':`離步道中線只剩 ${meters(tight)}`);
  }
  if(groups.paving.length)add('paving','warn','壓到人行鋪面或站前廣場');
  if(moved(pose)){
    if(unit.anchor)add('anchor','approval','主路線錨點，搬移需特別核准');
    const links=world.data.links.filter(l=>unit.members.includes(l.from)!==unit.members.includes(l.to)).length;
    if(links)add('reconnect','note',`入口移動後，${links} 條步行連線要重接`);
    const guests=unit.members.filter(i=>i!==id);
    if(guests.length)add('together','note',`${guests.map(name).join('、')}會一起搬`,guests);
    const nested=[...world.units.values()].filter(u=>u.parent&&u.parent===unit.owner);
    if(nested.length)add('nested','note',`程式裡${nested.map(u=>u.name).join('、')}以這棟為基準，改座標時會一起移動`,nested.map(u=>u.id));
    if(unit.group==='交通與轉乘')add('transit','note','交通站點，月台、軌道、站牌或船席要一起改');
  }
  return list.sort((a,b)=>a.existing-b.existing||order[a.level]-order[b.level]);
}

export function change(world,id,poses){
  const unit=world.units.get(id),pose=poses.get(id),at=place(unit,pose);
  const spot=(p,turn)=>({x:near(p[0]),z:near(p[1]),azimuth:near(wrap(turn),1)});
  const pair=p=>({x:near(p[0]),z:near(p[1])});
  return {id,name:unit.name,status:world.entries.find(e=>e.id===id).status,anchor:unit.anchor,
    includes:unit.members.filter(i=>i!==id).map(i=>({id:i,name:world.names.get(i)})),
    area:near(unit.area,1),size:unit.size.map(v=>near(v,1)),
    from:{...spot(unit.pivot,unit.azimuth),entrance:pair(unit.entry)},
    to:{...spot(at(unit.pivot),unit.azimuth+pose.turn),entrance:pair(at(unit.entry))},
    delta:{x:near(pose.x),z:near(pose.z),clockwise:near(pose.turn,1)},
    warnings:inspect(world,id,poses)};
}
export function proposal(world,poses,{sha256,created}){
  return {kind:'knowledge-island-building-proposal',version:1,created,
    basis:{source:'island-plan.html',rules:world.data.version,sha256},
    note:'只是提案，不會改動正式站。座標為島上公尺，X 向東、Z 向南，朝向從正北順時針。from 與 to 是占地中心。',
    changes:[...poses].filter(([,p])=>moved(p)).map(([id])=>change(world,id,poses))};
}
const tags={approval:'需核准',error:'衝突',warn:'注意',note:'備註'};
export function describe(p){
  const way=(v,a,b)=>v?`往${v>0?a:b} ${Math.abs(v)} m`:'';
  const lines=['知識島嶼建築搬移提案',
    `基準：總平面圖，配置規則 v${p.basis.rules}，資料指紋 ${p.basis.sha256.slice(0,12)}`,
    `產生時間：${p.created}`,'只是提案，不會改動正式站。座標為島上公尺，X 向東、Z 向南。',`共 ${p.changes.length} 棟`];
  p.changes.forEach((c,i)=>{
    const shift=[way(c.delta.x,'東','西'),way(c.delta.z,'南','北')].filter(Boolean).join('、')||'位置不變';
    lines.push('',`${i+1}. ${c.name}（${c.id}）${c.status}`,
      `   舊座標：X ${c.from.x}、Z ${c.from.z}`,`   新座標：X ${c.to.x}、Z ${c.to.z}（${shift}）`,
      `   入口：X ${c.from.entrance.x}、Z ${c.from.entrance.z} → X ${c.to.entrance.x}、Z ${c.to.entrance.z}`,
      `   朝向：${c.from.azimuth}° → ${c.to.azimuth}°`,`   占地：${c.area} m²`);
    const fresh=c.warnings.filter(w=>!w.existing),old=c.warnings.filter(w=>w.existing);
    lines.push(fresh.length?'   警告：':'   警告：無');
    for(const w of fresh)lines.push(`   - [${tags[w.level]}] ${w.text}`);
    for(const w of old)lines.push(`   - [現況已有] ${w.text}`);
  });
  return lines.join('\n')+'\n';
}
