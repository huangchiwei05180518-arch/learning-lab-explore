// Two folded caps over the existing vaulted waiting room. On the sea side
// the folds turn through 90 degrees and taper towards the original ramp.
import {shell} from '../shell.js';
import {pierPlane as p,pierFloor} from '../../passenger-pier.js?v=city-passenger-service-1';

const marine=0x123e55,sea=0x007986,jade=0x38b5a9,canvas=0xfff1cf,
  teak=0xc1793f,ash=0xf0bc7b,red=0xe74d29,brass=0xe8a54c;

// Connect two creases. The thin, closed leading edge is visible both
// from the promenade below and when looking back from the water.
function plank({face},a,b,c,d,color,wood){
  const lower=([x,y,z])=>[x,y-.14,z];
  const [u,v,w,t]=[a,b,c,d].map(lower);
  face(color,a,b,c,d);
  face(wood,u,t,w,v);
  face(marine,a,u,v,b);
  face(marine,b,v,w,c);
  face(marine,c,w,t,d);
  face(marine,d,t,u,a);
}

function caps(s,near){
  const {tube}=s;
  const ribs=[[88.562,3.456],[89.893,4.31],[90.991,4.31],[92.26,3.486],
    [93.553,4.31],[94.644,4.31],[95.96,3.456]];
  for(let i=0;i<6;i++){
    const [x,y]=ribs[i],[u,v]=ribs[i+1];
    const point=(t,z,h=0)=>[x+(u-x)*t,y+(v-y)*t+.073*(z-58.13)+h,z];
    const lo=54.034,hi=62.388;
    const count=near?6:1;
    for(let j=0;j<count;j++){
      const a=j/count,b=(j+1)/count;
      plank(s,point(a,lo),point(a,hi),point(b,hi),point(b,lo),
        i%3===1?canvas:i%3?sea:jade,j%2?teak:ash);
      if(near)tube(teak,point(a,lo,-.014),point(a,hi,-.014),.024,.024,4);
    }
    if(near)for(const z of [lo,hi]){
      tube(ash,point(0,z),point(1,z),.032,.032,6);
      tube(sea,point(0,z,-.14),point(1,z,-.14),.058,.058,6);
    }
  }
}

function jetty(s,near){
  const {tube,lit}=s;
  // z from the centre line, extension beyond the ramp foot, tip height.
  const folds=[[-6.262,-.488,3.54],[-4.273,.302,4.012],[-2.51,-.146,3.177],
    [-1.62,.81,3.673],[-.657,1.325,2.984],[.062,1.843,3.303],
    [.84,1.686,2.92],[1.61,1.422,3.353],[2.088,.949,2.92]];
  const base=d=>[95.96,3.456+.073*(p.z+d-58.13),p.z+d];
  const end=([d,u,h])=>[p.foot+u,h,p.z+d];
  for(let i=0;i<folds.length-1;i++){
    const a=base(folds[i][0]),b=base(folds[i+1][0]),c=end(folds[i+1]),d=end(folds[i]);
    // Subdivide longitudinally to keep a plank grain through the twist.
    const mix=(a,b,t,h=0)=>a.map((v,k)=>v+(b[k]-v)*t+(k===1?h:0));
    const count=near?(i<3?8:4):1;
    for(let j=0;j<count;j++){
      const t=j/count,u=(j+1)/count;
      plank(s,mix(a,b,t),mix(a,b,u),mix(d,c,u),mix(d,c,t),
        i%2?jade:sea,[teak,ash,0xd99656,ash][j%4]);
      if(near)tube(0x86532f,mix(a,b,t,-.144),mix(d,c,t,-.144),.022,.022,5);
    }
    if(near){
      const lower=([x,y,z],h)=>[x,y-h,z];
      tube(marine,lower(a,.154),lower(d,.154),.053,.074,6);
      tube(canvas,c,d,.046,.046,6);
      tube(teak,lower(c,.14),lower(d,.14),.053,.053,6);
      lit(()=>tube(0xffce7b,lower(c,.181),lower(d,.181),.023,.023,6));
    }
  }
  // One pile on the starboard edge, centred on the original handrail.
  // The other side is hung clear of the sight line to the ferry.
  const x=p.foot+1.52,z=p.z+.84,y=pierFloor(x);
  const band=(c,a,b,r)=>tube(c,[x,a,z],[x,b,z],r,r,8);
  band(marine,y-.056,y+1.16,.09);
  band(red,y+1.155,2.827,.073);
  if(near){
    for(const h of [1.376,1.757,2.138])band(canvas,h,h+.188,.078);
    for(const h of [1.204,2.452,2.723])band(brass,h,h+.062,.098);
    for(const k of [5,7]){
      const tip=end(folds[k]);
      tube(marine,[x,2.49,z],[tip[0],tip[1]-.13,tip[2]],.066,.039,6);
    }
    // Tie the old end beam into the new fold at both shoulders.
    tube(marine,[95.914,2.93,54.273],[95.914,3.584,62.224],.123,.123,7);
    for(const d of [-1,1]){
      const apex=end(folds[d<0?3:7]);
      const foot=[95.22,2.38,p.z+d*1.53];
      const tip=apex.map((v,i)=>.55*v+.45*base(d*1.62)[i]);
      tip[1]-=.136;
      tube(sea,foot,tip,.068,.08,6);
      tube(brass,[foot[0],foot[1],foot[2]],[foot[0],foot[1]+.114,foot[2]],.112,.111,7);
    }
  }
}

export function passengerRoof(s,near){
  caps(s,near);
  jetty(s,near);
}

export function portStreet(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    passengerRoof(s,false);
    s.finish();
  });
}
