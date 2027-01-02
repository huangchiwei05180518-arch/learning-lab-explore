import {exhibitRig,skin,leafWindow} from './transport-studio.js';
import {islandPlatforms,railFrame} from '../station-line.js';

const half=Math.PI/2,sides=[-1,1],end=3.588;
const crimson=0xb02330,coral=0xe84e36,linen=0xfff3d7,brass=0xe3bb73,
  blue=0x192c3d,ink=0x102434,steel=0x759298,silver=0xb8c7c5,glass=0x6cbfd3,
  timber=0xb27541,seat=0x176877,trim=0x69b6b6,lamp=0xfff6cc;

// Close a section in horizontal bands. Leave the join with the main
// body open, so no opaque wall can cross the view from the aisle.
function cowl(s,frames,paint,cap){
  skin(s,frames,paint,false);
  const face=frames.at(-1);
  for(const [i,tint] of cap.entries()){
    const j=face.length-1-i;
    s.face(tint,face[(j+1)%face.length],face[i+1],face[i+2],face[j]);
  }
}

// A broad, low observation window runs around both ends. The upper
// frame sits further back than the sill so the end looks down the line.
function observation(s,crest){
  const {box:b,tube:t,glassFace:g}=s;
  const stations=[[0,1.18,.148,1.061],[.62,1.153,.133,1.123],
    [1.106,.995,.164,1.038],[1.352,.768,.194,.893],[1.454,.481,.249,.79]];
  function frame(z,r,base,y){
    return [[-r*.898,base,z],[r*.898,base,z],[r,base+.152,z],
      [r,y-.196,z],[r*.992,y-.128,z],[r*.971,y-.066,z],[r*.95,y,z],
      [-r*.95,y,z],[-r*.971,y-.066,z],[-r*.992,y-.128,z],[-r,y-.196,z],[-r,base+.152,z]];
  }
  cowl(s,stations.map(a=>frame(...a)),(j,i)=>
    i===6?blue:i===4||i===8?crimson:i===3||i===9?coral:i<2||i===11?ink:linen,[ink,linen,coral,crimson,crimson]);
  const brow=[[0,1.155,2.198,2.799],[.162,1.082,2.178,2.735],[.307,.837,2.144,2.62],[.386,.693,2.124,2.471]];
  const hood=brow.map(([z,w,a,h])=>[[-w,a,z],[w,a,z],[w*.919,a+.123,z],
    [w*.611,h,z],[-w*.611,h,z],[-w*.919,a+.123,z]]);
  cowl(s,hood,(_,i)=>[ink,crimson,coral,linen,coral,crimson][i],[crimson,coral]);
  const sill=[[1.138,1.037,0],[1.094,1.112,.62],[.942,1.04,1.106],[.753,.954,1.25]];
  const trimline=[[1.115,2.218,0],[1.048,2.185,.162],[.819,2.16,.298],[.675,2.13,.383]];
  for(const d of sides){
    const point=([x,y,z])=>[x*d,y,z];
    const lower=sill.map(point),upper=trimline.map(point);
    for(let i=0;i<lower.length-1;i++){
      g(glass,lower[i],lower[i+1],upper[i+1],upper[i]);
      t(blue,lower[i],lower[i+1],.045);
      t(blue,upper[i],upper[i+1],.044);
      t(i===2?ink:blue,lower[i+1],upper[i+1],i===2?.05:.022);
    }
    // Recessed twin lamps sit below the glazing, inside the swept body.
    s.group(d*.689,.623,1.382,d*.45,()=>{
      s.soft(ink,0,0,0,.421,.194,.067,.092);
      for(const i of sides){
        t(silver,[i*.09,0,.035],[i*.09,0,.064],.071,.07,10);
        t(i>0?lamp:coral,[i*.09,0,.063],[i*.09,0,.072],.051,.051,10);
      }
    });
    t(brass,[.858*d,.381,1.229],[.462*d,.396,1.428],.021);
    // Keep the waistline continuous across the tapered end.
    const stripe=[[1.184,.746,0],[1.157,.794,.62],[1.004,.761,1.106],[.771,.69,1.352],[.479,.62,1.454]];
    for(let i=1;i<stripe.length;i++){
      const u=point(stripe[i-1]),v=point(stripe[i]),lift=([a,h,b])=>[a,h+.044,b];
      s.face(crimson,...(d===1?[u,lift(u),lift(v),v]:[v,lift(v),lift(u),u]));
    }
    // Short paired wipers follow the sloped wraparound screen.
    t(blue,[.524*d,.966,1.246],[.226*d,1.343,.974],.017);
    t(blue,[.411*d,1.218,1.069],[.145*d,1.397,.936],.012);
    t(lamp,[.516*d,2.331,.365],[.497*d,2.334,.419],.043);
  }
  g(glass,[-.753,.954,1.25],[.753,.954,1.25],[.675,2.13,.383],[-.675,2.13,.383]);
  b(blue,0,.937,1.225,1.554,.082,.142);
  b(blue,0,2.151,.347,1.423,.121,.117);
  // Service console and observation rail, both below the passenger's eye.
  b(ink,0,.531,.16,1.417,.781,.578);
  b(timber,0,.941,.127,1.658,.073,.703);
  t(brass,[-1.124,1.018,.066],[1.124,1.018,.066],.033);
  crest(s,0,.438,1.447,.415);
  // Paired lamps in one high housing give the two low light groups
  // a third apex. Fit the housing under the rounded observation roof.
  b(ink,0,2.327,.401,.756,.234,.081);
  b(crimson,0,2.457,.401,.849,.046,.116);
  for(const u of sides){
    const x=u*.129;
    t(silver,[x,2.33,.435],[x,2.33,.49],.099,.096,12);
    t(lamp,[x,2.33,.481],[x,2.33,.502],.074,.073,12);
    // Twin buffers project only as far as the central drawhead.
    t(ink,[u*.468,.365,1.312],[u*.468,.365,1.494],.082,.059,10);
    t(steel,[u*.468,.365,1.482],[u*.468,.365,1.514],.111,.108,12);
    t(ink,[u*.468,.365,1.513],[u*.468,.365,1.522],.093,.091,12);
    // A raked skirt clears the continuous rail heads and the ties.
    const foot=(x,y,z)=>[u*x,y,z];
    const a=foot(.169,.294,1.468),d=foot(.169,.128,1.417);
    const c=foot(.848,.172,1.126),f=foot(.918,.348,1.13);
    s.face(blue,...(u===1?[a,d,c,f]:[a,f,c,d]));
    t(silver,d,c,.021,.018,5);
    t(coral,foot(.187,.591,1.458),foot(.532,.666,1.45),.029,.033,6);
    t(linen,foot(.188,.641,1.457),foot(.559,.711,1.439),.027,.024,6);
  }
  b(ink,0,.236,1.426,.361,.174,.161);
  b(steel,0,.234,1.505,.323,.158,.029);
  b(ink,0,.234,1.524,.203,.092,.011);
  b(brass,.067,.234,1.53,.043,.074,.004);
}

