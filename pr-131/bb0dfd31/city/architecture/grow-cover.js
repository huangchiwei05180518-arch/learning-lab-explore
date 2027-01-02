// Single skin with a polygonal frame. The two covers meet above the
// middle bed, and the original trellis takes all the loads. No extra posts.
import {shell} from './shell.js';
import {trolleyHome} from './farm-plan.js';

const radius=2.158,depth=2.924,ledge=2.692;
const green=0x105647,metal=0x357269,ivory=0xe4e9cb,moss=0x86b78f,bronze=0xb47c41;
export function farmCrown(x,z){
  const u=(Math.abs(x)-radius)/radius,v=z/depth;
  return ledge+1.016*Math.sqrt(Math.max(0,(1-u*u)*(1-.686*v*v)));
}

// Trim the hexagonal net to the four existing edges. Adjacent cells then
// share perimeter vertices even at the valley and the two entrance arches.
function crop(path,axis,sign,limit){
  const out=[];
  for(let k=0;k<path.length;k++){
    const a=path[k],b=path[(k+1)%path.length];
    const d=a[axis]*sign-limit,e=b[axis]*sign-limit;
    if(d<=0)out.push(a);
    if(d*e<0)out.push(a.map((v,i)=>v+(b[i]-v)*d/(d-e)));
  }
  return out;
}
function cells(r,draw){
  const n=Math.ceil(radius/(1.5*r)),h=r*Math.sqrt(3),m=Math.ceil(depth/h)+1;
  const corners=Array.from({length:6},(_,k)=>[Math.cos(k*Math.PI/3)*r,Math.sin(k*Math.PI/3)*r]);
  for(let i=-n;i<=n;i++){
    for(let j=-m;j<=m;j++){
      const x=1.5*r*i,z=(j+.5*(i&1))*h;
      let rim=corners.map(([a,b])=>[a+x,b+z]);
      for(const s of [-1,1])rim=crop(crop(rim,0,s,radius),1,s,depth);
      if(rim.length>=3)draw(rim,i,j);
    }
  }
}
export function covers(s,near){
  const {tube,glassFace,box}=s;
  const framed=new Set();
  for(const a of [-1,1]){
    const point=([u,v])=>{
      const x=radius*a+u;
      return [x,farmCrown(x,v),v];
    };
    cells(near ? .533:.902,(path,i,j)=>{
      const corners=path.map(point);
      const center=point([0,1].map(k=>path.reduce((t,p)=>t+p[k],0)/path.length));
      center[1]+=near ? .031:.009;
      const color=[0x9ce1cf,0xb3e5db,0x78c7c6][(i+j+21)%3];
      for(let k=0;k<corners.length;k++){
        const p=corners[k],q=corners[(k+1)%corners.length];
        glassFace(color,p,center,q);
        const key=[p,q].map(t=>t.map(v=>Math.round(v*1e4)).join('/')).sort().join(':');
        if(framed.has(key))continue;
        framed.add(key);
        const end=Math.abs(Math.abs(p[2])-depth)<.001&&p[2]===q[2];
        const side=Math.abs(p[0]-q[0])<.001&&Math.abs(Math.sin(p[0]*Math.PI/(radius*2)))<.001;
        const rim=end||side;
        const r=rim ? .046:near ? .021:.034;
        tube(rim?green:near?ivory:metal,p,q,r,r,near?6:4);
        if(end){
          const bottom=([x,,z])=>[x,ledge-.038,z];
          glassFace(0x79bec0,p,q,bottom(q),bottom(p));
        }
      }
    });
    for(const z of [-depth,depth]){
      const x=radius*a;
      box(green,x,ledge-.032,z,2*radius,.114,.096);
      if(near)for(const d of [-1,1]){
        const u=x+.842*d;
        tube(metal,[u,ledge-.072,z],[u,farmCrown(u,z)-.013,z],.026,.026,6);
        tube(ivory,[x,ledge,z],[u,farmCrown(u,z)-.058,z],.017,.017,5);
      }
    }
    if(near)for(const z of [-2.648,0,2.648]){
      const center=radius*a;
      tube(metal,[0,ledge,z],[2*center,ledge,z],.046,.046,7);
      for(const d of [-1,1]){
        const x=center+d*1.054;
        // A light triangular web over each cross-tie.
        tube(moss,[center,ledge,z],[x,farmCrown(x,z)-.068,z],.027,.027,5);
        tube(green,[x,ledge,z],[x,farmCrown(x,z)-.061,z],.023,.023,5);
      }
    }
  }
  for(const a of [-1,0,1]){
    // Box gutters and visible downpipes keep the entrance and both aisles clear.
    box(green,a*radius*2,2.648,0,.133,.113,depth*2+.109);
    if(near){
      box(bronze,a*radius*2,2.714,0,.092,.025,depth*2+.093);
      if(a){
        const x=4.25*a,z=-2.648;
        tube(metal,[x,2.657,z],[x-.084*a,2.339,z],.049,.049,7);
        tube(metal,[x-.084*a,2.339,z],[x-.084*a,.301,z],.047,.047,7);
        tube(metal,[x-.084*a,.301,z],[x-.337*a,.174,z+.234],.047,.047,7);
      }
    }
  }
}

// From the shop corner the carrier is still in plain sight, even
// though the greenhouse tools have been released. One street mesh
// shares the parked pose. Lamps, axles and controls stay in the rig.
export function parkedCarrier(s){
  const {box,tube}=s;
  const {x,y,z,yaw}=trolleyHome;
  const dark=0x18272c,orange=0xe96121;
  s.group(x,y,z,yaw,()=>{
    box(dark,0,.341,0,.76,.194,1.91);
    box(orange,0,.606,.655,.843,.306,.568,.118);
    box(dark,0,.563,.933,.671,.176,.065);
    box(green,0,.666,-.672,.941,.33,.667);
    box(0xbe843e,0,.861,-.693,.661,.171,.472);
    box(dark,0,.772,-.144,.519,.647,.198);
    for(const a of [-1,1]){
      for(const [offset,d] of [[.331,.672],[.407,-.658]]){
        const at=t=>[a*(offset+t),.193,d];
        tube(dark,at(-.081),at(.081),.191,.191,8);
        tube(metal,at(.081),at(.1),.102,.102,7);
      }
      box(0xe0edda,a*.299,.621,.969,.168,.081,.035);
      const post=.417*a;
      tube(dark,[post,.416,-.269],[post,1.73,-.334],.039,.039,5);
      tube(dark,[post,.66,.665],[post,1.73,.489],.039,.039,5);
    }
    box(dark,0,1.696,.101,1.01,.074,1.067);
    box(0xffedc8,0,1.75,.101,1.025,.063,1.077);
  });
}

export function fieldShelter(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    covers(s,false);
    parkedCarrier(s);
    s.finish();
  });
}
