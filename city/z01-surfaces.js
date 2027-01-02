import {lawn,paving} from './ground-finish.js';
import {approaches,earth,northWalk,waterWalk,rise,gauges,fork,tower,waterBed,postOffice,postWalk} from './architecture/z01-ground.js';
import {emergencyApron,notch,dockX,refugeX,responseRoute,traceLine} from './architecture/priority-lane.js';

const charcoal=0x294844,oak=0xad7850,brass=0xe6b25b,blue=0x276da4;
const turf=(x,z)=>[x,rise(x,z)-.015,z];
// A continuous edge, mitered at the bends. Neither route is a row of
// overlapping boxes. The two inlays meet at the fork north of the grove.
function greenway(surface,spur=false){
  const points=spur?[...waterWalk,[tower.axis,tower.desk-.4]]:northWalk.map(([x,z])=>[x,z>0?-.28:z]);
  const unit=(i,j)=>{
    const dx=points[j][0]-points[i][0],dz=points[j][1]-points[i][1],d=Math.hypot(dx,dz);
    return [dz/d,-dx/d];
  };
  const bands=spur?[-.723,-.68,-.575,.575,.68,.723]:[-.746,-.702,-.609,.609,.702,.746];
  const strips=points.map(([x,z],i)=>{
    const [a,b]=i?unit(i-1,i):unit(0,1);
    const [c,d]=i<points.length-1?unit(i,i+1):[a,b],k=1+a*c+b*d;
    return bands.map(w=>{
      const u=x+w*(a+c)/k,v=z+w*(b+d)/k;
      return [u,rise(u,v)+(spur?.055:z> -1?.098:.046),v];
    });
  });
  for(const side of spur?[0]:[0,1]){
    const panel=[[],[],[]];
    for(let i=1;i<strips.length;i++){
      if(Number(points[i][0]>0)!==side)continue;
      const p=strips[i-1],q=strips[i];
      for(let k=0;k<5;k++)panel[Math.min(k,4-k)].push(...p[k],...q[k],...p[k+1],...p[k+1],...q[k],...q[k+1]);
    }
    surface(panel[0],charcoal);surface(panel[1],spur?tower.color:approaches[side].color);surface(panel[2],paving);
  }
}
function postSpur(surface){
  const [x,z0]=postWalk[0],[,z1]=postWalk.at(-1);
  const bands=[-.84,-.78,-.66,.66,.78,.84];
  const panel=[[],[],[]];
  const row=z=>bands.map(w=>[x+w,rise(x+w,z)+.058,z]);
  const p=row(z0),q=row(z1);
  for(let k=0;k<5;k++)panel[Math.min(k,4-k)].push(...p[k],...q[k],...p[k+1],...p[k+1],...q[k],...q[k+1]);
  // Forecourt paving apron in front of the postboxes and parcel locker
  const [fx0,fx1,fz0,fz1]=[x-2.45,x+2.45,z1+.05,z1+1.55];
  const c0=[fx0,rise(fx0,fz0)+.052,fz0],c1=[fx1,rise(fx1,fz0)+.052,fz0],
    c2=[fx0,rise(fx0,fz1)+.052,fz1],c3=[fx1,rise(fx1,fz1)+.052,fz1];
  panel[2].push(...c0,...c2,...c1,...c1,...c2,...c3);
  surface(panel[0],charcoal);surface(panel[1],postOffice.color);surface(panel[2],paving);
}
export function surveyGround(b,surface){
  for(const [xs,zs] of earth){
    const mesh=[];
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x=xs[i-1],z=zs[j-1],r=xs[i],s=zs[j];
      mesh.push(...turf(x,z),...turf(x,s),...turf(r,z),...turf(r,z),...turf(x,s),...turf(r,s));
    }
    surface(mesh,lawn);
  }
  greenway(surface);greenway(surface,true);postSpur(surface);
  const [splitX,splitZ]=waterWalk[0];
  b.rod(paving,splitX,.043,splitZ,1.081,.064,1.081);
  b.rod(charcoal,splitX,.078,splitZ,.341,.014,.341);
  b.rod(brass,splitX,.089,splitZ,.257,.011,.257);
  // A low planted edge gives a visible boundary behind the meter.
  const {x:bx,z:bz,w,d,h}=waterBed;
  b.box(0xb3ab8e,bx,.413,bz,w,.435,d);
  b.box(charcoal,bx,.641,bz,w,.049,d);
  b.rod(0x8d6644,bx-.584,1.364,bz,.108,1.413,.108);
  b.ball(0x387866,bx-.601,h-.942,bz,.643,.942,.418);
  b.ball(0x639355,bx-.228,2.242,bz,.534,.537,.4);
  for(const [dx,r,leaf]of [[-.872,.375,0x5f8649],[-.37,.26,0x8dac54],[.275,.405,0x558354],[.836,.349,0x758e42]])
    b.ball(leaf,bx+dx,.627+r*.655,bz,r,r*1.44,r);
  // The low cross-pipe is the fixed +0.88 m datum. It also marks the
  // closest safe reading position, even while the detail is streaming.
  const {axis,desk,outlet}=tower;
  const tap=desk+.796;
  b.rod(charcoal,axis,outlet,tap,.068,1.153,.068,0,0,Math.PI/2);
  for(const side of [-1,1]){
    const u=axis+.501*side;
    b.rod(blue,u,.57,tap,.073,.652,.073);
    for(const y of [.421,.829])b.rod(brass,u,y,tap,.084,.073,.084);
  }
  // Low datum posts. Both faces use the existing street sign atlas.
  for(const {x,z,color,id} of approaches){
    const y=rise(x,z);
    b.box(charcoal,x,y+.72,z,1.153,1.49,.159);
    for(const sign of [-1,1]){
      b.box(oak,x+sign*.537,y+.77,z,.14,1.49,.209);
      b.box(color,x+sign*.378,y+.795,z,.086,1.37,.163);
    }
    // Route diagram on each face. Mirror the route relative to the
    // viewer on the way back, without mirroring any lettering.
    for(const face of [-1,1]){
      const plate=(u,v,w,h,tint,angle=0)=>
        b.box(tint,x+u,y+v,z+face*.093,w,h,.012,0,0,angle);
      if(id==='water-path'){
        // The common face is read from opposite sides. Point west
        // towards the waterworks and east towards the return walk.
        plate(0,.824,.66,.068,paving);
        for(const side of [-1,1])plate(-face*.219,.824+side*.112,.346,.069,paving,face*side*.786);
      }else if(x===0){
        plate(0,.613,.064,.441,paving);
        for(const side of [-1,1]){
          plate(side*.148,.921,.404,.084,side<0?0x6bdbb7:0xffba76,side*.72);
          plate(side*.288,1.151,.084,.193,side<0?0x6bdbb7:0xffba76);
        }
      }else{
        plate(0,.754,.063,.611,paving);
        for(const side of [-1,1])plate(side*.116,.981,.367,.062,paving,-side*.764);
      }
      b.box(brass,x,y+.383,z+face*.104,.126,.126,.02,0,0,.785);
    }
    b.box(brass,x,y+1.824,z,1.288,.043,.24);
    b.box(0x877d68,x,y+.053,z,1.293,.159,.267);
  }
  // Survey flags on the two coloured margins; short riparian tufts
  // frame the low strip without putting opaque fencing across the view.
  for(const [x,z] of gauges){
    b.rod(charcoal,x,.22,z,.104,.475,.104);
    b.rod(brass,x,.48,z,.118,.07,.118);
  }
  for(const side of [-1,1]){
    for(let j=0;j<10;j++){
      const x=side*(1.85+j*.96),z=-15.6+.42*Math.sin(j*4.8);
      b.ball(j%2?0x739372:0x557d62,x,.042,z,.49,.17+j%3*.05,.41);
      b.cone(j%2?0xc2b665:0x7e9959,x+.13,.23,z+.08,.134,.57,.134,0,0,side*.16);
    }
  }
  // A brass and enamel compass, flush with both approaches at the
  // crossing. The long point faces geographic north (-Z).
  const z=fork[1],y=rise(0,z)+.062;
  b.rod(charcoal,0,y,z,.925,.034,.925,-.019);
  b.rod(brass,0,y+.02,z,.854,.01,.854,-.019);
  b.rod(charcoal,0,y+.033,z,.756,.012,.756,-.019);
  for(const side of [1,-1]){
    const Y=y+.065;
    surface([-.18,Y,z,0,Y,z+.06*side,0,Y+.009*side,z-.621*side,0,Y,z+.06*side,.18,Y,z,0,Y+.009*side,z-.621*side],side===1?brass:paving);
  }
  blues(b,surface);
}

