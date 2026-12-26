// Fixtures for the shore end of the passenger pier. Keep the ship, route
// diagram, sighting lights, freight lines and both marked lanes available.
import {pierPlane as p,pierFloor} from '../../passenger-pier.js?v=city-passenger-service-1';
import {helm} from '../../passenger-service.js?v=city-passenger-service-1';
import {seaLevel} from '../../terrain.js?v=city-seabed-2';
import {passengerRoof} from './port-front.js';

const navy=0x123b4c,sea=0x078187,mint=0x70cabe,ivory=0xfff8df,orange=0xfa5928,
  bronze=0xc9873b,gold=0xffc262,oak=0xb56c34,sand=0xe6ab6d;
const half=Math.PI/2;

// Four canvas wraps with the ends of the grab line held away from the cork.
function float({ring,box,tube,group},x,y,z,yaw,scale=1){
  group(x,y,z,yaw,()=>{
    ring(orange,0,0,0,.287,.075);
    for(let i=0;i<4;i++){
      const a=i*half+.38,cs=Math.cos(a),sn=Math.sin(a);
      box(ivory,.281*cs,.281*sn,0,.164,.114,.155,0,0,a);
      const hook=(t,r)=>[r*Math.cos(a+t),r*Math.sin(a+t),.044];
      const start=hook(0,.336),end=hook(half,.336),bend=hook(half/2,.418);
      tube(sand,start,bend,.014,.014,5);
      tube(sand,bend,end,.014,.014,5);
    }
  },scale);
}

function rescue(s){
  // The forward ring hangs from a short bracket outside the ramp.
  const {tube,ring,box}=s,x=p.foot+1.21,z=p.z+1.39;
  tube(navy,[x,2.575,p.z+.84],[x,2.575,z+.273],.041,.041,6);
  tube(navy,[x,2.575,p.z+.84],[x+.31,2.575,p.z+.84],.042,.042,6);
  tube(bronze,[x,2.54,z],[x,3.173,z],.039,.039,6);
  float(s,x-.097,2.592,z,-half-.1);
  // Bronze-rimmed lights and rescue equipment on the rear bulkhead.
  for(const d of [-1,1]){
    const u=92.27+2.314*d;
    box(sea,u,1.751,54.557,1.265,1.843,.084);
    for(const a of [-1,1])box(navy,u+a*.582,1.739,54.627,.038,1.863,.053);
    ring(bronze,u,1.806,54.603,.481,.063);
    tube(navy,[u,1.806,54.588],[u,1.806,54.611],.436,.436,16);
    float(s,u,1.806,54.663,0,.994);
  }
}

// A folded wooden skirting follows the ramp's actual change of slope.
// Gaps between the crests leave open water visible beneath the rails.
function breakers({face,tube}){
  for(const side of [-1,1]){
    for(let i=0;i<14;i++){
      const l=p.foot+Math.max(.23,i*1.52),r=Math.min(p.end,p.foot+(i+1)*1.52);
      const at=(x,h,offset)=>[x,pierFloor(x)+h,p.z+side*offset];
      const a=at(l,.065,.84),b=at(l+.56,.414,.787),c=at(r,.065,.84);
      const k=at(l+.56,.061,.922);
      for(const [color,t,u] of [[sand,a,b],[oak,b,c]]){
        face(color,t,u,k);face(color,k,u,t);
      }
      tube(sea,a,b,.025,.025,5);
      tube(sea,b,c,.025,.025,5);
    }
  }
}

// A visitor looking back from the ramp sees the back of the demonstration
// helm. Clip a pair of life vests to that face, within its original case.
function vests({box,tube,group}){
  group(...helm.mount(),()=>{
    tube(bronze,[-1.122,.879,-.277],[1.122,.879,-.277],.036,.036,7);
    for(const u of [-.58,.58]){
      for(const d of [-1,1]){
        const x=u+.145*d;
        box(orange,x,.526,-.287,.254,.664,.065);
        box(orange,x+d*.014,.859,-.284,.187,.149,.056,0,0,-d*.222);
        box(ivory,x,.771,-.322,.173,.078,.022);
      }
      for(const y of [.314,.568]){
        box(navy,u,y,-.321,.557,.046,.016);
        box(gold,u,y,-.334,.074,.062,.018);
      }
    }
  });
}

// A ship's bell hangs below the west vault, clear of the route board.
function bell({tube,ring,lit}){
  const x=91.214,z=55.103;
  const turn=(c,a,b,r,t=r)=>tube(c,[x,a,z],[x,b,z],r,t,10);
  turn(navy,3.148,3.763,.029);
  turn(bronze,3.112,3.193,.048);
  turn(gold,2.963,3.123,.118,.077);
  turn(bronze,2.914,2.969,.173,.109);
  turn(gold,2.892,2.925,.179);
  turn(navy,2.884,2.893,.151);
  turn(ivory,2.778,2.893,.015);
  ring(orange,x,2.762,z,.032,.012);
  lit(()=>turn(0xffbf55,2.893,2.921,.183));
}

// Berthing dolphins are wholly in the cove, outside the walkable beach,
// ramp, underwater path and lamp demonstration on the passenger vessel.
function dolphins({tube,ring,face,lit}){
  for(const [x,z] of [[107.352,p.z-6.272],[100.824,p.z+1.793]]){
    const shaft=(c,a,b,r,t=r)=>tube(c,[x,a,z],[x,b,z],r,t,10);
    shaft(navy,-.27,1.013,.239,.203);
    shaft(sea,.212,.972,.242,.224);
    shaft(navy,.965,1.062,.304);
    shaft(gold,1.056,1.147,.307,.295);
    shaft(navy,1.142,1.318,.145);
    shaft(orange,1.318,1.402,.205);
    for(const y of [.29,.523,.756])ring(0x182f3c,x,y,z,.247,.069,half);
    for(const y of [1.176,1.226,1.276])ring(sand,x,y,z,.154,.023,half);
    for(let i=0;i<16;i++){
      const point=(j,r)=>[x+Math.cos(j*half/4)*r,seaLevel+.018,z+Math.sin(j*half/4)*r];
      const r=i%3?.472:.417;
      face(i%3?mint:ivory,point(i,.348),point(i+1,.348),point(i+1,r),point(i,r));
    }
    lit(()=>shaft(0xffab52,1.059,1.142,.311));
  }
}

export function landing(s){
  passengerRoof(s,true);
  rescue(s);
  breakers(s);
  bell(s);
  vests(s);
  dolphins(s);
}
