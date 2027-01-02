export const regionBounds = {minX:-42,maxX:42,minZ:-41,maxZ:28};
const margin = .65;
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));

export function obstacle(center, halfWidth, halfDepth) {
  return {
    minX:center.x-halfWidth-margin,maxX:center.x+halfWidth+margin,
    minZ:center.z-halfDepth-margin,maxZ:center.z+halfDepth+margin
  };
}
export function walkable(x,z,rocks,bounds=regionBounds) {
  return x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&
    rocks.every(({minX,maxX,minZ,maxZ,blocks})=>x<=minX||x>=maxX||z<=minZ||z>=maxZ||Boolean(blocks&&!blocks(x,z)));
}
export function moveWalker(position,dx,dz,rocks,bounds=regionBounds) {
  const limitX=clamp(position.x+dx,bounds.minX,bounds.maxX);
  const limitZ=clamp(position.z+dz,bounds.minZ,bounds.maxZ);
  if(walkable(limitX,position.z,rocks,bounds))position.x=limitX;
  if(walkable(position.x,limitZ,rocks,bounds))position.z=limitZ;
}
function segmentClear(a,b,rocks) {
  return rocks.every(box=>{
    let near=0,far=1;
    for(const [dimension,low,high] of [['x','minX','maxX'],['z','minZ','maxZ']]){
      const offset=a[dimension],delta=b[dimension]-offset;
      if(Math.abs(delta)<1e-8){if(offset<=box[low]||offset>=box[high])return true;continue;}
      const first=(box[low]-offset)/delta,last=(box[high]-offset)/delta;
      near=Math.max(near,Math.min(first,last));
      far=Math.min(far,Math.max(first,last));
      if(near>=far)return true;
    }
    return false;
  });
}
export function routeTo(start,end,rocks) {
  if(segmentClear(start,end,rocks))return [end];
  const cornerGap=.33;
  const nodes=[start,end];
  for(const box of rocks)for(const x of [box.minX-cornerGap,box.maxX+cornerGap]){
    for(const z of [box.minZ-cornerGap,box.maxZ+cornerGap]){
      if(walkable(x,z,rocks))nodes.push({x,z});
    }
  }
  const cost=nodes.map(()=>Infinity), previous=nodes.map(()=>-1);
  const open=new Set(nodes.keys());cost[0]=0;
  while(open.size){
    const from=[...open].reduce((a,b)=>cost[a]<=cost[b]?a:b);
    open.delete(from);
    if(from===1||!Number.isFinite(cost[from]))break;
    for(const next of open){
      const score=cost[from]+distance(nodes[from],nodes[next]);
      if(score<cost[next]&&segmentClear(nodes[from],nodes[next],rocks)){cost[next]=score;previous[next]=from;}
    }
  }
  if(previous[1]<0)return [];
  const result=[];
  for(let at=1;at>0;at=previous[at])result.unshift(nodes[at]);
  return result;
}

export function streetRoute(start,end,streetZ,rocks) {
  if(distance(start,end)<5)return routeTo(start,end,rocks);
  const waypoints=[{x:start.x,z:streetZ},{x:end.x,z:streetZ},end];
  const result=[];
  let from=start;
  for(const point of waypoints){
    if(distance(from,point)<.025)continue;
    const steps=routeTo(from,point,rocks);
    if(!steps.length)return routeTo(start,end,rocks);
    result.push(...steps);
    from=point;
  }
  return result;
}
