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
