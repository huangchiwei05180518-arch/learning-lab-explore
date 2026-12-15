import {fireSite,units} from './fire-plan.js';
import {contains} from './mall-plan.js';
import {mallRooms} from '../mall-layout.js';
import {builder} from '../district-world.js?v=island-streets-1';
import {batchMeshes} from '../world.js?v=island-streets-1';
import {districtById} from '../districts.js?v=island-streets-1';
import {limits,sceneBytes,disposeBlock} from './resources.js';

// Distant volumes use only the small common colour palette. No images,
// lettering, furniture or vehicle rigs are downloaded or allocated here.
function fireSilhouette(b){
  b.box(0xdfcfb7,-27.33,1.794,33.099,14.06,3.588,7.801);
  b.box(0xa82c2e,-27.33,3.164,37.411,14.06,1.059,.86);
  b.box(0x3e4955,-27.33,3.715,33.446,14.23,.216,8.756);
  b.box(0xdfcfb7,-30.975,5.294,33.295,6.741,3.203,8.472);
  b.box(0x34485b,-30.975,5.676,37.57,6.556,1.902,.202);
  b.box(0x9b3232,-30.975,6.931,33.476,6.857,.441,8.665);
  for(const unit of units){
    b.box(0x34485b,unit.x,1.348,37.062,2.56,2.685,.132);
    b.box(unit.id==='medical'?0xe8dec6:0xb03330,unit.x,.931,37.145,1.854,1.812,.127);
    b.box(0x34485b,unit.x,1.422,37.222,1.699,.712,.055);
  }
}
function mallSilhouette(b){
  b.box(0xdad1ba,-2.55,2.886,33.74,27.7,5.772,8.08);
  b.box(0x385b64,-2.55,4.14,37.916,27.702,2.86,.312);
  b.box(0x253445,-2.55,5.92,33.85,28.02,.273,8.62);
  b.box(0x3f7c79,-12.43,6.147,33.815,4.877,.294,6.05);
  for(const {x,w,color} of mallRooms){
    b.box(0x385b64,x,1.275,37.794,w-.544,2.441,.216);
    b.box(color,x,2.57,38.253,w-.281,.286,1.449);
    for(let i=-2;i<=2;i++)b.box(0xe2c294,x+i*(w-.35)*.2,4.14,38.12,.131,2.865,.206);
  }
}

// A block owns scenery only. Place IDs, visits, running experiments, door
// positions and player collision stay available independently of its LOD.
export const blocks=[
  {id:'fire',places:['fire-station'],bounds:fireSite,preview:fireSilhouette,
    load:()=>import('./firehouse.js').then(({firehouse})=>list=>firehouse(list,districtById.get('fire-station')))},
  {id:'mall',places:mallRooms.map(r=>r.id),bounds:[-16.4,11.3,29.7,38.12],preview:mallSilhouette,
    load:()=>import('./mall.js').then(m=>m.mall)},
  {id:'rail',places:[],bounds:[-109,-63,37,57],range:18,
    load:()=>import('../geography-scene.js?v=landmark-catalog-2').then(m=>m.makeTaichungStationExtension)}
];
export const streamedPlaces=new Set(blocks.flatMap(b=>b.places));
function distance({x,z,lift},[l,r,n,s]){
  return Math.hypot(Math.max(l-x,0,x-r),Math.max(n-z,0,z-s),Math.max(0,(lift||0)-8));
}
const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve));

