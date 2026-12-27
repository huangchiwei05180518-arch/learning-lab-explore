// A clear view over the hedge can still be blocked by a light pole.
// Sample the actual terminal exterior at both public street stops.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {buildingById} from '../../city/landmarks.js';
import {airfield} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {batchMeshes} from '../../city/world.js';
import {canWalk} from '../../city/places.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js';

const site='aviation-terminal';
const {hubs}=JSON.parse(readFileSync(new URL('line2/street-views.json',import.meta.url)));
const [,,[[,crossing]],[[,turn]]]=hubs.find(([key])=>key===site);
const [entryX,entryZ]=airfield.entrances[site];
const {mount:[u,y,v,,w],name}=buildingById.get(site);
const h=w/(1.54+.69*name.length);
const block=blocks.find(b=>b.site===airfield);
const terminal=await block.load();
const list=[];
for(const _ of terminal.build(list)){}
const exterior=airfield.place(batchMeshes(list));
exterior.updateMatrixWorld(true);
const solid=[];
exterior.traverse(m=>{if(m.isMesh&&!m.material.transparent)solid.push(m)});
assert.ok(solid.length>0);
const ray=new Raycaster();
ray.layers.enableAll();
const blocked=[];
let total=0;
for(const [key,x,z] of [['gate',entryX,entryZ],['crossing',entryX,crossing],['turn',turn,crossing]]){
  for(const [dx,dz] of [[0,0],[-.325,-.325],[.325,.325]]){
    const [X,Z]=airfield.world(x+dx,z+dz);
    assert.ok(canWalk(X,Z),key+' standing room');
    const eye=new Vector3(X,walkingHeight(X,Z)+eyeHeight,Z);
    // Read from one end of the permanent plate to the other. Stop short of
    // the plate itself so that we test the sightline, not the sign backing.
    for(let i=-9;i<=9;i++)for(const j of [-1,0,1]){
      const [a,b]=airfield.world(u+i*w/18,v-.025);
      const direction=new Vector3(a,(airfield.datum||0)+(y+j*h*.47)*(airfield.heightScale||1),b).sub(eye);
      ray.far=direction.length();
      ray.set(eye,direction.normalize());
      const hit=ray.intersectObjects(solid,false)[0];
      if(hit)blocked.push([key,dx,dz,i,j,hit.point.toArray().map(n=>+n.toFixed(3))]);
      total++;
    }
  }
}
console.log(total-blocked.length,'of',total,'approach sightlines clear',blocked.slice(0,3));
assert.equal(blocked.length,0,'Terminal lettering obstructed from the public approach');
