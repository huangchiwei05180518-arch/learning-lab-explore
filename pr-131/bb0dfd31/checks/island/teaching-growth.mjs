// Real simulator seats plus catalogue-driven rear galleries. Node 22.15+.
// Module hooks modify the exhibit table only. Geometry, route and collision
// are the production modules, including the simulation's normal anchors.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
const wafer=process.argv.includes('--wafer');
const id=wafer?'wafer':'power',works=wafer?'waferWorks':'gridWorks';
const deep=process.argv.includes('--deep'),empty=process.argv.includes('--empty');
let changes=0;
if(deep||empty)registerHooks({load(url,context,next){
  const result=next(url,context);
  if(!url.endsWith('/'+id+'-collection.js'))return result;
  changes++;
  const modify=empty?'items.length=0;':`
    const sample=items[0];
    for(let k=0;k<14;k++)items.push({...sample,id:'work-'+k,name:'臨展'+k,size:[1.73+(k%5)*.348,1.151,1.121]});`;
  return {...result,source:String(result.source)+'\n{const items='+works+';'+modify+'}'};
}});
const {gridHall,waferLab}=await import('../../city/architecture/sites.js');
const site=wafer?waferLab:gridHall;
const {teachingWing,withWing}=await import('../../city/architecture/teaching-wing.js');
const collection=(await import('../../city/architecture/'+id+'-collection.js'))[works];
const {build,walks:[tour]}=await import('../../city/architecture/'+id+'-studio.js');
const {blocks,createBlocks}=await import('../../city/architecture/blocks.js');
const {builder}=await import('../../city/district-world.js');
const {batchMeshes}=await import('../../city/world.js');
const {canWalk}=await import('../../city/places.js');
const {walkingHeight}=await import('../../city/terrain.js');
const {districtAt}=await import('../../city/districts.js');
const {arrivalNote}=await import('../../city/architecture/guide-notes.js');
const {pathTo,indoorFloor}=await import('../../city/architecture/visits.js');
assert.equal(changes,deep||empty?1:0);
const e=site.extension;
const physical=wafer?(await import('../../city/wafer-line-model.mjs')).waferSteps:(await import('../../city/power/embed/power-model.mjs')).stages;
assert.equal(tour.lessonStops.length,physical.length);
assert.equal(teachingWing(site.id,[],site.back),null);
if(e){
  // Two same-name exhibits must not overwrite each other or the original
  // workshop feedback. Exercise the public lookup, not just the plan.
  const first=collection[0],title='看'+first.name;
  const extension=teachingWing(site.id,[first,{...first,id:'repeat',note:'第二個觀察點'}],site.back);
  const trial=withWing({extension,route:p=>p},{
    stops:[[title],['離開'],['回望']],via:[],observations:new Map([[title,'主展']])
  });
  assert.equal(new Set(trial.stops.map(([s])=>s)).size,trial.stops.length);
  assert.deepEqual(trial.stops.filter(([name])=>name.startsWith(title)).map(([n])=>arrivalNote(n,trial)),
    ['主展',first.note,'第二個觀察點']);
}
let rays=0,steps=0;
const meshes=[];
for(const _ of build(meshes)){}
function material(list){
  const m=batchMeshes(list);
  m.updateMatrixWorld(true);
  return m.children.filter(t=>t.isMesh&&!t.userData.active);
}
const all=material(meshes);
const solid=all.filter(t=>!t.material.transparent),glass=all.filter(m=>m.userData.architecture==='glass');
const lamps=all.filter(m=>m.userData.architecture==='light');
const farParts=[];
blocks.find(b=>b.site===site).preview(builder(farParts));
const preview=material(farParts);
// Flight and rendering use the same local coordinates. Check the extents
// of both LODs plus the approach and the free paving just ahead of it.
for(const [lod,pieces] of [['full',all],['distant',preview]]){
  const p=new Vector3();
  let count=0,worst=-Infinity,where;
  for(const mesh of pieces){
    const positions=mesh.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      p.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
      if(p.y<1.76)continue;
      const ceiling=site.roofAt(p.x,p.z);
      if(p.y-ceiling>worst){worst=p.y-ceiling;where=[p.x,p.y,p.z,ceiling];}
      count++;
    }
  }
  console.log('ceiling',lod,count,'margin',-worst,'at',where.join(','));
  assert.ok(count>0&&worst<0,'unsafe roof on '+lod+': '+where);
}
const [left,right,face]=site.footprint,mid=(left+right)/2;
assert.equal(site.roofAt(mid,face-1.4),0);
assert.ok(site.roofAt(mid,face-.469)>(wafer?6.07:3.58));
assert.ok(site.roofAt(mid,face-.982)>3.36);
assert.ok(site.roofAt(left+.6,face-.47)>3.58);
if(wafer)for(const u of [mid-2,mid,mid+2])assert.ok(site.roofAt(u,face+3.33)>7.1);
function hit(list,x,y,z,a,b,c,range){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(a,b,c),.002,range);
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false)[0]?.distance;
}
function step(x,z){
  steps++;
  assert.ok(canWalk(x,z),'blocked at '+[x,z]);
  assert.ok(Math.abs(walkingHeight(x,z))<.001);
}
// The walk from the airport and the path to the south courtyard stay open.
// The public path now bends around the factory. Keep both outside
// anchors and the original width. Check every leg, including the bends
// and the shortcut to the shopping street, against the same pavement.
const {transportLinks}=await import('../../city/transport-districts.js');
const way=id=>transportLinks.find(link=>link.id===id).points;
const route=way('camp-link');
assert.deepEqual(route[0],[-18,52]);
assert.deepEqual(route.at(-2),[1,58.5]);
assert.ok(route.some(([x,z])=>x===1&&z===52));
const cut=way('workshop-walk');
assert.ok(cut[0][1]<=43.173&&route.some(([x,z])=>x===cut.at(-1)[0]&&z===cut.at(-1)[1]));
for(const path of [[[-30.95,52],...route.slice(0,-1)],cut]){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i];
    assert.ok((x===a)!==(z===b));
    const count=Math.ceil(Math.hypot(x-a,z-b)/.047);
    for(let j=0;j<=count;j++)for(const offset of [-.719,0,.688])
      step(x+(a-x)*j/count+(x===a?offset:0),z+(b-z)*j/count+(z===b?offset:0));
  }
}
for(let z=52;z<58.6;z+=.047)for(const x of [.447,1,1.43])step(x,z);
if(empty){
  assert.ok(!e);
  assert.equal(canWalk(wafer?-8:3.56,site.back-.07),false);
  assert.ok(hit(solid,wafer?-8:3.56,1.74,site.back-.6,0,0,1,1)<.68);
  console.log('PASS no extension or opening, lesson and public walkway intact');
}else{
  const {x,items,front,end,gate,back,side,door,rear,lip,half}=e;
  assert.equal(collection.length,items.length);
  const wingStart=tour.stops.findIndex(([name])=>name==='看'+items[0].work.name);
  for(const z of [e.aisle,front+.1,items[0].z]){
    const p={x,z,elevation:0};
    assert.equal(tour.freeStep(p,0,false),wingStart);
    assert.equal(tour.freeStep(p,2,true),2);
  }
  const [a,b]=site.entrances[tour.id];
  assert.equal(tour.freeStep({x:a,z:b,elevation:0},wingStart,false),0);
  function readable([u,v],[a,y,b],alongWall){
    for(const dx of [-.467,0,.467])for(const dy of [-.13,0,.13]){
      const d=new Vector3(a-u+(alongWall?0:dx),y-1.76+dy,b-v+(alongWall?dx:0));
      const far=d.length()-.004;
      d.normalize();
      assert.equal(hit(solid,u,1.76,v,d.x,d.y,d.z,far),undefined,'obstructed sign '+[a,y,b]);
    }
  }
  readable([x,e.aisle],e.title,false);
  assert.deepEqual(teachingWing(site.id,collection,site.back),e);
  const first=teachingWing(site.id,[collection[0]],site.back);
  assert.deepEqual(first.items[0],items[0]);
  assert.equal(first.back,items[0].end+lip);
  for(const w of [1.648,2.34,4.512]){
    const next=teachingWing(site.id,[...collection,{...collection[0],id:'added',name:'加展',size:[w,1.32,1.181]}],site.back);
    assert.deepEqual(next.items.slice(0,-1),items);
    assert.deepEqual(next.terrace,e.terrace);
    assert.equal(next.door,door);
    assert.equal(next.items.at(-1).at,end);
    assert.ok(Math.abs(next.end-end-w-.645)<1e-8);
  }
  for(let z=rear-.746;z<rear+.745;z+=.033)for(const dx of [-.423,0,.423])step(door+dx,z);
  for(const u of [-.36,0,.36])for(const h of [.74,1.72,2.235]){
    assert.equal(hit(solid,door+u,h,rear-.392,0,0,1,.797),undefined);
    assert.equal(hit(solid,x+u,h,front-.363,0,0,1,.931),undefined);
  }
  assert.equal(canWalk(x+gate+.09,front+.048),false);
  // The painted aisle shifts away from the cases. Sweep the full 1.614 m
  // between the two rails, including the geometric axis. The entrance
  // narrows to the two jambs for the threshold only.
  for(let z=front-.612;z<end-.153;z+=.064){
    const offsets=z<front+lip+.12?[-.715,0,.715]:[-1.175,-.807,-.368,0,.439];
    for(const u of offsets)step(x+side*u,z);
  }
  let at=front+lip;
  for(const piece of items){
    const {work,z,view,lights,plate}=piece;
    assert.equal(piece.at,at);
    assert.ok(piece.end>piece.at);
    assert.equal(districtAt(x,z).id,id+'-hall');
    assert.equal(site.distance({x,z}),0);
    assert.ok(site.roofAt(x,z)>3.945);
    assert.ok(tour.stops.some(([name,...v])=>name==='看'+work.name&&v.every((n,j)=>n===view[j])));
    step(...view);step(x,at+.1);
    if(piece.landing){
      assert.equal(canWalk(piece.x,z),true);
      const [l,r,n,f]=piece.base;
      assert.equal(canWalk((l+r)/2,(n+f)/2),false);
      assert.ok(hit(solid,(l+r)/2,.45,n-.18,0,0,1,.53));
    }else assert.equal(canWalk(piece.x,z),false);
    const west=e.sideDoor&&work.id==='court';
    if(west){
      const {x:l,g,lo,hi,lane:[start],plate}=e.sideDoor;
      assert.equal(l,x-half);
      assert.equal(z,e.sideDoor.z);
      assert.ok(hi-lo>=1.67);
      for(const u of [lo+.13,z,hi-.13]){
        for(let b=way('slope-walk')[0][0];b<view[0];b+=.081)step(b,u);
        for(const h of [.337,1.76,2.38])
          assert.equal(hit(all,l-.49,h,u,1,0,0,.984),undefined);
      }
      for(const d of [-1,1])assert.equal(canWalk(l,z+d*(g+.01)),false);
      assert.equal(districtAt(start+.35,z).id,tour.id);
      readable([start+.35,z],plate,true);
      const join={x:start+.35,z,elevation:0};
      assert.ok(tour.near(join));
      const street=createBlocks({}),arrival={...join,mode:'walk',z:z-.51};
      assert.equal(street.targetAt(arrival),site.id);
      assert.equal(street.status(arrival),'loading');
      assert.equal(street.status({...arrival,x:start-.78}),'');
      const target=tour.freeStep(join,0,false);
      assert.equal(tour.stops[target][0],'看'+items[0].work.name);
      assert.equal(tour.freeStep(join,2,true),2);
      assert.ok(pathTo(join,tour,tour.stops[target],(a,b,h,u,v)=>canWalk(u,v)?indoorFloor(a,b,h,u,v):null).length);
    }
    for(const s of [-1,1]){
      if(west&&s===-1)continue;
      if(piece.landing&&s===1){
        const {x:r,g}=e.garden.door;
        for(const u of [z-g+.17,z,z+g-.17]){
          for(let a=x;a<r+1.86;a+=.066)step(a,u);
          for(const h of [.334,1.76,2.366])
            assert.equal(hit(all,r-.49,h,u,1,0,0,.979),undefined);
        }
        for(const d of [-1,1])assert.equal(canWalk(r,z+d*(g+.124)),false);
        continue;
      }
      assert.equal(canWalk(x+s*half,z),false);
      assert.ok(hit(solid,x+s*(half-.231),.417,z,s,0,0,.4)<.218);
    }
    assert.ok(hit(solid,x,1.763,z,0,-1,0,1.73)>1.53);
    assert.ok(hit(solid,x-side*1.357,1.943,z,0,1,0,2.411)>1.314);
    assert.ok(hit(glass,x+.061,1.74,z,0,1,0,2.45)>2.133);
    const glassWall=hit(glass,x,1.66,z,-side,0,0,2.395);
    if(west)assert.equal(glassWall,undefined);
    else assert.ok(glassWall>2.149);
    readable(view,plate,true);
    // The header on a tall case is over its front lip. Check the
    // viewing clearance from the visitor, and the actual board face.
    const from=piece.high?view[0]:x;
    const board=hit(solid,from,plate[1],z,side,0,0,3.21);
    assert.ok(board>1.75&&Math.abs(board-Math.abs(plate[0]-from))<.086);
    for(const light of lights){
      assert.ok(light>piece.at&&light<piece.end);
      assert.ok(hit(lamps,x+side*.565,1.732,light,0,1,0,1.51)>1.227);
    }
    at=piece.end;
  }
  assert.equal(at,end);
  assert.equal(end+lip,back);
  assert.equal(canWalk(x,end+.024),false);
  assert.ok(hit(glass,x+.216,1.783,end-.555,0,0,1,.74)>.53);
  assert.ok(hit(preview,x,6,back-.052,0,-1,0,3.577)>2);
  assert.equal(hit(preview,x,6,back+.338,0,-1,0,3.577),undefined);
  if(deep){
    assert.ok(back>100);
    const {post}=await import('../../city/camp-exhibition.js');
    assert.ok(post.top>=site.bounds(e.orchard)[3]+1.67,'extended aisle reaches the camp fence');
    assert.equal(districtAt(...post.tables[1].slice(2,4)).id,'camp-visitor');
  }
  console.log(e.flags,items.length,'works',+(back-front).toFixed(3),'metres, back',+back.toFixed(4));
}
const [x,z]=site.entrances[tour.id],pos={x,z,elevation:0};
const advance=(x,z,h,u,v)=>canWalk(u,v)?indoorFloor(x,z,h,u,v):null;
for(const stop of tour.stops){
  assert.ok(tour.near(pos));
  assert.ok(arrivalNote(stop[0],tour));
  const route=pathTo(pos,tour,stop,advance);
  assert.ok(route.length,'inaccessible '+stop[0]);
  for(const [u,v] of route){
    const x=pos.x,z=pos.z,n=Math.ceil(Math.hypot(x-u,z-v)/.027);
    for(let k=1;k<=n;k++){
      const px=x+(u-x)*k/n,pz=z+(v-z)*k/n;
      step(px,pz);assert.ok(tour.near({x:px,z:pz,elevation:0}));
    }
    Object.assign(pos,{x:u,z:v});
  }
}
console.log('PASS',id,rays,'rays',steps,'walk positions',tour.stops.length,'stops');
