import {interchange,pathTo,toShuttle,walks} from '../../../city/architecture/visits.js';
import {streetStep} from '../../../city/walk.js';
import {distance,walking} from './source.mjs';

export const length=points=>points.slice(1).reduce((n,p,i)=>n+distance(p,points[i]),0);
// The lattice suggests bends only. Re-check the actual segments in both
// directions, including the short links from the exact (non-grid) arrivals.
export function clear(a,b,allowed){
  let [x,z]=a;
  const steps=Math.max(1,Math.ceil(distance(a,b)/.08));
  for(let i=1;i<=steps;i++){
    const u=a[0]+(b[0]-a[0])*i/steps,v=a[1]+(b[1]-a[1])*i/steps;
    if((allowed&&!allowed(u,v))||streetStep(x,z,0,u,v)!==0)return false;
    x=u;z=v;
  }
  return true;
}
function both(a,b){return clear(a,b)&&clear(b,a);}

// A separate finder keeps route memoization local to one map and one policy.
export function finder(g,allowed){
  const connects=allowed?(a,b)=>clear(a,b,allowed)&&clear(b,a,allowed):both;
  const {cols,rows,step,left,north}=g;
  const n=rows*cols,open=new Uint8Array(n),queue=new Int32Array(n),via=new Int32Array(n);
  g.spans.forEach((row,j)=>{
    for(let k=0;k<row.length;k+=3){
      const i=j*cols+row[k];
      open.fill(1,i,i+row[k+1]);
    }
  });
  const point=i=>[left+step*(i%cols+.5),north+step*(Math.floor(i/cols)+.5)];
  function start(p){
    const cell=Math.floor((p[1]-north)/step)*cols+Math.floor((p[0]-left)/step);
    const picks=[];
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const v=cell+i*cols+j;
      if(open[v])picks.push(v);
    }
    return picks.sort((a,b)=>distance(point(a),p)-distance(point(b),p)).find(i=>connects(p,point(i)));
  }
  const memo=new Map();
  function joins(a,b){
    const key=a<b?a*n+b:b*n+a;
    if(!memo.has(key))memo.set(key,connects(point(a),point(b)));
    return memo.get(key);
  }
  return function route(a,b){
    if(connects(a,b))return [a,b];
    const source=start(a),target=start(b);
    if(source==null||target==null)return [];
    via.fill(-1);
    via[source]=source;
    queue[0]=source;
    for(let head=0,tail=1;head<tail&&via[target]<0;head++){
      const i=queue[head];
      for(const k of [i-1,i+1,i-cols,i+cols]){
        if(!open[k]||via[k]!==-1||Math.abs(i%cols-k%cols)>1)continue;
        if(!joins(i,k))continue;
        queue[tail++]=k;via[k]=i;
      }
    }
    if(via[target]<0)return [];
    const raw=[b];
    for(let k=target;k!==source;k=via[k])raw.push(point(k));
    raw.push(point(source),a);raw.reverse();
    const line=[a];
    for(let i=0;i<raw.length-1;){
      let k=raw.length-1;
      while(k>i+1&&!connects(raw[i],raw[k]))k--;
      line.push(raw[k]);i=k;
    }
    return line;
  };
}

export function routes(d){
  const {entries}=d,links=[],pairs=new Set(),unknown=[];
  const key=(p,q)=>[p.id,q.id].sort().join('/');
  function add(p,q,pts,kind){
    const k=key(p,q);
    if(!pairs.has(k)&&pts.length>1){
      pairs.add(k);
      links.push({from:p.id,to:q.id,kind,length:length(pts),line:pts.map(([x,z])=>[x,z])});
    }
  }
  // The actual guides have priority, including their intentional bends.
  for(const p of entries){
    const at=walking(...p.point);
    const paths=[false,true,'sky','port'].map(b=>interchange(at,b));
    if(p.id==='island-station')paths.push(toShuttle);
    for(const w of paths.filter(Boolean)){
      const stop=w.stops[0],q=entries.find(z=>distance(z.point,stop.slice(1))<1e-5);
      if(!q)throw new Error('Unknown transfer for '+p.id+' via '+w.id);
      const result=pathTo(at,w,stop,streetStep);
      if(!result.length)throw new Error('Blocked transfer '+w.id+' at '+p.id);
      add(p,q,[p.point,...result],'guide');
    }
  }

  const candidates=[];
  for(const [i,p] of entries.entries())for(const q of entries.slice(i+1)){
    candidates.push({p,q,gap:distance(p.point,q.point)});
  }
  candidates.sort((a,b)=>a.gap-b.gap);
  const route=finder(d.fields.pass);
  // A spanning set plus a second neighbour at the door, not an all-pairs
  // promise of directions. Short links are suggestions for site inspection.
  const root=new Map(entries.map(a=>[a.id,a.id]));
  function find(k){return root.get(k)===k?k:find(root.get(k));}
  function bind(p,q){root.set(find(p),find(q));}
  for(const l of links)bind(l.from,l.to);
  const degree=id=>links.filter(l=>l.from===id||l.to===id).length;
  const failed=new Set();
  for(const {p,q,gap} of candidates){
    if(pairs.has(key(p,q))||gap>52)continue;
    if(find(p.id)===find(q.id)&&(gap>30||degree(p.id)>=2&&degree(q.id)>=2))continue;
    if(failed.has(p.id)&&failed.has(q.id))continue;
    const pts=route(p.point,q.point);
    if(pts.length&&length(pts)<Math.max(12,gap*2.4)){
      bind(p.id,q.id);add(p,q,pts,'sample');
    }else if(!pts.length){
      failed.add(p.id);failed.add(q.id);
    }
  }
  for(const p of entries)if(find(p.id)!==find('plaza'))unknown.push(p.id);
  // An upper-floor path follows the actual stops with floor transitions.
  const galleries=[];
  for(const id of ['cinema','fire-station']){
    const w=walks.find(w=>w.id===id);
    let at=walking(...entries.find(e=>e.id===id).point);
    const legs=[];
    for(const stop of w.stops){
      const line=pathTo(at,w,stop,streetStep);
      if(!line.length)throw new Error('Missing '+id+' segment to '+stop[0]);
      legs.push({label:stop[0],line:[[at.x,at.z,at.elevation],...line.map(([x,z,h=0])=>[x,z,h])]});
      at=walking(stop[1],stop[2],stop[3],stop[5]||0);
    }
    galleries.push({id,legs});
  }
  d.links=links;d.unconnected=unknown;d.galleries=galleries;
  return d;
}
