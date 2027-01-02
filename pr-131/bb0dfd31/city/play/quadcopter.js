import * as T from '../../vendor/three.module.js';
import {paint} from './approach-coast.js';

export const tau=2*Math.PI;
const ink=new T.Color();
const tint=(c,k)=>ink.setHex(c).multiplyScalar(k).getHex();
const unit=(x,y,z)=>new T.Vector3(x,y,z);

// Batch each rigid part into one painted mesh. A free-spinning rotor
// is a separate part; its motor, skid, LED and arm share the fuselage.
export function fittings(dst,options){
  const face=paint(dst,options),{v,quad,rect}=face;
  function ring(x,y,z,r,R,c,n=36,from=0,arc=tau,rz=1){
    let a,b;
    for(let i=0;i<=n;i++){
      const t=from+arc*i/n,dx=Math.cos(t),dz=rz*Math.sin(t);
      const u=v(x+r*dx,y,z+r*dz,c),w=v(x+R*dx,y,z+R*dz,c);
      if(i)quad(a,b,w,u);
      a=u;b=w;
    }
  }
  function shaft(a,b,r,c,R=r,n=10,flat=1){
    const start=unit(...a),end=unit(...b),axis=unit().subVectors(end,start).normalize();
    const right=unit().crossVectors(axis,Math.abs(axis.y)>.88?unit(0,0,1):unit(0,1,0)).normalize();
    const up=unit().crossVectors(right,axis).multiplyScalar(flat);
    const p=v(...a,tint(c,.64)),q=v(...b,c);
    let prev,last;
    for(let i=0;i<=n;i++){
      const t=tau*i/n,d=right.clone().multiplyScalar(Math.cos(t)).addScaledVector(up,Math.sin(t));
      const hue=tint(c,.62+.31*d.y-.21*d.x-.12*d.z);
      const a1=v(...start.clone().addScaledVector(d,r).toArray(),hue);
      const b1=v(...end.clone().addScaledVector(d,R).toArray(),hue);
      if(i){
        quad(prev,a1,b1,last);
        quad(p,a1,prev);quad(q,last,b1);
      }
      prev=a1;last=b1;
    }
  }
  const drum=(x,y,z,r,h,c,top=r,n=16)=>shaft([x,y-h,z],[x,y,z],r,c,top,n);
  function lozenge(x,y,z,w,h,d,c){
    let row;
    for(const [rise,scale,k]of [[-1,.72,.36],[-.6,.96,.55],[.31,1,.85],[.85,.93,1],[1,.73,1.06]]){
      const next=[];
      for(let i=0;i<12;i++){
        const t=i*tau/12,spread=t=>Math.sign(t)*Math.abs(t)**.52*scale*.5;
        next.push(v(x+spread(Math.cos(t))*w,y+rise*h/2,z+spread(Math.sin(t))*d,tint(c,k-.13*Math.cos(t))));
      }
      for(let i=0;i<12;i++){
        const j=(i+1)%12;
        if(row)quad(row[i],row[j],next[j],next[i]);
        if(Math.abs(rise)===1&&i>0&&j)quad(next[0],next[i],next[j]);
      }
      row=next;
    }
  }
  return {...face,shaft,drum,lozenge,ring,rect};
}

const inkBlue=0x163142,rubber=0x253a41,chalk=0xfffbef,orange=0xff6222,steel=0x98b2be;
export function quadcopter(root){
  const craft=new T.Group();
  root.add(craft);
  const rig=fittings(craft),{lozenge,shaft,drum}=rig,rotors=[];
  lozenge(0,.007,0,.292,.163,.458,inkBlue);
  lozenge(0,.062,-.018,.305,.126,.492,chalk);
  lozenge(0,.104,.046,.191,.067,.271,steel);
  lozenge(0,.131,.052,.14,.024,.21,chalk);
  lozenge(0,.115,-.175,.184,.023,.06,orange);
  for(let i=-2;i<=2;i++){
    const c=i===2?0x799aa5:0x48ffd4;
    lozenge(i*.021,.146,.101,.013,.004,.019,c);
    lozenge(i*.026,.04,.224,.013,.033,.014,inkBlue);
  }
  for(const side of [-1,1]){
    const x=side*.124;
    lozenge(x,.021,-.199,.056,.064,.086,orange);
    shaft([x,.048,-.228],[x,.048,-.261],.029,inkBlue,.026,12);
    shaft([x,.048,-.26],[x,.048,-.263],.015,0x75d8f0);
    for(const dir of [-1,1]){
      const px=side*.322,pz=dir*.299;
      const accent=dir===1?0x20ffd2:orange;
      // Splayed skids, lower struts, power rail and two-tone arm tips.
      shaft([x*.76,-.016,dir*.107],[x*1.45,-.225,dir*.139],.019,steel,.013,7);
      shaft([x,.032,dir*.108],[px,.088,pz],.046,dir>0?steel:chalk,.029,8,.7);
      shaft([px*.78,.07,pz*.75],[px*.88,.079,pz*.865],.039,dir>0?inkBlue:orange,.037,8,.77);
      drum(px,.096,pz,.046,.069,rubber,.05);
      drum(px,.046,pz,.043,.017,accent,.048);
      drum(px,.12,pz,.049,.032,steel,.04);
      drum(px,.137,pz,.037,.023,inkBlue,.028);
      const motor=new T.Group();
      motor.position.set(px,.14,pz);motor.rotation.y=dir*.64+side*.83;
      craft.add(motor);
      const blades=fittings(motor);
      for(const n of [-1,1]){
        const p=n*side*dir;
        blades.shaft([0,0,0],[n*.21,.003,p*.024],.027,inkBlue,.016,6,.14);
        blades.shaft([n*.198,.003,p*.023],[n*.222,.003,p*.029],.017,orange,.012,6,.17);
      }
      blades.drum(0,.019,0,.021,.024,dir>0?steel:orange,.015,10);
      blades.done();
      const blur=fittings(motor,{transparent:true,opacity:.16,depthWrite:false});
      for(const r of [0,Math.PI])blur.ring(0,.005,0,.05,.219,0xbedfe3,14,r,2.72);
      rotors.push({motor,dir:dir*side,disc:blur.done()});
    }
    shaft([x*1.45,-.223,-.195],[x*1.45,-.223,.191],.014,inkBlue);
    for(const t of [-1,1])shaft([x*1.45,-.223,t*.134],[x*1.45,-.223,t*.178],.018,rubber);
  }
  // Vibration mount and suspended camera. Lens looks down for the survey.
  shaft([0,0,-.14],[0,-.094,-.14],.048,rubber);
  rig.done();
  const gimbal=new T.Group();gimbal.position.set(0,-.108,-.152);craft.add(gimbal);
  const lens=fittings(gimbal);
  lens.lozenge(0,-.112,-.152,.149,.12,.141,rubber);
  lens.shaft([0,-.108,-.207],[0,-.108,-.245],.056,0x487082,.051,20);
  lens.shaft([0,-.108,-.243],[0,-.108,-.252],.044,0x102339,.038,20);
  lens.shaft([0,-.108,-.252],[0,-.108,-.255],.027,0x1e6090,.024,20);
  lens.shaft([.009,-.097,-.254],[.009,-.097,-.258],.008,0xd7f7f6);
  lens.done().geometry.translate(0,.108,.152);
  const lift=fittings(root,{transparent:true,opacity:.32,depthWrite:false});
  lift.ring(0,0,0,0,.49,0x022337,24,0,tau,.69);
  const shade=lift.done();
  return {craft,rotors,shade,gimbal};
}
