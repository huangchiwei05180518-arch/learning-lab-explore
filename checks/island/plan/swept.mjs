// Keep off-line checks in the same coordinates as the renderer. Exact
// separating-axis test at each pose; the reported axis gap is a lower
// bound on separation at that pose, not a certified full-size clearance.
export const box=([l,r,n,s],name)=>({x:(l+r)/2,z:(n+s)/2,w:(r-l)/2,h:(s-n)/2,yaw:0,name});
export function span(p,w,back,front,name){
  const mid=(back+front)/2;
  return {x:p.x+mid*Math.sin(p.yaw),z:p.z+mid*Math.cos(p.yaw),w,h:(front-back)/2,yaw:p.yaw,name};
}
export function clearance(a,b){
  const dx=a.x-b.x,dz=a.z-b.z;
  const c=Math.abs(Math.cos(a.yaw-b.yaw)),s=Math.abs(Math.sin(a.yaw-b.yaw));
  const ca=Math.cos(a.yaw),sa=Math.sin(a.yaw),cb=Math.cos(b.yaw),sb=Math.sin(b.yaw);
  return Math.max(Math.abs(dx*ca-dz*sa)-a.w-b.w*c-b.h*s,Math.abs(dx*sa+dz*ca)-a.h-b.w*s-b.h*c,
    Math.abs(dx*cb-dz*sb)-b.w-a.w*c-a.h*s,Math.abs(dx*sb+dz*cb)-b.h-a.w*s-a.h*c);
}
export function closest(path,sections,others){
  const minima=new Map();
  let length=0;
  for(const p of path){
    length+=p.m;
    for(const a of sections(p))for(const b of others){
      const gap=clearance(a,b);
      if((minima.get(b.name)?.gap??Infinity)>gap)
        minima.set(b.name,{name:b.name,gap,length,x:p.x,z:p.z,yaw:p.yaw,part:a.name});
    }
  }
  return [...minima.values()].sort((a,b)=>a.gap-b.gap);
}
export function perimeter(r){
  return [-1,1].flatMap(i=>[-1,1].map(j=>[r.x+i*r.w*Math.cos(r.yaw)+j*r.h*Math.sin(r.yaw),
    r.z-i*r.w*Math.sin(r.yaw)+j*r.h*Math.cos(r.yaw)]));
}
