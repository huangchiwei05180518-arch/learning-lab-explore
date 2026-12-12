import * as T from '../vendor/three.module.js';
import {halls} from './places.js';

export const detector={x:halls.physics.x+1.219,y:1.52,z:-5.2,width:1.48,height:1.16};
export function slitView(kind,aspect) {
  if(kind==='waves'){
    const fov=2*Math.atan(Math.max(1.00,1.91/aspect)/2.7)*180/Math.PI;
    return {eye:[-8.14,3.72,-3.94],at:[-8.14,1.42,-5.2],fov};
  }
  if(kind==='detector'){
    const distance=.92, fov=2*Math.atan(Math.max(.96,.95/aspect)/distance)*180/Math.PI;
    return {eye:[detector.x-distance,detector.y,detector.z],at:[detector.x,detector.y,detector.z],fov};
  }
  // Start close enough to read the detector while keeping the source and slit in frame.
  const fov=2*Math.atan(Math.max(.282,.504/aspect))*180/Math.PI;
  return {eye:[-10.1,2.82,-2.1],at:[-8.15,1.47,-5.2],fov};
}

export const openingOffsets = mode=>mode==='single'?[0]:[-.27,.27];

export function buildSlitParts(mode,hits,weight=null,comparison=false,histogram=null) {
  const group=new T.Group();
  const x=halls.physics.x,z=detector.z;
  function mesh(g,color,unlit=false){
    const mat=unlit?new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false}):
      new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.76});
    const m=new T.Mesh(g,mat);group.add(m);return m;
  }
  // All geometry is kept in world coordinates, allowing the same depth test in software and WebGL.
  function box(cx,y,cz,w,h,d,color,unlit=false){
    return mesh(new T.BoxGeometry(w,h,d).toNonIndexed().translate(cx,y,cz),color,unlit);
  }
  const openings=openingOffsets(mode);
  const aperture=.087;
  let low=-.66;
  for(const at of openings){
    const edge=at-aperture;box(x,1.40,z+(low+edge)/2,.075,.96,edge-low,0x244949);low=at+aperture;
    for(const dz of [-aperture-.012,aperture+.012])box(x-.042,1.40,z+at+dz,.015,.86,.025,0xffdd8f,true);
  }
  box(x,1.40,z+(low+.66)/2,.075,.96,.66-low,0x244949);
  for(const y of [.92,1.88])box(x,y,z,.10,.055,1.36,0x487676);
  if(mode==='marked')for(const at of openings){
    box(x+.13,1.88,z+at,.19,.16,.15,0xf0a45d,true);
    box(x+.15,1.07,z+at,.14,.26,.035,0xe88b53,true);
  }
  if(histogram){
    for(const [row,counts] of histogram.rows.entries()){
      const baseline=detector.y+(row===0?.738:.617),color=row===0?0xb6a0ff:0x6fdcc8;
      box(detector.x-.006,baseline-.007,detector.z,.009,.008,detector.width,0x435b68,true);
      for(const [i,count] of counts.entries()){
        if(!count)continue;
        const s=(i+.5)/counts.length,height=.076*count/histogram.peak;
        box(detector.x-.010,baseline+height/2,detector.z+(.5-s)*detector.width,.009,height,detector.width/(counts.length+.8),color,true);
      }
    }
  }
  if(weight){
    // This violet strip is the predicted probability envelope, not registered detections.
    function strip(baseline,color,interfering,bins){
      box(detector.x-.006,baseline-.007,detector.z,.009,.008,detector.width,0x435b68,true);
      for(let i=0;i<bins;i++){
        const s=(i+.5)/bins,p=weight(s*2-1,interfering);
        if(p>.018){
          const height=.010+.066*p;
          box(detector.x-.010,baseline+height/2,detector.z+(.5-s)*detector.width,.009,height,detector.width/(bins+.8),color,true);
        }
      }
    }
    if(comparison){
      strip(detector.y+.738,0xb6a0ff,true,65);
      strip(detector.y+.617,0x6fdcc8,false,65);
    }else{
      strip(detector.y+.596,0x93a8fb,mode==='double',33);
    }
  }
  if(comparison?.rows){
    for(const y of [-detector.height/6,detector.height/6]){
      box(detector.x-.014,detector.y+y,detector.z,.006,.009,detector.width,0x68818a,true);
    }
  }
  if(hits.length||comparison?.rows?.some(row=>row.length)){
    const points=[];
    const radius=comparison?.rows?.length?.008:hits.length===1?.033:hits.length<10?.022:hits.length<100?.013:.009;
    const groups=comparison?.rows??[hits];
    for(const [row,samples] of groups.entries())for(const [sx,sy] of samples){
      const cy=detector.y+(groups.length===3?(1.5-row-sy)*detector.height/3:(.5-sy)*detector.height);
      const cz=detector.z+(.5-sx)*detector.width;
      for(let k=0;k<4;k++){
        const a=k*Math.PI*.5,b=a+Math.PI*.5;
        points.push(detector.x,cy,cz,detector.x,cy+radius*Math.cos(a),cz+radius*Math.sin(a),detector.x,cy+radius*Math.cos(b),cz+radius*Math.sin(b));
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
    mesh(g,0xffc27a,true);
  }
  return group;
}
