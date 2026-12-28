import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {duringBuild,disposeBlock} from '../architecture/resources.js';
import {spaceCentre as site} from '../architecture/sites.js';
import {orbitalStation} from './orbital-station.js';
import {smooth} from './journey.js';

const silver=0xcad6dd,ivory=0xfff4e3,pi=Math.PI;
function model(fn){
  const list=[],s=studio(list);
  fn(s);s.finish();
  const group=new T.Group();group.add(...list);
  return group;
}
function recoveryChute({tube,face}){
  const p=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
  for(let i=0;i<24;i++){
    const a=i*pi/12,b=(i+1)*pi/12;
    if(i%2===0)tube(silver,p(a,.294,1.08),p(a,3.331,6.93),.014,.023,5);
    for(let j=0;j<5;j++){
      const r=j=>3.34*Math.cos(j*.286);
      const h=j=>6.92+1.88*Math.sin(j*.286);
      const c=i%4<2?0xef5a25:ivory;
      const A=p(a,r(j),h(j)),B=p(b,r(j),h(j)),C=p(b,r(j+1),h(j+1)),D=p(a,r(j+1),h(j+1));
      face(c,A,B,C,D);face(c,D,C,B,A);
    }
  }
}
function exhaust(){
  const plume=new T.Group();
  for(const [r,h,color,opacity] of [[.43,2.81,0xfff4cf,.97],[.57,4.22,0xffb35f,.625],[.72,5.612,0xff642a,.31]]){
    const mesh=new T.Mesh(new T.CylinderGeometry(r,.018,h,12),
      new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
    mesh.position.y=-h/2;plume.add(mesh);
  }
  return plume;
}

export function hardware(pad){
  const meter={peak:0,bytes:0},[x,z]=site.pad,deck=site.padFloor;
  const owned=new T.Group(),station=duringBuild(meter,orbitalStation),{lab}=station;
  const chute=duringBuild(meter,()=>model(recoveryChute));
  const plume=exhaust();
  owned.add(lab,chute,plume);
  const craft=new T.Group(),stack=new T.Group(),items=new Map(),originals=[];
  const doors=[],parts=[],ownedSkin=new Map(),skins=[];
  // Never fade the source meshes on the launch pad. The brief blend
  // belongs only to the approaching camera and reuses their buffers.
  function dissolve(amount){
    for(const [copy,skin] of skins){
      if(amount===0){copy.material=skin;continue;}
      if(!ownedSkin.has(skin)){
        const layer=skin.clone();
        layer.onBeforeCompile=skin.onBeforeCompile;
        layer.transparent=true;
        ownedSkin.set(skin,layer);
      }
      copy.material=ownedSkin.get(skin);
      copy.material.opacity=1-amount;
    }
  }
  // Borrow just the buffers. Render clones have their own matrices, no new
  // vertex or image storage. Only the district may dispose these geometries.
  for(const mesh of pad.children){
    const id=mesh.userData.spacecraft;
    if(!id)continue;
    originals.push([mesh,mesh.visible,mesh.position.clone()]);
    if(id==='arm'||id==='door'){
      (id==='arm'?parts:doors).push(mesh);
      continue;
    }
    mesh.visible=false;
    const g=items.get(id)||new T.Group();
    if(!g.parent){items.set(id,g);stack.add(g);}
    const copy=mesh.clone();copy.visible=true;
    skins.push([copy,mesh.material]);
    copy.position.set(-x,-deck,-z);g.add(copy);
  }
  // The origin of the vehicle frame is in the middle of the crew capsule.
  stack.position.y=-11.862;craft.add(stack);
  const actors=new T.Scene();
  actors.add(craft,owned);
  function prepare(t){
    for(const d of doors)d.visible=t<-9.46;
    for(const a of parts){
      a.position.z=-2.192*smooth(-4.92,-2.031,t);
      a.visible=t< -2.118;
    }
  }
  function update({t,back,progress:ret,elapsed,h},pos,angle,show,approach,cockpit=0){
    const split=smooth(22,31,t),release=smooth(0,.235,ret);
    craft.position.copy(pos);
    craft.rotation.z=-angle;
    const fade=smooth(.247,.56,cockpit);
    craft.visible=show&&fade<1;
    if(craft.visible)dissolve(fade);
    items.get('booster').position.y=items.get('feet').position.y=-36*split-31*release;
    items.get('booster').position.x=items.get('feet').position.x=-9.68*split;
    items.get('service').position.y=-31*release;
    for(const id of ['feet','booster'])items.get(id).visible=split<1&&release<1;
    items.get('service').visible=release<1;
    plume.visible=craft.visible&&t>0&&t<44.56&&!back;
    if(plume.visible){
      const s=smooth(0,.574,t)*(1-smooth(41,44.56,t));
      const stage=t>=22.773;
      const w=stage?.643:1;
      plume.scale.set(w*w*s,w*(1+.112*Math.sin(elapsed*49))*s,w*w*s);
      plume.position.set(0,(stage?7.308:-.011)-11.862,0).applyQuaternion(craft.quaternion).add(pos);
      plume.quaternion.copy(craft.quaternion);
    }
    chute.visible=craft.visible&&back&&t>0&&h<6.99&&ret>.352;
    if(chute.visible){
      chute.position.copy(pos);
      const size=(1-smooth(4.22,7,h))*smooth(.352,.57,ret)*(1-.921*smooth(.966,1,ret));
      chute.scale.set(size,size,size);
    }
    lab.visible=t>36&&ret<.39&&approach<1;
    if(lab.visible){
      const distance=1.341+14.181*(1-smooth(36,50,t))+6.672*(1-smooth(50,57,t))+125*smooth(0,.374,ret);
      lab.position.copy(pos);lab.position.x+=distance;
      lab.position.z-=Math.max(0,50-t)**2*1.79;
      lab.rotation.y=-.271*(1-smooth(50,56,t));
      lab.rotation.z=-.117*(1-smooth(51,57,t));
    }
  }
  function dispose(){
    for(const [mesh,visible,position] of originals){mesh.visible=visible;mesh.position.copy(position);}
    for(const skin of ownedSkin.values())skin.dispose();
    ownedSkin.clear();craft.clear();actors.clear();disposeBlock(owned);
  }
  // Only the first flight frame after a tour needs the exterior again.
  const resume=()=>station.docked&&duringBuild(meter,station.restore)?meter.peak:0;
  return {actors,owned,board:station.board,resume,prepare,update,dispose,peak:meter.peak};
}