export function createBlocks({scene,software,equipment,refresh}){
  const active=new Map();
  let revision=0;
  function discard(rec){
    rec.cancelled=true;
    if(rec.model)disposeBlock(rec.model,equipment);
    active.delete(rec.id);
    revision++;
  }
  function install(rec,model,lod){
    const size=sceneBytes(model,software);
    if(size.total>limits.resident){
      disposeBlock(model,equipment);
      throw new RangeError(rec.id+' exceeds the district limit');
    }
    if(rec.model)disposeBlock(rec.model,equipment);
    rec.model=model;rec.size=size;rec.lod=lod;
    model.visible=rec.visible;
    model.traverse(mesh=>{if(mesh.isMesh)equipment.register(mesh);});
    scene.add(model);
    revision++;
  }
  async function load(block,rec){
    rec.loading=true;
    const pieces=[];
    try{
      const build=await block.load();
      if(rec.cancelled)return;
      const result=build(pieces);
      // Yield between rooms. Abandon construction when the camera changes
      // neighbourhood, including during imports and intermediate frames.
      if(!result?.isGroup){
        for(const _ of result){
          await paint();
          if(rec.cancelled)return;
        }
      }
      if(!rec.cancelled)install(rec,result?.isGroup?result:batchMeshes(pieces),'near');
    }catch(error){
      if(!rec.cancelled){
        rec.failed=true;
        console.warn('District unavailable',block.id,error);
      }
    }finally{
      rec.loading=false;
      if(!rec.cancelled)refresh();
    }
  }
  function update(place,inside,camera){
    // Only two close blocks can be resident at once. Hysteresis keeps
    // crossing a shop threshold from rebuilding its neighbour every frame.
    const eye=place.mode==='overview'?{x:0,z:0}:place;
    const desired=blocks.map(block=>({block,d:distance(eye,block.bounds)}));
    // A workshop behind a solid wall is not a neighbour about to be entered.
    // This also avoids loading the entire mall from the duty desk window.
    const host=place.mode==='walk'&&!place.flying&&blocks.find(b=>contains(eye.x,eye.z,b.bounds,-.54));
    const nearIds=place.mode==='walk'?desired
      .filter(({block})=>!host||block===host)
      .filter(({block,d})=>d<(block.range??8.4)+(active.get(block.id)?.requested?2.05:0))
      .sort((a,b)=>a.d-b.d)
      .slice(0,Math.floor(limits.active/limits.resident)).map(({block})=>block.id):[];
    for(const {block,d} of desired){
      let rec=active.get(block.id);
      const near=nearIds.includes(block.id);
      const far=block.preview&&d<(place.flying?67:45);
      const visible=!inside||inside===block.id||(inside==='cinema'&&block.id==='mall');
      if(rec&&!near&&(rec.requested||!far)){discard(rec);rec=null;}
      if(!near&&!far)continue;
      if(!rec){
        rec={id:block.id,visible};
        active.set(block.id,rec);
        if(block.preview){
          const list=[];
          block.preview(builder(list));
          install(rec,batchMeshes(list,64),'far');
        }
      }
      if(rec.visible!==visible){rec.visible=visible;revision++;}
      if(near&&!rec.requested){rec.requested=true;load(block,rec);}
      if(!rec.model)continue;
      rec.model.visible=visible;
      if(visible&&rec.lod==='near'){
        const room=block.id==='mall'&&!place.flying&&place.elevation===0&&place.z>32.73&&place.z<36.99
          ?mallRooms.find(r=>place.x>=r.left&&place.x<=r.right):null;
        for(const mesh of rec.model.children){
          // Two shops along the same side of a corridor cannot see
          // each other's fittings through their common rear wall.
          if(mesh.userData.shop){
            if(!mesh.userData.channel)mesh.visible=true;
            if(room&&room.id!==mesh.userData.shop)mesh.visible=false;
            if(!mesh.visible)continue;
          }
          if(mesh.userData.architecture!=='detail')continue;
          const sphere=mesh.geometry.boundingSphere;
          mesh.visible=camera.position.distanceToSquared(sphere.center)<(sphere.radius+9)**2;
        }
      }
    }
    return revision;
  }
  function status(place){
    if(place.mode!=='walk'||place.flying)return '';
    let nearest,range=6.98;
    for(const block of blocks){
      const d=distance(place,block.bounds);
      if(block.places.length&&d<range){nearest=block;range=d;}
    }
    if(!nearest)return '';
    const rec=active.get(nearest.id);
    return rec?.failed?'failed':rec?.lod==='near'?'':'loading';
  }
  return {update,status,
    get rail(){return active.get('rail')?.model;},
    visible(){return [...active.values()].flatMap(r=>r.model?.visible?r.model.children:[]);},
    sizes(){return [...active.values()].map(({id,lod,size})=>({id,lod,...size}));},
    close(){for(const rec of active.values())discard(rec);}
  };
}
