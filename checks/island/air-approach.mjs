// Test the planting independently from traffic, labels and the terminal itself.
// Use street-study.py to check their combined view, and window-rays.mjs to
// check the reverse screening from the mall and the police station.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {airfield} from '../../city/architecture/sites.js';
import {airportGardens,canopyPoint} from '../../city/architecture/air-rim.js';
import {landsidePlan} from '../../city/airport-landside.js';
import {shell} from '../../city/architecture/shell.js';
import {canWalk} from '../../city/places.js';
import {walkingHeight,eyeHeight} from '../../city/terrain.js';

const plants=[],builder=shell(plants);
airportGardens(builder);
builder.finish();
const garden=airfield.place(new T.Group().add(...plants));
garden.updateMatrixWorld(true);
assert(plants.length>0,'No planted edges');
const {cx,doorZ}=landsidePlan;
function target([x,y,z]){
  const [u,v]=airfield.world(x,z);
  return new T.Vector3(u,(airfield.datum||0)+y*(airfield.heightScale||1),v);
}
const ribs=[1.25,1.5,1.75];
const samples={
  door:[-1,0,1].map(i=>target([cx+i,1.89,doorZ])),
  eaves:ribs.map(a=>target(canopyPoint(Math.PI*a,1))),
  crown:ribs.map(a=>target(canopyPoint(Math.PI*a,.52)))
};
const ray=new T.Raycaster();
const rows=[];

// Traverse the full turn from the pedestrian crossing to the oblique
// camera. Include both margins of the stop tolerance at all three depths.
for(const [section,start,end,n] of [['entry',-31.32,-30.68,4],['walk',-30.58,-26.64,22],['east',-26.542,-25.892,4]]){
  let poses=0;
  const counts={};
  for(const key of Object.keys(samples))counts[key]=0;
  for(let i=0;i<=n;i++)for(const depth of [-.325,0,.325]){
    const [x,z]=airfield.world(start+(end-start)*i/n,52.247+depth);
    assert(canWalk(x,z),'Not a public approach: '+[x,z]);
    const eye=new T.Vector3(x,eyeHeight+walkingHeight(x,z),z);
    poses++;
    for(const [key,points] of Object.entries(samples)){
      for(const aim of points){
        const dir=aim.clone().sub(eye);
        ray.far=dir.length();
        ray.set(eye,dir.normalize());
        if(!ray.intersectObjects(plants,false).length)counts[key]++;
      }
    }
  }
  const total=poses*3;
  rows.push({section,poses,total,...counts});
}
for(const item of rows)console.log(JSON.stringify(item));
for(const row of rows)for(const name of Object.keys(samples))
  assert.equal(row[name],row.total,row.section+' hedge obstructs '+name);
