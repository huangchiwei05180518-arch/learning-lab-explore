// Measure the street canopy independently of the detailed B1 gate.
// Keep coordinates in the actual station frame to compare stair elevations.
import assert from 'node:assert/strict';
import * as T from '../../../vendor/three.module.js';
import {builder} from '../../../city/district-world.js';
import {buildMetroGround,buildMetroStation} from '../../../city/metro.js';
import {platforms,subwayY} from '../../../city/architecture/metro-plan.js';
import {metroLine} from '../../../city/architecture/sites.js';
const ground=[];
buildMetroGround(builder(ground));
for(const mesh of ground)mesh.updateMatrixWorld(true);
function cast(list,start,dir,len){
  const ray=new T.Raycaster(new T.Vector3(...start),new T.Vector3(...dir).normalize(),.00001,len);
  ray.layers.enableAll();
  return ray.intersectObjects(list,false);
}
console.log('id,canopy,glass,clear_paths,brackets,stairs,triangles,side_margin_m,upper_margin_m');
for(const p of platforms){
  const {stair:s}=p,meshes=[];
  buildMetroStation(builder(meshes),p);
  const box=new T.Box3();
  let triangles=0;
  for(const m of meshes){
    m.updateMatrixWorld(true);
    box.expandByObject(m,true);
    triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;
  }
  const [x1,x2,z1,z2]=s.shell,roof=metroLine.roofs[+p.campus][4];
  const side=Math.min(box.min.x-x1,x2-box.max.x,box.min.z-z1,z2-box.max.z);
  const room=roof-subwayY-box.max.y;
  assert(side>0&&room>0,JSON.stringify({box,side,room}));
  const L=s.end-s.top;
  let paths=0,glass=0,cover=0,posts=0,treads=0;
  for(let i=0;i<104;i++)for(let k=-5;k<=5;k++){
    const t=(i+.397)/104,[x,z]=s.point(s.top+t*L,k*(s.half-.231)/5);
    const hit=cast(meshes,[x,8.4,z],[0,-1,0],1.411)[0];
    assert(hit&&hit.point.y<=roof-subwayY,'uncovered '+[p.id,i,k]);cover++;
    if(hit.object.material.transparent)glass++;
    const floor=cast(ground,[x,4.72,z],[0,-1,0],5)[0];
    assert(floor,'no tread '+[p.id,i,k]);
    const expected=.115-subwayY*(s.steps-1-Math.floor(t*s.steps))/s.steps;
    assert(Math.abs(floor.point.y-expected)<.021,'wrong tread '+[p.id,i,k,expected,floor.point.y]);treads++;
    const obstruction=cast(meshes,[x,floor.point.y+.01,z],[0,1,0],2.05);
    assert.equal(obstruction.length,0,'overhead clearance '+[p.id,i,k]);paths++;
  }
  for(const sign of [-1,1]){
    for(const t of [.061,.292,.523,.754,.985]){
      const u=s.top+t*L-.218,high=.949-subwayY+subwayY*t;
      const [x,z]=s.point(u,sign*(s.half-.02));
      const [a,b]=s.point(u,sign*(s.half+.088));
      // Across the bracket and through its end, verify both the carrier
      // and the return wall of the permanent, non-unloaded stair.
      assert(cast(meshes,[x,high+.071,z],[0,-1,0],.134).length>0,'missing rail support');
      assert(cast(ground,[x,high,z],[a-x,0,b-z],.051).length>0,'unbacked support');
      posts++;
    }
  }
  assert(glass>100,'no daylight through the centre of the roof');
  console.log([p.id,cover,glass,paths,posts,treads,triangles,side.toFixed(4),room.toFixed(4)].join(','));
}
