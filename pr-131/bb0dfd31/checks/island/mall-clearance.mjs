import assert from 'node:assert/strict';
import {Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from '../../vendor/three.module.js';
import {mall as build} from '../../city/architecture/mall.js';
import {build as cinema} from '../../city/architecture/cinema.js';
import {canWalk} from '../../city/places.js';
import {mall} from '../../city/architecture/sites.js';
import {canWalkCinemaUpper} from '../../city/mall-stairs.js';

export function inspection(){
  const list=[];
  // Upstairs visitors see the shops and the cinema together.
  for(const part of [build,cinema])for(const _ of part(list)){}
  const meshes=list.filter(m=>m.userData.architecture!=='light'&&!m.userData.active);
  for(const m of meshes){
    m.material=new MeshBasicMaterial({side:DoubleSide});
    m.updateMatrixWorld();
  }
  let steps=0,rays=0;
  const free=(x,z,y=0)=>y?canWalkCinemaUpper(x,z):canWalk(...mall.world(x,z));
  const blocked=(x,z,y=0)=>assert.ok(!free(x,z,y),'unexpected access at '+[x,z,y]);
  function aisle(x,z,u,v,y=0,interior=true){
    const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/.04));
    for(let i=0;i<=n;i++){
      const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
      assert.ok(free(a,b,y),'blocked aisle '+[a,b,y]);
      steps++;
      if(!interior||i%6)continue;
      const [hit]=new Raycaster(new Vector3(a,y+1.841,b),new Vector3(0,-1,0),0,1.91).intersectObjects(meshes,false);
      rays++;
      assert.ok(hit&&hit.point.y>=y-.025&&hit.point.y<=y+.147,'clearance '+[a,b,y,hit?.point.y]);
    }
  }
  return {aisle,blocked,report:()=>console.log('OK',steps,'positions and',rays,'floor rays')};
}
