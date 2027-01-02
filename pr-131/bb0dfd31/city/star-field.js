// Snapshot just a circular piece of the real horizon frame. No live star
// vectors or catalogue arrays are kept in a recorded light curve.
export function fieldOfView(sky,site,epoch,requested=''){
  const stars=sky?.skyStars.filter(s=>s.label&&s.altitude>=0).sort((a,b)=>a.mag-b.mag);
  const star=stars?.find(s=>s.id===requested)??stars?.find(s=>s.altitude>=15)??stars?.[0];
  if(!star)return;
  const [n,e,u]=star.vector;
  const az=star.azimuth*Math.PI/180,ca=Math.cos(az),sa=Math.sin(az);
  const radius=Math.tan(16*Math.PI/180),alt=Math.hypot(n,e);
  const points=[];
  // Gnomonic projection. Right is increasing azimuth, up is elevation.
  for(const s of sky.skyStars){
    if(s===star||s.vector[2]<0||s.mag>5.1)continue;
    const [x,y,z]=s.vector,depth=n*x+e*y+u*z;
    if(depth<.96)continue;
    const i=(ca*y-sa*x)/(radius*depth),j=(alt*z-u*(ca*x+sa*y))/(radius*depth);
    if(i*i+j*j<.95)points.push([i,-j,s.mag]);
  }
  return {id:star.id,name:star.label,alt:star.altitude,az:star.azimuth,points,
    site:site.name||'自訂緯度',latitude:site.latitude,longitude:site.longitude,epoch:+epoch,
    daylight:sky.sun.altitude>=0,redirect:!!requested&&requested!==star.id};
}
