import assert from 'node:assert/strict';
import {Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from '../../vendor/three.module.js';
import {mall as build} from '../../city/architecture/mall.js';
import {canWalk} from '../../city/places.js';
import {mall} from '../../city/architecture/sites.js';
import {canWalkCinemaUpper} from '../../city/mall-stairs.js';
import {bookDeck,storyFurniture,natureShelf,natureTable} from '../../city/architecture/book-plan.js';
const list=[];
for(const _ of build(list)){}
const meshes=list.filter(m=>m.userData.architecture!=='light'&&!m.userData.active);
for(const m of meshes){
  m.material=new MeshBasicMaterial({side:DoubleSide});
  m.updateMatrixWorld();
}
let steps=0,rays=0;
function aisle(x,z,u,v,y){
  const n=Math.ceil(Math.hypot(x-u,z-v)/.039);
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
    assert.ok(y?canWalkCinemaUpper(a,b):canWalk(...mall.world(a,b)),[a,b,y].join('/'));
    steps++;
    if(i%6)continue;
    const [hit]=new Raycaster(new Vector3(a,y+1.841,b),new Vector3(0,-1,0),0,1.91).intersectObjects(meshes,false);
    rays++;
    assert.ok(hit&&hit.point.y>=y-.025&&hit.point.y<=y+.147,'head to foot clearance '+[a,b,y,hit?.point.y]);
  }
}
for(const [l,r,n,f] of [natureTable,natureShelf])assert.ok(!canWalk(...mall.world((l+r)/2,(n+f)/2)));
for(const [l,r,n,f] of storyFurniture)assert.ok(!canWalkCinemaUpper((l+r)/2,(n+f)/2));
for(const d of [-.201,0,.201]){
  aisle(-12,35.164+d,-14.782,35.164+d,0);
  aisle(-10.96,31.427+d,-14.974,31.427+d,2.55);
  aisle(-14.961+d,31.429,-14.961+d,36.587,2.55);
}
for(const z of [33.07,34.212,36.111]){
  assert.ok(!canWalkCinemaUpper(bookDeck[1]-.07,z));
  assert.ok(!canWalkCinemaUpper(bookDeck[1]+.743,z));
}
assert.ok(!canWalkCinemaUpper(-12.512,35.014));
console.log('OK',steps,'steps,',rays,'floor rays, both floors and occupied furniture');
