// Clip the few terrain faces crossing an entrance. Retain each interpolated
// height and the source winding. No shader discard, stencil or second stage
// is required, so the CPU renderer and WebGL see the same real opening.
export function streetCuts(line){
  const wells=line.stairs.map(s=>({rect:s.opening,bounds:line.bounds(s.opening)}));
  return triangle=>{
    const [[x,,z],[u,,v],[X,,Z]]=triangle;
    const lowX=Math.min(x,u,X),highX=Math.max(x,u,X),lowZ=Math.min(z,v,Z),highZ=Math.max(z,v,Z);
    for(const {rect,bounds:[a,b,c,d]} of wells){
      if(highX<a||lowX>b||highZ<c||lowZ>d)continue;
      const out=[];
      let points=triangle.map(p=>({p,local:line.local(p[0],p[2])}));
      for(let i=0;i<4&&points.length;i++){
        const axis=i>>1,sign=i%2?-1:1,inside=[],outside=[];
        let prev=points.at(-1);
        for(const q of points){
          const a=sign*(prev.local[axis]-rect[i]),b=sign*(q.local[axis]-rect[i]);
          if(a*b<0){
            const interpolate=(v,w)=>v.map((p,k)=>p+(w[k]-p)*a/(a-b));
            const edge={p:interpolate(prev.p,q.p),local:interpolate(prev.local,q.local)};
            inside.push(edge);outside.push(edge);
          }
          if(b>=0)inside.push(q);
          if(b<=0)outside.push(q);
          prev=q;
        }
        for(let j=2;j<outside.length;j++)out.push(...outside[0].p,...outside[j-1].p,...outside[j].p);
        points=inside;
      }
      return out;
    }
    return triangle.flat();
  };
}
