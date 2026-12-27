import * as T from '../../vendor/three.module.js';

// A low-poly horizon anchored in the aircraft's local frame. The strip
// extends out across the water behind the apron. The real city, its
// skyline and its visitors stay in front of the plane the whole time.
function mesh(dst,points,index,colors,options){
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3));
  shape.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  shape.setIndex(index);
  const surface=new T.Mesh(shape,new T.MeshBasicMaterial({
    side:T.DoubleSide,vertexColors:true,...options
  }));
  dst.add(surface);
  return surface;
}
export function paint(dst,options={}){
  const points=[],index=[],colors=[],ink=new T.Color();
  function v(x,y,z,c){
    ink.set(c);
    const i=points.length/3;
    points.push(x,y,z);
    colors.push(Math.round(255*ink.r),Math.round(255*ink.g),Math.round(255*ink.b));
    return i;
  }
  function quad(a,b,c,d){
    index.push(a,b,c);
    if(d!==undefined)index.push(a,c,d);
  }
  function rect(x,y,z,w,d,c){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
    quad(v(a,y,l,c),v(a,y,r,c),v(b,y,r,c),v(b,y,l,c));
  }
  return {v,quad,rect,done:()=>mesh(dst,points,index,colors,options)};
}

const tau=2*Math.PI;
export function seascape(dst,night){
  let seed=3701;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const sky=paint(dst,{fog:false,transparent:true,depthWrite:false});
  const hues=night?[0x536585,0x324864,0x172a4a,0x102240,0x0a1632]:
    [0xffdeae,0xffeed2,0xa8dce4,0x65b7dc,0x3287c5];
  let row=[];
  for(const [k,p] of [-.21,-.006,.126,.34,1.58].entries()){
    const next=[];
    for(let i=0;i<=32;i++){
      const t=tau*i/32;
      next.push(sky.v(610*Math.sin(t)*Math.cos(p),610*Math.sin(p),-610*Math.cos(t)*Math.cos(p),hues[k]));
      if(k&&i)sky.quad(row[i-1],row[i],next[i],next[i-1]);
    }
    row=next;
  }
  const dome=sky.done();
  dome.renderOrder=-20;
  const water=paint(dst),{v,quad}=water;
  // Variable-depth colour, reefs and ripples. Shared vertices along the
  // strip make a single uninterrupted water surface, including on mobile.
  row=[];
  for(let j=0;j<=50;j++){
    const next=[],z=j*10-60;
    for(let i=0;i<=48;i++){
      const x=(i-24)*9,t=random();
      const reef=Math.hypot(x*.72,Math.max(0,z-127));
      const c=reef<24?0x53caba:reef<41?0x2cb8b4:t>.68?0x288eb0:t>.26?0x17769e:0x1d8baf;
      next.push(v(x+5*random(),-1.02+.145*t,z+4*random(),night?t>.5?0x213a57:0x113654:c));
      if(j&&i)quad(row[i-1],row[i],next[i],next[i-1]);
    }
    row=next;
  }
  for(let i=0;i<900;i++){
    const x=(random()-.5)*196,z=8+362*random(),a=.29+2.2*random();
    const c=night?0x396584:random()>.81?0xfff3c6:0x78d8d6;
    quad(v(x,-.81,z,c),v(x-a,-.85,z+.13,c),v(x+a,-.84,z+.17,c));
  }
  // Irregular successive contours give each islet a beach, a cliff face
  // and a wooded ridge, without image maps or extra materials.
  function island(x,z,r,h){
    let last=[];
    const outline=Array.from({length:13},()=>.76+random()*.38);
    for(const [k,[size,y,c]] of [[1.44,-.86,0x48c4ba],[1.18,-.67,0x9fd3b1],
      [1,-.56,0xffdea0],[.86,.032*h,0xd3b581],[.71,h*.36,0x507f68],[.46,.65*h,0x609154],[.05,h,0x99b565],[0,h,0x94ad69]].entries()){
      const poly=[];
      for(let j=0;j<13;j++){
        const t=tau*j/13,u=size*outline[j]*r,b=k<3?y:y*(.69+.37*random());
        poly.push(v(x+Math.sin(t)*u+k*.026*r,b,z+.76*Math.cos(t)*u,night?0x234158:c));
      }
      if(k)for(let j=0;j<13;j++){
        const b=(j+1)%13;
        quad(last[j],last[b],poly[b],poly[j]);
      }
      last=poly;
    }
  }
  for(const patch of [[-77,54,24,22],[75,37,31,27],[-49,122,17,8],
    [53,171,18,9],[-85,185,24,12],[-40,253,9,3],[96,292,38,16]])island(...patch);
  // Shallow sloping shore under the city. The old land polygons end at
  // separate blocks. Fill only below the walkable surface and leave the
  // training line in front of the apron open.
  row=[];
  for(let i=0;i<=52;i++){
    const u=(i-26)*5,offset=Math.abs(u)<14?2:4+4*Math.sin(u*.09)+1.8*Math.sin(u*.28);
    const next=[[-70,-.32,0x83a066],[offset,-.26,0x8aaa62],[offset+2,-.4,0x507e52],
      [offset+4,-.74,0xf2ca85],[offset+8,-.845,0x92e3c2]].map(([z,y,c])=>v(u,y,z,night?0x2c4451:c));
    if(i)for(let j=1;j<next.length;j++)quad(row[j-1],row[j],next[j],next[j-1]);
    row=next;
  }
  // Continue underneath the local patch to the fog line on wide screens.
  water.rect(0,-1.045,90,1480,1320,night?0x173553:0x2586a8);
  water.done();
  return dome;
}

// Rounded banks sit at different distances. The narrow caps catch the
// light, while the flat, cooler bases sit at one level in each bank.
export function cumulus(dst,night){
  const clouds=paint(dst),{v,quad}=clouds;
  const bands=night?[0x253c5e,0x344762,0x4b6277,0x697880]:
    [0xb5d4e0,0xe2edec,0xfff8e8,0xffefd2];
  function puff(x,y,z,w,h){
    let row=[];
    for(const [j,[r,l]] of [[.42,-.035],[1,.08],[.87,.58],[.56,.88],[.03,1]].entries()){
      const next=[];
      for(let i=0;i<9;i++){
        const a=tau*i/9;
        const c=bands[Math.min(3,Math.max(0,j-1+Number(Math.cos(a)<-.3)))];
        next.push(v(x+Math.cos(a)*w*r,y+l*h,z+Math.sin(a)*w*r*.68,c));
      }
      if(j)for(let i=0;i<9;i++){
        const u=(i+1)%9;
        quad(row[i],row[u],next[u],next[i]);
        if(j===1&&i>0&&u)quad(row[0],row[u],row[i]);
      }
      row=next;
    }
  }
  for(const [x,z,h,w] of [[-69,17,44,1.14],[55,-8,31,.71],[-23,-99,27,.64],
    [94,113,42,1.03],[-72,189,36,.85],[42,239,32,.63],[-38,287,42,.53]]){
    for(const [dx,dz,r,p] of [[-24,1,11,3],[-12,-2,12,11],[0,-5,15,17],
      [15,-3,12,9],[25,0,11,3],[-5,4,10,6],[8,5,9,5]]){
      puff(x+dx*w,h,z+dz*w,r*w,p*w);
    }
  }
  clouds.done();
}
