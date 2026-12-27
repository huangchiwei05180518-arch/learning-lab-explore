import * as T from '../../vendor/three.module.js';
import {paint} from './approach-coast.js';
import {ease,clamp} from './downhill.js';

const tau=2*Math.PI,white=0xfffcf1,blue=0x0968be,red=0xea3c28,sea=0x08765f,ink=0x22486a;
const sides=[-1,1];
const randomSource=()=>{
  let n=72349;
  return ()=>((n=n*16807%2147483647)/2147483647);
};
function terrain(root,p,night,random){
  const snow=paint(root);
  const {quad,v}=snow;
  const rows=Math.ceil((p.length+18)*2),edge=4;
  const ice=night?0x96bcd1:0xe1f1f9,grey=night?0x7a9fbc:0xc3ddf2,crust=night?0xaacde1:0xf6fcff;
  function bank(x,d){
    const a=Math.abs(x);
    const mid=p.height(d);
    const apron=p.length+7.58+.19*Math.cos(x*.77);
    if(a<=edge&&d>=-6&&d<=apron)return mid;
    const k=clamp((a-edge)/2.95);
    const end=Math.max(ease((-6-d)/2),ease((d-apron)/2));
    const weight=Math.max(end,ease(k));
    const shift=.62+Math.sin(d*1.6+x)*.07+.17*Math.sin(d*.58);
    return mid+(p.ground(x,d)-.22-mid)*weight+shift*Math.sin(k*Math.PI)*(1-end);
  }
  // Stitch the drifts to the trail instead of overlaying a white plane.
  // The interior of each row is planar, so ski tracks follow it exactly.
  let row;
  for(let i=0;i<=rows;i++){
    const d=-8+i*.5,cur=[];
    for(const [j,x] of [-7,-6.35,-5.63,-4.86,-4,-3.65,-3.18,-2,-1,0,1,2,3.18,3.65,4,4.86,5.63,6.35,7].entries()){
      const a=Math.abs(x),t=a>4,offset=t&&a<7?(random()-.5)*.29:0;
      const color=t?[grey,ice,crust,ice][Math.floor(random()*4)]:a>=3.65?grey:a>3?ice:crust;
      cur.push(v(x+offset,bank(x+offset,d),-d,color));
      if(i&&j)quad(row[j-1],row[j],cur[j],cur[j-1]);
    }
    row=cur;
  }
  snow.done();
  // Wax lines, edge dye and turn-in chevrons follow the same stations.
  const dye=paint(root,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  let lift=.012;
  const dot=(x,d,c)=>dye.v(x,p.height(d)+lift,-d,c);
  function stripe(x,d,w,len,c,c2=c){
    const at=z=>[dot(x-w/2,z,c),dot(x+w/2,z,c2)];
    const size=Math.ceil(len*2);
    let row=at(d);
    for(let i=1;i<=size;i++){
      const next=at(d+i*len/size);
      dye.quad(...row,next[1],next[0]);row=next;
    }
  }
  for(const a of sides){
    stripe(a*3.77,-4,.085,p.length+9,0x579bd3);
    stripe(a*3.891,-4,.038,p.length+9,0x7fc3d9);
    for(let j=0;j<7;j++)stripe(a*(2.9+j*.116),-4,.032,p.length+9,night?0x7898b1:0xc5dfeb);
    for(let d=-3;d<p.length+5;d+=2.05)stripe(a*3.68,d,.073,.69,0x164d79);
    for(let i=0;i<115;i++){
      const x=a*(1.64+random()*1.77),d=-4+random()*(p.length+8);
      stripe(x,d,.012+random()*.033,.16+random()*.56,night?0x88b4d9:0xddebf5);
    }
  }
  for(let i=-6;i<=6;i++){
    for(let j=0;j<2;j++)stripe(.48*i,1.72+j*.24,.48,.24,(i+j)%2?ink:white);
  }
  for(const [i,g] of p.gates.entries()){
    const c=i%2?blue:red;
    stripe(g.x,g.d-.13,g.half*2,.26,c);
    const a=Math.sign(g.x);
    for(const t of [g.d-4.3]){
      const arrow=(x,d)=>dot((x+.71)*a,t+d,c);
      dye.quad(arrow(-.65,.55),arrow(-.65,.97),arrow(.08,.97),arrow(.08,.55));
      dye.quad(arrow(-.06,.08),arrow(-.06,1.44),arrow(.63,.76));
    }
  }
  const [start,end]=p.green;
  stripe(0,start,7.48,end-start,night?0x309ca1:0x4cd8bc,night?0x54baad:0x9befc5);
  lift=.023;
  for(const d of [start,end]){
    stripe(0,d-.095,7.48,.19,sea);
    for(let j=-7;j<=7;j++)stripe(j*.49,d+.13,.27,.2,sea);
  }
  for(const a of sides){
    stripe(a*2.97,start+.4,.16,end-start-.66,white);
    for(let j=0;j<3;j++)stripe(a*3.35,start+.48+j*1.74,.42,.88,sea);
  }
  dye.done();
  return bank;
}

function features(root,p,bank,night,random){
  const out=paint(root);
  const {v,quad}=out;
  function pole(x,d,h,w,c,y,tip=w){
    const ring=(z,j,r,k)=>v(x+r*Math.sin(j*tau/6),y+z,-d+r*Math.cos(j*tau/6),k);
    for(let j=0;j<6;j++){
      const k=j===2||j===3?new T.Color(c).multiplyScalar(.56):c;
      quad(ring(0,j,w,k),ring(0,j+1,w,k),ring(h,j+1,tip,k),ring(h,j,tip,k));
    }
  }
  function flake(x,d,h,r){
    const light=night?0x9dbce4:0xeaf3ff;
    const top=v(x,h+r*.47,-d,light);
    for(let j=0;j<7;j++){
      const pt=(k,c)=>v(x+r*Math.sin(k*tau/7),h-.12,-d+.68*r*Math.cos(k*tau/7),c);
      quad(top,pt(j,j%2?0x7188a3:0x87a9c4),pt(j+1,light));
    }
  }
  function pine(x,d,y,h){
    pole(x,d,h*.47,.055,0x725647,y-.26,.04);
    const dark=night?0x20405a:0x125468,light=night?0x467088:0x457e82;
    const shade=night?0x7393ba:0x92bbdc;
    for(let k=0;k<4;k++){
      const turn=random(),width=h*(.24-k*.039),low=y+h*(.14+k*.163);
      const apex=v(x,low+h*.37,-d,night?0xb7d6e2:0xffffff);
      const point=(j,s,r,c)=>{
        const a=j*tau/8+turn,t=1+.11*Math.sin(j*3.927);
        return v(x+width*t*r*Math.sin(a),low+h*(s+j%2*.043),-d+width*t*r*Math.cos(a),c);
      };
      for(let j=0;j<8;j++){
        const c=j%3===1?dark:light,snow=j===5||j===4?0xffffff:shade;
        quad(point(j,.087,.84,snow),point(j+1,.087,.84,snow),apex);
        quad(point(j,0,1,c),point(j+1,0,1,c),point(j+1,.087,.84,dark),point(j,.087,.84,dark));
      }
    }
  }
  for(const a of sides){
    for(let i=0;i<16;i++){
      const t=i*2.94+random()*1.69,x=a*(5.39+random()*1.08),y=bank(x,t);
      if(i%5===1||i%5===4)flake(x,t,y,.68+random()*.53);
      else pine(x,t,y-.13,1.6+random()*3.2);
    }
    // A low rope fence is outside the skiable 7.5 metre span.
    let last;
    for(let d=-2;d<p.length+5;d+=2.5){
      const y=p.height(d),x=a*4.21;
      pole(x,d,.97,.046,ink,y-.09);
      pole(x,d,.19,.054,white,y+.63);
      const bands=[.24,.57,.83].map((z,k)=>[v(x,y+z,-d,k===1?red:ink),v(x,y+z-.032,-d,k===1?red:ink)]);
      if(last)for(let j=0;j<3;j++)quad(...last[j],bands[j][1],bands[j][0]);
      last=bands;
    }
    for(const d of p.green){
      const x=a*3.61,y=p.height(d);
      pole(x,d,1.81,.086,sea,y);
      for(let i=0;i<2;i++)pole(x,d,.16,.088,white,y+1.25+i*.29);
    }
    {
      const d=1.35,x=3.43*a,y=p.height(d);
      pole(x,d,2.67,.05,ink,y);
      const flag=(r,h,c)=>v(x-a*r,y+h,-d+.26*r+(c===white?.021:0),c);
      const c=0xfb7138;
      quad(flag(0,.33,c),flag(.45,.75,c),flag(.51,2.52,c),flag(0,2.67,c));
      quad(flag(0,1.06,white),flag(.47,1.46,white),flag(.47,1.73,white),flag(0,1.33,white));
    }
  }
  // Low windswept evergreens at the runoff. Leave the centre clear
  // even for a missed stop and keep the actual pond entirely outside.
  for(const x of [-5.33,-4.77,4.77,5.33]){
    const d=p.length+4.5+random();
    pine(x,d,bank(x,d)-.16,2.43+.67*Math.sin(x*5));
  }
  // A soft run-out behind the truss. Even a missed stop leaves room
  // for the tips and baskets before the snow blends back into turf.
  for(const x of [-3.89,-2.67,-.75,.97,2.37,3.44]){
    const d=p.length+8.79-.17*Math.cos(x);
    flake(x,d,bank(x,d)+.075,.67+.16*Math.cos(x*3));
  }
  for(const [i,g] of p.gates.entries()){
    const c=i%2?blue:red,d=g.d,y=p.height(d);
    for(const a of sides){
      const x=g.x+a*g.half;
      const flag=(u,h,k)=>v(x+a*u,y+h,-d+.065*Math.sin(u*9+h*.67)+(k===white?.065:k===0x16396e||k===0xb12127?.02:0),k);
      pole(x,d,1.73,.047,c,y);
      pole(x,d,.044,.048,ink,y+1.702);
      pole(x,d,.2,.049,white,y+.22);
      pole(x+a*.62,d,1.51,.023,c,y);
      for(let j=0;j<4;j++){
        const l=j*.155,r=l+.155,f=j===2?(i%2?0x07539a:0xc13127):c;
        quad(flag(l,.77,f),flag(l,1.54,f),flag(r,1.54,f),flag(r,.77,f));
      }
      for(const h of [.802,1.44])for(let j=0;j<4;j++){
        const l=j*.155,r=l+.155,k=i%2?0x16396e:0xb12127;
        quad(flag(l,h,k),flag(l,h+.057,k),flag(r,h+.057,k),flag(r,h,k));
      }
      for(let j=0;j<=i;j++){
        const k=.31+.148*(j-i/2);
        quad(flag(k-.045,.99,white),flag(k-.045,1.36,white),flag(k+.045,1.36,white),flag(k+.045,.99,white));
      }
    }
  }
  out.done();
}
// The checkered truss is beyond the stopping mat. Keep the entire
// overshoot lane clear underneath it, including a tucked run.
function finishLine(root,p){
  const {v,quad,done}=paint(root);
  const d=p.arch,h=p.height(d);
  const mark=(x,y,z,c)=>v(x,h+y,-d+z,c);
  for(const a of sides){
    const beam=(x,y,z,k)=>mark(a*x,y,z,k);
    for(const b of sides){
      const k=b===1?0x126388:ink;
      const face=(x,y,c)=>beam(x,y,b*.26,c);
      quad(face(3.88,0,k),face(4.28,0,k),face(4.1,3.2,k),face(3.94,3.2,k));
      quad(face(3.79,0,sea),face(4.29,0,sea),face(4.29,.94,0x149478),face(3.79,.94,0x149478));
      if(b===1)for(let i=0;i<2;i++){
        const y=1.68+i*.23;
        quad(beam(3.91,y,.27,white),beam(4.18,y,.27,white),beam(4.18,y+.095,.27,white),beam(3.91,y+.095,.27,white));
      }
    }
    for(const x of [3.88,4.28]){
      const top=x<4?3.94:4.1;
      quad(beam(x,0,-.26,ink),beam(x,0,.26,ink),beam(top,3.2,.26,ink),beam(top,3.2,-.26,ink));
    }
  }
  for(let i=-14;i<14;i++){
    const top=(j,y,z,k)=>mark(j*.297,3.63-.00247*j*j+y,z,k);
    for(let j=0;j<2;j++){
      const k=(i+j)%2?white:ink,y=-.478+.239*j;
      quad(top(i,y,.24,k),top(i+1,y,.24,k),top(i+1,y+.239,.24,k),top(i,y+.239,.24,k));
    }
    quad(top(i,0,.24,white),top(i+1,0,.24,white),top(i+1,.12,.23,white),top(i,.12,.23,white));
    quad(top(i,-.484,.24,sea),top(i+1,-.484,.24,sea),top(i+1,-.46,-.23,ink),top(i,-.46,-.23,ink));
    quad(top(i,.12,.23,white),top(i+1,.12,.23,white),top(i+1,.086,-.26,white),top(i,.086,-.26,white));
  }
  done();
}

export function snowfield(root,p,night){
  const random=randomSource();
  const bank=terrain(root,p,night,random);
  features(root,p,bank,night,random);
  finishLine(root,p);
}
