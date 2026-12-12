import * as T from '../../vendor/three.module.js';
import {daylight,ribbon} from './rail-geography-scene.js';
import {block,cylinder} from './model-kit.js';
import {modelBarriers,inVisitArea} from './county-visit-scene.js';
import {interiorAssets} from './lukang-asset-collision.js';
import {streetNodes,streetEdges,streetSites,busStops,townBoundary} from './lukang-route-data.js?v=landmark-catalog-2';

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const sites=new Map(streetSites.map(site=>[site.id,site]));
const outside=site=>{
  const angle=site.bearing*Math.PI/180;
  return [site.gate[0]+Math.sin(angle)*1.24,site.gate[1]-Math.cos(angle)*1.24];
};
const heading=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1]);
const coordinate=(point,base,angle,scale=1)=>{
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const [x,z]=point;
  return [base[0]+(cos*x+sin*z)*scale,base[1]+(cos*z-sin*x)*scale];
};
const pathColor=0x3f8b73;

export function townAt([x,z]){
  const [[split,north]]=townBoundary[0];
  if(z<north)return '鹿港鎮';
  if(Math.abs(x-split)<.65)return '鹿港—福興一帶';
  return x<split?'鹿港鎮':'福興鄉';
}

const pathNodes=streetNodes.slice();
const pathEdges=streetEdges.map(([a,b,width,name])=>({a,b,width,name}));
const sitePaths=new Map();
for(const site of [...streetSites,...busStops]){
  const end=sites.has(site.id)&&!site.open?outside(site):site.gate;
  const index=distance(end,pathNodes[site.node])<.15?site.node:pathNodes.push(end)-1;
  if(index!==site.node)pathEdges.push({a:site.node,b:index,width:1.90,name:''});
  sitePaths.set(site.id,index);
}
const xs=pathNodes.map(point=>point[0]),zs=pathNodes.map(point=>point[1]);
const bounds={
  minX:Math.min(...xs)-14,maxX:Math.max(...xs)+14,
  minZ:Math.min(...zs)-14,maxZ:Math.max(...zs)+14
};
const adjacency=pathNodes.map(()=>[]);
for(const edge of pathEdges){
  const {a,b}=edge,length=distance(pathNodes[a],pathNodes[b]);
  adjacency[a].push({to:b,length});adjacency[b].push({to:a,length});
}
function nearest(point,edges=pathEdges){
  let hit;
  for(const edge of edges){
    const [a,b]=[pathNodes[edge.a],pathNodes[edge.b]];
    const dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/(dx*dx+dz*dz)));
    const at=[a[0]+dx*t,a[1]+dz*t],gap=distance(at,point);
    if(!hit||gap<hit.gap)hit={edge,at,gap,t};
  }
  return hit;
}

export function routeThroughStreet(point,destination){
  const end=sitePaths.get(destination);
  if(end===undefined)return [];
  const {edge,at}=nearest(point);
  const open=new Set(pathNodes.keys());
  const cost=new Map([[edge.a,distance(at,pathNodes[edge.a])],[edge.b,distance(at,pathNodes[edge.b])]]);
  if(end===edge.a||end===edge.b)return [point,at,pathNodes[end]];
  const previous=new Map();
  while(open.size){
    const current=[...open].reduce((a,b)=>(cost.get(b)??Infinity)<(cost.get(a)??Infinity)?b:a);
    const soFar=cost.get(current)??Infinity;
    if(!Number.isFinite(soFar))break;
    if(current===end){
      const result=[];
      for(let k=current;k!==undefined;k=previous.get(k))result.unshift(pathNodes[k]);
      return [point,at,...result];
    }
    open.delete(current);
    for(const {to,length} of adjacency[current]){
      if(open.has(to)&&soFar+length<(cost.get(to)??Infinity)){
        cost.set(to,soFar+length);previous.set(to,current);
      }
    }
  }
  return [];
}

function collidable(rect,site){
  const [x,z,endX,endZ]=rect;
  const corners=[[x,z],[x,endZ],[endX,z],[endX,endZ]].map(p=>coordinate(p,site.gate,site.yaw,site.fit));
  const margin=.16;
  return {
    minX:Math.min(...corners.map(p=>p[0]))-margin,maxX:Math.max(...corners.map(p=>p[0]))+margin,
    minZ:Math.min(...corners.map(p=>p[1]))-margin,maxZ:Math.max(...corners.map(p=>p[1]))+margin,
    blocks(xx,zz){
      const [lx,lz]=coordinate([xx-site.gate[0],zz-site.gate[1]],[0,0],-site.yaw,1/site.fit);
      const reach=margin/site.fit;
      return lx>x-reach&&lx<endX+reach&&lz>z-reach&&lz<endZ+reach;
    }
  };
}

