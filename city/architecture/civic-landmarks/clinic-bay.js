// The compact transfer van stands between the east pier and the clear
// through-lane. Its local envelope belongs to the hospital, even in street LOD.
const x=2.932,z=1.888,halfLength=1.344,halfWidth=.54;
const enamel=0xfffdf6,navy=0x173649,rescue=0xf04b29;

export function transferBlocked(u,v){
  return Math.abs(u-x)<halfLength+.117&&Math.abs(v-z)<halfWidth+.117;
}

export function transferBay(s,fittings){
  const {group,box,tube}=s;
  group(x,0,z,-Math.PI/2,()=>{
    box(navy,0,.503,0,.912,.221,2.563);
    box(enamel,0,.776,.014,1.017,.572,2.527);
    box(enamel,0,1.476,-.469,1.035,1.206,1.679);
    box(navy,0,1.351,.584,.967,.643,.632);
    box(enamel,0,1.721,.569,1.018,.164,.553);
    box(navy,0,1.358,1.022,.903,.749,.045,-.537);
    box(rescue,0,.891,.02,1.043,.161,2.548);
    box(navy,0,.547,1.295,1.031,.139,.093);
    for(const d of [-1,1]){
      box(d<0?0xef2624:0x1c72dc,d*.278,1.94,.794,.376,.199,.217);
      for(const a of [-.843,.853]){
        tube(0x212b36,[d*.384,.378,a],[d*.535,.378,a],.22,.22,12);
      }
    }
    fittings?.(s);
  });
}

// A folded side rail and wheeled patient trolley mark the other half of the
// transfer bay. Leave the original through route and curb line unobstructed.
const trolley=[-2.841,1.874];
export function trolleyBlocked(u,v){
  return Math.abs(u-trolley[0])<1.21+.117&&Math.abs(v-trolley[1])<.444+.117;
}
export function transferTrolley(s,near){
  const {group,tube,box}=s;
  const frame=0x547681,teal=0x089590,amber=0xf7ac32;
  group(trolley[0],0,trolley[1],0,()=>{
    box(navy,0,.825,0,2.295,.116,.774);
    box(enamel,-.363,.961,0,1.545,.185,.763);
    box(enamel,.757,1.167,0,.902,.174,.762,0,0,.463);
    box(teal,-.436,1.035,0,1.314,.157,.797);
    for(const z of [-.321,.321]){
      for(const a of [-1,1]){
        tube(navy,[.855*a,.327,z-.066],[.855*a,.327,z+.066],.171,.171,10);
        tube(amber,[a*.856,.419,z],[-a*.557,.822,z],.041,.041,6);
        if(near)tube(frame,[.855*a,.327,z-.082],[.855*a,.327,z+.082],.096,.096,10);
      }
      box(frame,0,.423,z,1.789,.089,.079);
      box(amber,-.158,1.287,z*1.24,1.338,.064,.056);
      for(const x of [-.763,.463])box(frame,x,1.05,z*1.24,.061,.455,.061);
    }
    if(!near)return;
    s.soft(0xe7f3ef,.838,1.337,0,.442,.162,.634,.073,0,0,.462);
    // Tall infusion yoke at the head of the stretcher, visible as one
    // physical object even when all written directions are switched off.
    tube(frame,[1.127,.787,-.378],[1.127,2.372,-.378],.024,.019,8);
    tube(frame,[.68,2.368,-.378],[1.194,2.368,-.378],.021,.021,8);
    s.ring(frame,.819,2.331,-.38,.049,.012);
    s.soft(enamel,.819,2.073,-.375,.248,.448,.119,.058);
    s.soft(0x5dd7d8,.819,2.014,-.311,.223,.202,.029,.034);
    box(amber,.819,1.816,-.376,.073,.082,.072);
    tube(frame,[.819,1.787,-.376],[.691,1.566,-.376],.009,.009,5);
    tube(frame,[.691,1.566,-.376],[.77,1.354,-.334],.009,.009,5);
    for(const a of [-1,1])box(amber,a*1.147,.822,0,.104,.145,.823);
  });
}
