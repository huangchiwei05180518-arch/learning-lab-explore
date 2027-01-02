import {wingPoint} from '../architecture/air-rim.js';
import {paint} from './approach-coast.js';
import * as T from '../../vendor/three.module.js';

// Follow the existing aircraft's wing stations with two high-visibility
// training stripes. Nothing is added to the parked exhibit after exit.
export function livery(field){
  const group=new T.Group();
  field.add(group);
  const ink=paint(group,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const marks=[.076,.296,.684,.827,1];
  const teal=0x087f80,navy=0x194960,mint=0x55c4b7,gold=0xffad33;
  for(const a of [-1,1]){
    const rib=(i,t,u,c)=>{
      const [x,y,z]=wingPoint(a,i,t),[r,s,v]=wingPoint(a,i+1,t);
      return ink.v(x+(r-x)*u,y+(s-y)*u+.009,z+(v-z)*u,c);
    };
    const panel=(i,start,end,c)=>{
      for(let j=1;j<marks.length;j++){
        const t=marks[j-1],b=marks[j];
        ink.quad(rib(i,t,start,c),rib(i,t,end,c),rib(i,b,end,c),rib(i,b,start,c));
      }
    };
    panel(3,.38,.46,mint);
    panel(3,.51,.89,teal);
    panel(3,.89,1,navy);
    panel(4,0,.39,navy);
    panel(4,.4,.79,gold);
    for(let i=1;i<4;i++){
      const tip=(j,t,delta)=>ink.v(...wingPoint(a,j,t).map((u,k)=>u+(k===1?.016:k===2?delta:0)),0x7393a1);
      ink.quad(tip(i,.684,-.022),tip(i+1,.684,-.017),tip(i+1,.684,.017),tip(i,.684,.022));
    }
    // Twin training lines trace the top of the centre fuselage.
    for(const [start,end,c] of [[.14,.235,navy],[.239,.296,teal]]){
      const point=(t,z)=>ink.v(a*.77*Math.sin(t),1.493+.759*Math.cos(t),z,c);
      ink.quad(point(start,-2.14),point(start,2.85),point(end,2.85),point(end,-2.14));
    }
  }
  const shape=ink.done();
  shape.userData.localGeometry=true;
  return group;
}
