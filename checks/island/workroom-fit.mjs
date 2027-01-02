// The lived-in room (workroom.js) on the real plans of all five buildings
// that share teaching-wing.js. Only the fire station uses it so far. This
// keeps it fit for the other four: same plan, same collision, doors where
// the plan has doors, tags within the limit. Node 22.15+.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,Group,DoubleSide} from '../../vendor/three.module.js';
const pen=new Proxy({measureText:s=>({width:20*s.length}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
  {get:(t,k)=>t[k]??(()=>({addColorStop(){}})),set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>pen})};
globalThis.Path2D=class{};
const {fire,airfield,spaceCentre,gridHall,waferLab}=await import('../../city/architecture/sites.js');
const {workRoom}=await import('../../city/architecture/teaching-wing.js');
const {buildWorkRoom,tagLimit,tag,wallGap}=await import('../../city/architecture/workroom.js');

const theme={wall:0xe9dfc9,dado:0x8fa39b,frame:0x4d5b5a,trim:0xb9b2a2,metal:0x5f6c70,floor:0xb4beb8,seam:0x96a19b,roof:0x6d5a52};
const plans=[['消防局',fire.gallery,1],['航空',airfield.gallery],['太空',spaceCentre.gallery],
  ['綠坡',gridHall.extension],['晶圓',waferLab.extension]];
assert.throws(()=>tag({},'這一塊牌子的名稱實在太長了',0,0,0),RangeError);
assert.throws(()=>tag({},'牌',0,0,0,0,{h:.3}),RangeError);

let rays=0,doors=0,tags=0;
for(const [name,e,live] of plans){
  assert.ok(e,name);
  const works=e.items.map(t=>t.work);
  const row=workRoom(works,e.x,e.front,e.side,[{kind:'settle',bay:0,width:1.3,depth:.36},{kind:'sideboard',bay:99,width:1,depth:.3}]);
  // The plan does not move. A furniture bay that does not exist is skipped.
  for(const key of ['x','side','front','gate','half','inside','hall','end','back'])assert.deepEqual(row[key],e[key],name+' '+key);
  assert.equal(row.fittings.length,1);assert.equal(!!e.workroom,!!live,name+' must be listed here when it changes over');
  assert.deepEqual(row.items.map(t=>[t.at,t.end,t.z,t.view]),e.items.map(t=>[t.at,t.end,t.z,t.view]));
  const plan={...e,items:e.items.map(({plate,high,...t})=>t),fittings:row.fittings,
    doorTag:[e.x,2.66,e.front-.022],flags:'工作間',exit:'回大廳'};
  const list=[];
  for(const _ of buildWorkRoom(list,plan,theme,(s,work)=>{const [w,d,h]=work.size;s.box(0x888888,0,h/2,0,w,h,d);},()=>{}));
  const root=new Group();root.add(...list);root.updateMatrixWorld(true);
  const solid=[],glass=[];
  root.traverse(m=>{if(!m.isMesh)return;
    for(const a of [].concat(m.material))a.side=DoubleSide;
    (m.userData.architecture==='glass'||m.material.transparent?glass:solid).push(m);});
  assert.ok(solid.length&&glass.length,name);
  const base=e.raised?e.height-.1155:0;
  const near=(set,x,y,z,a,b,c,far)=>{rays++;return new Raycaster(new Vector3(x,base+y,z),new Vector3(a,b,c),0,far).intersectObjects(set,false)[0]?.distance;};
  const {x,side,front,back,inside,lip,half}=e;
  // Nobody bumps into the building where the plan lets people walk.
  for(const u of [-.55,0,.55])for(const y of [.5,1.5,2.25])
    assert.equal(near(solid,x+u,y,front-.1,0,0,1,e.end-front-.02),undefined,name+' aisle '+[u,y]);
  for(const item of plan.items)for(const a of [-1,1]){
    const gap=wallGap(e,a,item),from=x+a*(inside-.05);
    if(gap){
      // Open all the way through at the doorway and solid beside it.
      doors++;
      const mid=item.z-a*(gap[0]+gap[1])/2;
      for(const y of [.4,1.6,2.3])assert.equal(near(solid,from,y,mid,a,0,0,.4),undefined,name+' doorway');
      assert.ok(near(solid,from,2.8,mid,a,0,0,.4)<.1);
      for(const u of [gap[0]-.06,gap[1]+.06])if(Math.abs(u)<(item.end-item.at)/2)
        assert.ok(near(solid,from,1.6,item.z-a*u,a,0,0,.4)<.1,name+' beside the doorway');
    }else if(a===side){
      for(const y of [.6,1.9,2.9])assert.equal(near(glass,from,y,item.z,a,0,0,.4),undefined);
      assert.ok(near(solid,from,2.3,item.z,a,0,0,.4)<.1,name+' wall');
    }else{
      assert.ok(near(glass,from,1.6,item.z+.2,a,0,0,.4)<.2,name+' window');
      assert.ok(near(solid,from,.6,item.z,a,0,0,.4)<.1,name+' sill');
    }
    assert.ok(near(solid,x+a*1.5,2.5,item.z,0,1,0,1.9)<1.6,name+' roof');
  }
  // Everything the plan blocks has something standing there.
  for(const item of plan.items)if(!item.landing)
    assert.ok(near(solid,item.x,2.2,item.z,0,-1,0,2.05)<2,name+' '+item.work.name);
  for(const f of row.fittings)assert.ok(near(solid,f.x,1.5,f.z,0,-1,0,1.35)<1.3,name+' '+f.kind);
  if(e.orchard&&!e.raised){
    const [l,r,n,f]=e.orchard;
    for(const u of [.03,.5,.97])assert.ok(near(solid,l+(r-l)*u,1.9,(n+f)/2,0,-1,0,1.9)<1.45,name+' planting');
  }
  const a=new Vector3(),b=new Vector3(),c=new Vector3();let own=0;
  for(const m of root.children.flatMap(g=>g.isMesh?[g]:g.children).filter(m=>m.userData.lettering)){
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i+=4){
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
      assert.ok(a.distanceTo(b)<=tagLimit[0]+1e-6&&a.distanceTo(c)<=tagLimit[1]+1e-6,name+' tag size');own++;
    }
  }
  assert.ok(own>=plan.items.filter(t=>!t.landing&&t.work.mount!=='floor').length+2,name+' tags '+own);tags+=own;
  console.log(name,works.length,'bays',(back-front).toFixed(2)+' m',own,'tags');
}
assert.equal(doors,2);
console.log('PASS work room fits 5 plans,',rays,'rays,',doors,'side doors,',tags,'tags');