function windows(s,side,start,finish){
  // Glazing extends above eye level and turns inward over each seat.
  const at=side*1.141;
  const lo=Math.min(start,finish),hi=Math.max(start,finish),mid=(lo+hi)/2,width=hi-lo;
  s.pane(mid,1.597,at,width,1.188,0,glass);
  s.glassFace(0x7fc4db,[lo,2.188,at],[hi,2.188,at],
    [hi,2.688,.617*side],[lo,2.688,.617*side]);
  for(const x of [lo,hi]){
    s.box(blue,x,1.577,at,.072,1.254,.095);
    s.tube(blue,[x,2.168,at],[x,2.706,.605*side],.051,.047,8);
  }
}
function coachwork(s){
  const {box:b,tube:t}=s;
  // Leave room for the sprung wheel pairs below the outboard seats.
  b(ink,0,.118,0,end*2,.054,.694);
  b(0x254861,0,.152,0,end*2,.016,.704);
  for(const k of sides){
    for(const [a,w] of [[0,1.986],...sides.map(d=>[d*3.001,1.182])]){
      b(ink,a,.121,.734*k,w,.051,.798);
      b(0xcbb38a,a,.148,.734*k,w,.009,.783);
    }
    for(const d of sides)for(const x of [.989,2.386])b(ink,x*d,.319,.737*k,.042,.347,.79);
  }
  s.soft(crimson,0,2.726,0,1.344,.172,2*end+.012,.082,0,half);
  // Low-profile cooling louvres and a cable raceway between the two
  // panoramic strips, all below the existing station canopy.
  for(const d of sides){
    const x=d*1.926;
    b(steel,x,2.817,0,1.676,.079,1.178);
    b(blue,x,2.852,0,1.504,.023,.966);
    for(let i=-6;i<=6;i++)b(silver,x+i*.115,2.861,0,.064,.021,.976);
    for(const u of sides)b(brass,x,2.847,.541*u,1.602,.027,.043);
  }
  b(steel,0,2.822,0,2.201,.07,.371);
  for(const d of sides)t(brass,[-1.11,2.855,.103*d],[1.11,2.855,.103*d],.016,.016,6);
  for(const side of sides){
    b(crimson,0,2.68,side*.643,end*2,.176,.106);
    b(lamp,0,2.63,side*.402,end*2-.078,.051,.077);
    b(brass,0,.164,side*.403,2*end,.012,.033);
    t(ink,[-end,2.177,side*1.151],[end,2.177,side*1.151],.044,.044,8);
    t(silver,[-end,2.23,side*1.071],[end,2.23,side*1.071],.03,.03,8);
    for(const d of sides){
      const a=(end+.786)/2*d,w=end-.785;
      b(linen,a,.784,side*1.126,w,.547,.108);
      b(crimson,a,.563,side*1.146,w,.109,.108);
      // The warm stripe crosses the exposed bogie opening.
      for(const [cx,width] of [[.892,.213],[2.987,1.202]]){
        b(ink,cx*d,.305,side*1.119,width,.359,.116);
        b(crimson,cx*d,.379,side*1.146,width,.457,.108);
      }
      b(linen,a,.667,side*1.17,w,.082,.079);
      b(crimson,a,.768,side*1.171,w,.044,.077);
      b(ink,a,1.008,side*1.134,w,.091,.119);
      b(timber,a,.954,side*1.052,w,.094,.132);
      windows(s,side,.802*d,2.207*d);windows(s,side,2.207*d,end*d);
      // A narrow rack beneath the glass, with two edges and open slats.
      for(const z of [.87,1.109])t(brass,[.883*d,2.094,z*side],[3.502*d,2.094,z*side],.022);
      for(let j=0;j<8;j++){
        const x=(.893+j*.37)*d;
        b(timber,x,2.095,.991*side,.057,.037,.233);
      }
      s.sign('環島觀景',2.993*d,.429,side*1.204,1.053,.226,side>0?0:Math.PI,'#a32129','#ffe9b9');
      b(ink,.796*d,1.175,side*1.144,.087,2.078,.121);
    }
  }
  for(let i=-5;i<=5;i++)b(i%2?timber:brass,i*.608,2.621,0,.033,.031,1.274);
  // The off-platform wall has one continuous picture window.
  b(linen,0,.561,-1.126,1.578,.911,.108);
  b(crimson,0,.379,-1.146,1.585,.457,.108);
  b(linen,0,.667,-1.17,1.585,.082,.079);
  b(crimson,0,.768,-1.171,1.585,.044,.077);
  b(ink,0,1.008,-1.134,1.58,.091,.119);
  windows(s,-1,-.796,.796);
  b(timber,0,.956,-1.021,1.534,.092,.182);
  // Low step and pocket doors on the platform side.
  b(coral,0,.16,1.038,1.589,.021,.286);
  for(let i=-6;i<=6;i++)b(ink,.114*i,.173,1.036,.023,.006,.195);
  b(blue,0,2.36,1.116,1.813,.444,.163);
  b(crimson,0,2.622,.858,1.674,.101,.692,.537);
  for(const d of sides){
    const x=d*.827;
    s.face(crimson,[x,2.444,1.167],[x,2.798,.577],[x,2.165,1.128]);
    s.face(crimson,[x,2.165,1.128],[x,2.798,.577],[x,2.444,1.167]);
  }
  for(const d of sides)s.part({isleDoor:d},()=>{
    const x=.384*d;
    b(crimson,x,.574,1.197,.765,.936,.073);
    b(ink,x,2.092,1.197,.765,.176,.077);
    for(const u of sides)b(crimson,x+.339*u,1.538,1.197,.089,1.028,.077);
    b(ink,x-d*.369,1.199,1.193,.03,2.027,.107);
    b(coral,x,.661,1.197,.761,.073,.094);
  });
}
function seats(s){
  const {box:b,soft,tube:t}=s;
  for(const side of sides)for(const d of sides){
    const z=side*.766;
    for(const sign of sides){
      const x=d*(2.21+sign*.77),face=-sign*d;
      if(sign>0)b(ink,x,.328,z,.268,.341,.288);
      soft(seat,x,.528,z,.607,.153,.55,.068,0,half);
      soft(blue,x-face*.29,.864,z,.608,.877,.132,.062,.104,face*half);
      soft(seat,x-face*.229,.957,z,.548,.736,.113,.052,.104,face*half);
      soft(trim,x-face*.282,1.281,z,.579,.234,.147,.067,.067,face*half);
      soft(linen,x-face*.275,1.31,z,.324,.196,.192,.039,.067,face*half);
      b(brass,x,.707,z-side*.301,.496,.073,.049);
    }
    // A small table shared by the two facing seats. All furniture stays
    // outside the central aisle and the moving doorway.
    const a=2.21*d;
    t(steel,[a,.148,z],[a,.766,z],.039);
    soft(timber,a,.759,z,.499,.631,.073,.058,half);
    b(linen,a,.802,z,.324,.008,.449);
    t(brass,[1.012*d,.15,.515*side],[1.012*d,1.27,.515*side],.038);
  }
}
// A low, step-free aisle runs between two raised seat boxes. The wheel
// treads are centred on the station rails (0.683 m either side of the
// centre line). Each opposed pair steers in the live railway frame.
const treads=[1.354,2.018],radius=.171,gauge=.683;
function bogies(s){
  const {box:b,tube:t}=s;
  for(const d of sides){
    for(const k of sides){
      const a=d*1.686;
      b(ink,a,.468,.761*k,1.414,.048,.88);
      b(timber,a,.502,.735*k,1.427,.023,.804);
      b(blue,a,.304,.332*k,1.397,.32,.022);
      b(steel,a,.433,1.182*k,1.277,.077,.076);
      b(coral,a,.468,1.188*k,1.323,.028,.076);
      // Central spring seat and the two polished suspension links.
      b(ink,a,.317,1.167*k,.301,.186,.042);
      for(const sign of sides){
        const x=a+sign*.075;
        t(steel,[x,.252,1.182*k],[x,.427,1.185*k],.036,.039,6);
        t(silver,[a+sign*.099,.266,1.198*k],[a+sign*.296,.426,1.175*k],.022,.024,5);
      }
      for(let j=0;j<3;j++)b(silver,a,.243+.051*j,1.217*k,.234,.019,.018);
    }
    for(const u of treads){
      // Let the journal follow the wheel laterally without spinning.
      s.part({isleJournal:u*d},()=>{
        for(const k of sides){
          const z=.922*k;
          b(steel,0,.124,z,.067,.209,.044);
          t(blue,[0,0,.883*k],[0,0,.942*k],.073,.073,10);
          t(brass,[0,0,.937*k],[0,0,.957*k],.047,.042,8);
        }
      });
      s.part({isleAxle:u*d},()=>{
        for(const k of sides){
          const ring=(color,z0,z1,r,n=12)=>t(color,[0,0,k*z0],[0,0,k*z1],r,r,n);
          ring(ink,gauge-.073,gauge-.057,radius+.011,16);
          ring(steel,gauge-.058,gauge+.108,radius,20);
          ring(ink,.79,.819,.151,16);
          ring(silver,.817,.855,.117);
          ring(blue,.853,.878,.087);
          ring(steel,.877,.887,.056,8);
          for(const u of sides)b(ink,.069*u,0,.858*k,.018,.026,.012);
        }
      });
    }
  }
}
function alignAxle(mesh,at,x,z,yaw){
  const {isleAxle,isleJournal}=mesh.userData;
  if(!isleAxle&&!isleJournal)return;
  const [u,v,heading]=railFrame(at+(isleAxle||isleJournal));
  const a=Math.cos(yaw),b=Math.sin(yaw),dx=u-x,dz=v-z;
  // Track heads on the spur are rounded, those in the hall are flat.
  const trackTop=.08+.007*Math.min(1,heading*30);
  mesh.position.set(dx*a-dz*b,trackTop+radius,dx*b+dz*a);
  mesh.rotation.set(0,heading-yaw,isleAxle?-at/radius:0,'YXZ');
}

