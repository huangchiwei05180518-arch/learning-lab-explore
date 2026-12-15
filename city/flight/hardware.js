import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {duringBuild,disposeBlock} from '../architecture/resources.js';
import {spaceCentre as site} from '../architecture/sites.js';
import {smooth} from './journey.js';

const silver=0xcad6dd,ivory=0xfff4e3,slate=0x657988,iron=0x203952,gold=0xe9a34b,amber=0xb96a36,
  ink=0x0c192c,glass=0x397e9c,pi=Math.PI;
function model(fn){
  const list=[],s=studio(list);
  fn(s);s.finish();
  const group=new T.Group();group.add(...list);
  return group;
}
// A compact, imaginary station. The viewer approaches along +X. Zero is
// the face of its docking ring; the cupola looks down from the second node.
function orbitalLab({tube,box,ring,oval}){
  const hull=(c,l,r,d,e=d)=>tube(c,[l,0,0],[r,0,0],d,e,22);
  const module=(a,b,r)=>{
    hull(slate,a,b,r*.875);
    hull(ivory,a+.087,b-.087,r);
    for(const x of [a+.143,b-.143]){
      hull(silver,x-.084,x+.082,r+.043);
      hull(iron,x-.025,x+.025,r+.065);
    }
    for(let i=0;i<8;i++){
      const y=r*Math.sin(i*pi/4),z=r*Math.cos(i*pi/4);
      tube(silver,[a+.239,y,z],[b-.239,y,z],.025,.025,6);
    }
    for(const k of [-1,1]){
      const y=.324*r*k,z=.965*r;
      tube(gold,[a+.314,y,z],[b-.298,y,z],.023,.023,6);
    }
  };
  hull(iron,0,.318,.438);hull(gold,.022,.101,.458);
  hull(silver,.23,.651,.409,.766);
  module(.611,2.92,.702);hull(iron,2.86,3.443,.514);module(3.36,5.883,.974);
  hull(slate,5.773,6.22,.641);module(6.102,9.319,.811);
  hull(silver,9.26,9.839,.691,.443);hull(iron,9.813,9.89,.456);
  for(let j=0;j<4;j++){
    const x=1.213+j*1.851;
    tube(iron,[x,0,.552],[x,0,.86],.193,.191,14);
    tube(glass,[x,0,.858],[x,0,.897],.163,.153,14);
    ring(silver,x,0,.914,.178,.028);
  }
  // A glass observation blister, its sunshades and the scientific work bay.
  tube(ivory,[4.424,-.699,0],[4.424,-1.376,0],.602,.566,18);
  tube(ink,[4.424,-1.321,0],[4.424,-1.794,0],.621,.387,12);
  tube(glass,[4.424,-1.753,0],[4.424,-1.821,0],.363,.327,16);
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    const point=(r,y)=>[4.424+r*Math.sin(a),y,r*Math.cos(a)];
    tube(silver,point(.637,-1.32),point(.376,-1.813),.036,.036,6);
  }
  tube(silver,[4.424,.831,0],[4.424,2.315,0],.519,.464,16);
  tube(slate,[4.424,2.288,0],[4.424,2.431,0],.569,.575,16);
  tube(gold,[4.424,.991,.314],[4.424,2.41,.314],.057);
  // Stationary folding arm and an antenna, offset from the docking axis.
  const joints=[[2.611,.465,.406],[2.727,1.642,1.05],[1.489,2.291,1.168],[.983,1.991,1.31]];
  for(let i=1;i<joints.length;i++){
    tube(ivory,joints[i-1],joints[i],.069);
    oval(slate,...joints[i],.128,.128,.128);
  }
  tube(silver,[8.59,.575,0],[8.59,1.689,.428],.088);
  tube(ivory,[8.59,1.516,.249],[8.59,1.833,.665],.095,.627,20);
  tube(slate,[8.59,1.796,.604],[8.59,1.84,.672],.611,.578,20);
  tube(silver,[8.59,1.814,.627],[8.59,2.176,1.16],.032);
  oval(gold,8.59,2.176,1.16,.094,.094,.095);
  for(const side of [-1,1]){
    const y=h=>h*side;
    // Open truss. Both broad faces share the same three rails.
    for(const [dx,z] of [[-.242,0],[.242,0],[0,-.411]]){
      tube(silver,[7.7+dx,y(.687),z],[7.7+dx,y(9.54),z],.058,.058,6);
    }
    for(let i=0;i<18;i++){
      const d=i%2?.24:-.24;
      tube(ivory,[7.7+d,y(.851+i*.48),0],[7.7-d,y(.851+(i+1)*.48),0],.037,.037,5);
    }
    for(let j=0;j<3;j++)box(ivory,9.055,y(1.726+j*.711),-.31,2.26,.641,.087);
    for(const pivot of [4.907,8.412]){
      tube(amber,[7.69,y(pivot-.318),0],[7.69,y(pivot+.319),0],.319,.317,12);
      tube(silver,[1.42,y(pivot),0],[13.877,y(pivot),0],.062,.062,7);
      for(const dir of [-1,1]){
        const x=7.69+dir*3.515;
        box(gold,x,y(pivot),0,5.661,2.664,.065);
        for(const lane of [-1,1]){
          const v=y(pivot)+lane*.663;
          box(iron,x,v,-.033,5.608,1.237,.067);
          box(0x183f75,x,v,.054,5.557,1.227,.069);
          for(let j=0;j<11;j++){
            const q=x+(j-5)*.501;
            box((j+side)%3?0x285997:0x306baa,q,v,.087,.472,1.189,.035);
          }
          for(const k of [-1,1])box(0x7396b8,x,v+k*.229,.107,5.508,.021,.016);
        }
      }
    }
  }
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
  const owned=new T.Group(),lab=duringBuild(meter,()=>model(orbitalLab));
  const chute=duringBuild(meter,()=>model(recoveryChute));
  const plume=exhaust();
  owned.add(lab,chute,plume);
  const craft=new T.Group(),stack=new T.Group(),items=new Map(),originals=[];
  const doors=[],parts=[];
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
  function update({t,back,progress:ret,elapsed,h},pos,angle,show,approach){
    const split=smooth(22,31,t),release=smooth(0,.235,ret);
    craft.position.copy(pos);
    craft.rotation.z=-angle;
    craft.visible=show;
    items.get('booster').position.y=items.get('feet').position.y=-36*split-31*release;
    items.get('booster').position.x=items.get('feet').position.x=-9.68*split;
    items.get('service').position.y=-31*release;
    for(const id of ['feet','booster'])items.get(id).visible=split<1&&release<1;
    items.get('service').visible=release<1;
    plume.visible=show&&t>0&&t<44.56&&!back;
    if(plume.visible){
      const s=smooth(0,.574,t)*(1-smooth(41,44.56,t));
      const stage=t>=22.773;
      const w=stage?.643:1;
      plume.scale.set(w*w*s,w*(1+.112*Math.sin(elapsed*49))*s,w*w*s);
      plume.position.set(0,(stage?7.308:-.011)-11.862,0).applyQuaternion(craft.quaternion).add(pos);
      plume.quaternion.copy(craft.quaternion);
    }
    chute.visible=show&&back&&t>0&&h<6.99&&ret>.352;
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
    craft.clear();actors.clear();disposeBlock(owned);
  }
  return {actors,owned,prepare,update,dispose,peak:meter.peak};
}