function blues(b,surface){
  const [l,r,n,s]=emergencyApron;
  const [a,d]=notch;
  b.box(0x858980,(l+r)/2,.027,(n+d)/2,r-l,.171,d-n);
  b.box(0x858980,(l+a)/2,.027,(d+s)/2,a-l,.171,s-d);
  // Keep the existing public forecourt and the crossing above the surface.
  b.box(0x858980,(r-18.34)/2,.019,15.55,-18.34-r,.143,3.22);
  for(const sign of [-1,1]){
    b.box(paving,dockX+sign*1.313,.122,18.01,.075,.01,8.49);
    b.box(brass,dockX+sign*1.016,.126,21.98,.515,.013,.09);
  }
  const lane=[],edge=[];
  const line=(sink,x,z,y,a,w,d)=>{
    const c=Math.cos(a),s=Math.sin(a);
    const v=(u,t)=>[x+c*u+s*t,y,z-s*u+c*t];
    sink.push(...v(-w,-d),...v(-w,d),...v(w,-d),...v(w,-d),...v(-w,d),...v(w,d));
  };
  let dist=0,next=4.97;
  for(const p of traceLine(responseRoute,.15)){
    dist+=p.m;
    if(dist<next||p.reverse)continue;
    next+=1.29;
    const {x,z,yaw}=p;
    const y=z>=39.53?.089:z>=37.45?.144:z>=16.39&&x> -20?.169:
      x< -34&&z>=13.99?.124:x< -26.5&&x> -32.65?.106:.167;
    line(edge,x,z,y,yaw,.105,.313);
    line(lane,x,z,y+.008,yaw,.067,.284);
  }
  // Cross is on the loading bay only. The striped pedestrian refuge is
  // offset from the loading position so the patient exit remains open.
  line(edge,dockX,20.41,.153,0,.592,.592);
  for(const a of [0,Math.PI/2])line(lane,dockX,20.41,.164,a,.149,.476);
  for(let j=0;j<7;j++)line(edge,refugeX,14.24+j*1.22,.137,0,.463,.21);
  surface(edge,paving);surface(lane,blue);
}