function addOldBuilding(scene,rocks,config,site){
  const model=config.makeLandmark(site.id);
  const layout=config.visits[site.id];
  const gate=coordinate(layout.gate,[0,0],site.yaw,site.fit);
  const origin=[site.gate[0]-gate[0],site.gate[1]-gate[1]];
  model.scale.set(site.fit,Math.max(.96,site.fit),site.fit);
  model.rotation.y=site.yaw;
  model.position.set(origin[0],.03,origin[1]);
  scene.add(model);
  rocks.push(...modelBarriers(model));
  return point=>{
    const local=coordinate([point[0]-origin[0],point[1]-origin[1]],[0,0],-site.yaw,1/site.fit);
    return inVisitArea({x:local[0],z:local[1]},layout.area);
  };
}

function addImported(scene,rocks,model,site){
  model.scale.setScalar(site.fit);
  model.rotation.y=site.yaw;
  model.position.set(site.gate[0],.04,site.gate[1]);
  scene.add(model);
  const asset=interiorAssets[site.id];
  rocks.push(...asset.rocks.map(piece=>collidable(piece,site)));
  return point=>{
    const [x,z]=coordinate([point[0]-site.gate[0],point[1]-site.gate[1]],[0,0],-site.yaw,1/site.fit);
    return Math.abs(x)<asset.halves&&z<-.43&&z>asset.back;
  };
}

function buildRoads(scene){
  const nine=[];
  const junctions=new Set();
  for(const {a,b,width,name} of pathEdges){
    const line=[pathNodes[a],pathNodes[b]];
    ribbon(scene,line,.022,width,0xc1b397,.044);
    ribbon(scene,line,.049,width*.88,0xeadcc2,.014);
    ribbon(scene,line,.059,.095,pathColor,.009);
    for(const index of [a,b]){
      if(junctions.has(index))continue;
      junctions.add(index);
      const [x,z]=pathNodes[index];
      cylinder(scene,x,.047,z,.5,.016,0xeadcc2,{sides:10});
    }
    if(name==='九曲巷'){
      nine.push({a,b});
      const yaw=heading(...line);
      for(const side of [-1,1]){
        const offset=(width/2+.32)*side;
        const p=line.map(at=>coordinate([offset,0],at,yaw));
        ribbon(scene,p,.32,.23,0xa36853,.58);
      }
    }
  }

  for(const stop of busStops){
    const [x,z]=stop.gate;
    block(scene,x,.08,z,2.1,.16,.83,0xd1cab2);
    const center=[x+1.13,z+.46];
    for(const dx of [-.72,.72])block(scene,center[0]+dx,1.05,center[1],.10,2.1,.13,0x43766c);
    block(scene,center[0],2.10,center[1],1.77,.12,.68,0x518b78);
  }
  return nine;
}

export async function makeLukangStreet(config,origin){
  const {GLTFLoader}=await import('../../vendor/loaders/GLTFLoader.js');
  const loader=new GLTFLoader();
  const imported=await Promise.all(Object.keys(interiorAssets).map(async id=>{
    const uri=new URL('./lukang-assets/'+id+'.glb',import.meta.url);
    return [id,(await loader.loadAsync(uri.href)).scene];
  }));
  return buildLukangStreet(config,origin,new Map(imported));
}

export function buildLukangStreet(config,origin,imported){
  const scene=daylight(0xc0d6cf);
  scene.fog=new T.FogExp2(0xc0d6cf,.011);
  block(scene,6,-.15,-3,350,.3,360,0xb0b58e);
  const rocks=[];
  const nine=buildRoads(scene);
  const venues=streetSites.map(record=>{
    const site={...record,yaw:(180-record.bearing)*Math.PI/180};
    const art=imported.get(site.id);
    const isInside=site.open?point=>nearest(point,nine).gap<.94:
      art?addImported(scene,rocks,art,site):addOldBuilding(scene,rocks,config,site);
    return {...site,isInside};
  });
  const first=sites.get(origin)??sites.get('lukang-ding-house');
  const start=first.open?first.gate:outside(first);
  const [x,z]=start;
  return {scene,rocks,bounds,start:{x,z},yaw:heading(start,pathNodes[first.node]),
    rotation:0,street:{venues,pathNodes,pathEdges,stops:[...streetSites,...busStops],townBoundary,route:routeThroughStreet,townAt,
      near(point){return venues.find(site=>site.isInside(point));},
      road(point){const hit=nearest(point);return hit.gap<3.5?hit.edge.name:'';},
      entry(point){return [...venues,...busStops].find(site=>distance(point,site.gate)<2.1);}}};
}
