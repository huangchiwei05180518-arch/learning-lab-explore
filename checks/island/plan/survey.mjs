// Sample the same predicates used by a visitor. A cell describes its centre,
// never a legal building plot or a guarantee about the entire square.
import {blocks} from '../../../city/architecture/blocks.js';
import {mall,fire,metroLine} from '../../../city/architecture/sites.js';
import {floorAbove} from '../../../city/architecture/fire-plan.js';
import {mezzanine} from '../../../city/architecture/mall-plan.js';
import {canWalkCinemaUpper} from '../../../city/mall-stairs.js';
import {metroFoot} from '../../../city/architecture/metro-plan.js';
import {height,stair,outer} from '../../../packages/sports-hall/v2/layout.mjs';
import {worldSports,CITY_SPORTS_SCALE} from '../../../city/sports-integration.mjs';
import {streetStep,roofAt,flightClear} from '../../../city/walk.js';
import {terrainHeight,landscape,riverX} from '../../../city/terrain.js';
import {districts} from '../../../city/districts.js';
import {trailMeshes,districtMeshes} from '../../../city/district-world.js';
import {box,polygon,sampler} from './source.mjs';

export function field([left,right,north,south],step,probe){
  const cols=Math.ceil((right-left)/step),rows=Math.ceil((south-north)/step);
  // Sparse horizontal spans [column, length, value]. Unmarked cells are zero.
  const spans=[];
  for(let j=0;j<rows;j++){
    const row=[],z=north+(j+.5)*step;
    let start=0,last=0;
    for(let i=0;i<=cols;i++){
      const value=i===cols?0:probe(left+(i+.5)*step,z);
      if(value!==last){
        if(last!==0)row.push(start,i-start,last);
        start=i;last=value;
      }
    }
    spans.push(row);
  }
  return {left,north,cols,rows,step,spans};
}

// Heights are almost all different. Use signed decimetre differences
// within each scanline rather than thousands of one-cell span triples.
export function reliefField([left,right,north,south]){
  const cols=Math.ceil(right-left),rows=Math.ceil(south-north),delta=[];
  for(let j=0;j<rows;j++){
    let last=0;
    for(let i=0;i<cols;i++){
      const value=Math.round(terrainHeight(left+i+.5,north+j+.5)*10);
      delta.push(value-last);last=value;
    }
  }
  return {left,north,cols,rows,step:1,delta};
}

export function lookup(grid,x,z){
  const i=Math.floor((x-grid.left)/grid.step),row=grid.spans[Math.floor((z-grid.north)/grid.step)];
  if(!row||i<0||i>=grid.cols)return 0;
  for(let a=0;a<row.length;a+=3)if(i>=row[a]&&i<row[a]+row[a+1])return row[a+2];
  return 0;
}

// Use the two actual riverbanks from the submitted triangle strip. Reject a
// different tessellation or material instead of silently drawing a new river.
function banks(){
  const mesh=trailMeshes().find(m=>m.material.color.getHex()===0x58a6aa);
  if(!mesh)throw new Error('River surface missing in district-world.js');
  const p=mesh.geometry.attributes.position;
  const a=[],b=[];
  for(let i=0;i<p.count;i+=6){
    for(const j of i?[i+1]:[i,i+1]){
      const k=j===i?i+2:i+5;
      const z=(p.getZ(j)+p.getZ(k))/2;
      if(Math.abs((p.getX(j)+p.getX(k))/2-riverX(z))>.001)throw new Error('River strip changed');
      a.push([p.getX(j),p.getZ(j)]);
      b.push([p.getX(k),p.getZ(k)]);
    }
  }
  return a.concat(b.reverse());
}

// Use the lake's actual low-water mesh. The lesson can raise the
// water later; the plan must not turn either waterline into a property line.
function pond(){
  const lake=districts.find(d=>d.terrain==='lake');
  const surface=districtMeshes({...lake,observations:[]},new Map(),'low')
    .find(m=>m.material.color.getHex()===0x50a6ac);
  if(surface?.geometry.type!=='CylinderGeometry')throw new Error('Check the lake waterline');
  const {geometry,matrix}=surface,p=geometry.attributes.position;
  return Array.from({length:geometry.parameters.radialSegments},(_,i)=>{
    const w=surface.position.clone().fromBufferAttribute(p,i).applyMatrix4(matrix);
    return [w.x,w.z];
  });
}

function gymRect({x1,x2,z1,z2}){
  return polygon([x1,x2,z1,z2]).map(([u,v])=>{
    const [x,,z]=worldSports(u,0,v);
    return [x,z];
  });
}

export function survey(d){
  const {west,east,north,south}=landscape;
  const near=sampler(),names=blocks.map(b=>b.id),step=.5;
  const base=[west,east,north,south];
  const terrain=reliefField(base);
  const pass=field(d.extent,step,(x,z)=>+(streetStep(x,z,0,x,z)===0));
  // Ground visitor facing north on initial arrival, with no retained
  // district, no scripted connection, no vehicle and no active interior.
  const stream=field(d.extent,step,(x,z)=>1+names.indexOf(near(x,z)));
  const roof=field(d.extent,step,(x,z)=>Math.ceil(roofAt(x,z)*10));
  const lifts=[3,6,12,20,48];
  // 0 = outside; a nonzero value is the first traversable test height.
  const air=field(d.extent,step,(x,z)=>{
    const i=lifts.findIndex(h=>flightClear(x,z,h));
    return i<0?0:lifts[i];
  });
  const basement=field(metroLine.bounds(metroLine.footprint),.1,(x,z)=>+(metroFoot(x,z)===true));
  const gallery=box([...(fire.upperZones||[]),fire.footprint,mall.footprint,...mezzanine]
    .flatMap(r=>polygon(r).map(p=>(r===mall.footprint||mezzanine.includes(r)?mall:fire).world(...p))));
  const deck=field(gallery,.1,(x,z)=>floorAbove(...fire.local(x,z))?1:canWalkCinemaUpper(...mall.local(x,z))?2:0);
  const gymLevel=height*CITY_SPORTS_SCALE,loop=gymRect(outer),stairs=gymRect(stair);
  const track=field(box(loop),.25,(x,z)=>+(Math.abs((streetStep(x,z,gymLevel,x,z)??-1)-gymLevel)<1e-5));
  d.clearance.gym=gymLevel;
  d.parts.push({id:'sports',type:'stair',label:'跑道樓梯',layer:'upper',poly:stairs});
  d.river=banks();d.pond=pond();
  d.fields={pass,stream,roof,air,basement,deck,track,terrain};
  d.owners=names;
  d.lifts=lifts;
  return d;
}