export function islandCoach(crest){
  const [x,z,yaw]=railFrame(islandPlatforms[0].z);
  const pose={x,z,yaw};
  const rig=exhibitRig('island-coach',pose,0,s=>{
    coachwork(s);bogies(s);seats(s);
    for(const side of sides)s.group(end*side,0,0,side*half,()=>observation(s,crest));
    for(const {id,name} of islandPlatforms)s.part({isleDestination:id},()=>{
      s.sign('往 '+name,0,2.359,1.206,1.76,.313,0,'#102c43','#ffda8b');
      s.sign('往 '+name,0,2.359,1.031,1.76,.313,Math.PI,'#102c43','#ffda8b');
      for(const side of sides){
        s.box(blue,3.562*side,2.387,0,.128,.406,1.455);
        s.sign(name,side*3.491,2.387,0,1.415,.329,-side*half,'#102c43','#ffda8b');
      }
    });
  });
  const {root,mount}=rig;
  for(const leaf of root.children){
    alignAxle(leaf,islandPlatforms[0].z,x,z,yaw);
    const d=leaf.userData.isleDoor;
    if(d)leafWindow(leaf,.384*d,1.54,1.195,.594,.997,0,glass);
  }
  rig.passenger=mount('passenger-eye',0,1.705,0);
  rig.door=mount('boarding',0,.15,1.207);
  for(const end of [-1,1])mount('cab-'+end,4.124*end,1.684,0).rotation.y=-end*half;
  rig.sync=ride=>{
    const [x,z,yaw]=railFrame(ride.z);
    rig.setPose({x,z,yaw});
    for(const mesh of root.children){
      alignAxle(mesh,ride.z,x,z,yaw);
      const {isleDoor,isleDestination}=mesh.userData;
      if(isleDoor)mesh.position.x=.753*isleDoor*ride.open;
      if(isleDestination)mesh.visible=isleDestination===ride.destination;
    }
    root.updateMatrixWorld(true);
  };
  return root;
}
