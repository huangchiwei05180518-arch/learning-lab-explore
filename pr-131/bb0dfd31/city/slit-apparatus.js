import * as T from '../vendor/three.module.js';
import {halls} from './places.js';

export const detector={x:halls.physics.x+1.219,y:1.52,z:-5.2,width:1.48,height:1.16};
// The receiving surface stays fixed during a run. Only after emission
// stops can it turn on its stand to show three rows to the observer.
export function panelMatrix(turn){
  const {x,y,z}=detector;
  return new T.Matrix4().makeTranslation(x+.245*turn,y+.228*turn,z+.411*turn)
    .multiply(new T.Matrix4().makeRotationY(.86*turn))
    .multiply(new T.Matrix4().makeRotationZ(-.175*turn))
    .multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
}

export function turnPanel(room,parts,turn,atDesk){
  if(room&&(room.userData.atDesk??false)!==atDesk){
    room.userData.atDesk=atDesk;
    for(const mesh of room.children)if(mesh.userData.deskDirection)mesh.visible=!atDesk;
  }
  let matrix;
  for(const group of [room,parts]){
    if(!group||turn===(group.userData.slitTurn??0))continue;
    group.userData.slitTurn=turn;
    matrix??=panelMatrix(turn);
    for(const mesh of group.children)if(mesh.userData.slitPanel){
      mesh.matrixAutoUpdate=false;
      mesh.matrix.copy(matrix);
      mesh.matrixWorldNeedsUpdate=true;
    }
  }
}

export function slitView(kind,aspect,monitor,height=Infinity,turn=0) {
  if(kind==='waves'){
    const fov=2*Math.atan(Math.max(1.00,1.91/aspect)/2.7)*180/Math.PI;
    return {eye:[-8.14,3.72,-3.94],at:[-8.14,1.42,-5.2],fov};
  }
  // The scene controls occupy the outer 52 CSS px on a phone. A 320 px
  // phone and a tablet may share an aspect but have different clearances.
  const halfReadout=.612/Math.max(.42,1-116/height);
  if(kind==='detector'&&monitor){
    const {x,y,z,yaw,scale}=monitor,d=scale*1.9;
    const fov=2*Math.atan(Math.max(1.134,1.03/aspect,halfReadout)*scale/d)*180/Math.PI;
    return {eye:[x+d*Math.sin(yaw),y,z+d*Math.cos(yaw)],at:[x,y,z],fov};
  }
  if(kind==='detector'){
    const distance=.92, fov=2*Math.atan(Math.max(.96,.95/aspect,halfReadout)/distance)*180/Math.PI;
    return {eye:[detector.x-distance,detector.y,detector.z],at:[detector.x,detector.y,detector.z],fov};
  }
  // Include the three labels on the front rail as well as the far
  // top corner of the detector. Portrait screens fit the width first.
  const short=T.MathUtils.clamp((392-height)/120,0,1);
  const extent=T.MathUtils.lerp(Math.max(.339+.034*short,.536/aspect),Math.max(.397,.565/aspect),turn);
  const fov=2*Math.atan(extent)*180/Math.PI;
  const aim=T.MathUtils.lerp(1.107+.212*short,1.49,turn);
  return {eye:[-9.94,2.69,-1.05],at:[-8.22+.286*turn,aim,-4.98],fov};
}

// One set of screen colours serves both the real-time dots and their bars.
export const distributionColors=[0xffd083,0x79eedb,0xff9d82];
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
  const paired=comparison?.rows?.length===2,three=comparison?.rows?.length===3;
  const monitor=comparison?.monitor;
  const projection=group.children.length;
  if(monitor){
    const {x,y,z}=detector;
    box(x+.038,y,z,.064,1.244,2.26,0x091f2b,true);
    for(const d of [-1,1]){
      box(x,y,z+.827*d,.015,1.123,.015,0x276273,true);
      for(let n=-4;n<=4;n++)
        box(x,y+.124*n,z+.914*d,.012,.014,n%2?.071:.11,0x93bcb9,true);
    }
  }
  if(paired){
    // Fixed screen windows are shared with the counter. Nothing is drawn
    // between an unobserved slit and its registered detection.
    const {x,y,z,width:w,height:h}=detector;
    box(x-.014,y,z,.006,.011,w,0x98aeb1,true);
    for(const [a,b]of comparison.windows){
      for(const t of [a,b])box(x-.007,y,z+(.5-t)*w,.004,h,.005,0xd8e3d3,true);
      for(const dy of [-.49,0,.49])box(x-.007,y+h*dy,z+(.5-(a+b)/2)*w,.004,.013,(b-a)*w,0xd8e3d3,true);
    }
    for(const d of [-1,1])box(x-.014,y+d*h*.25,z+w*.488,.006,.184,.019,d>0?0x85f1d8:0xffbd76,true);
  }else if(comparison?.rows){
    for(const y of [-detector.height/6,detector.height/6]){
      box(detector.x-.014,detector.y+y,detector.z,.006,.009,detector.width,0x68818a,true);
    }
  }
  if(hits.length||comparison?.rows?.some(row=>row.length)){
    const dot=three&&!monitor&&comparison.count<=400?.012:.008;
    const radius=comparison?.rows?.length?dot:hits.length===1?.033:hits.length<10?.022:hits.length<100?.013:.009;
    const groups=comparison?.rows??[hits];
    const clouds=groups.map(()=>[]);
    for(const [row,samples] of groups.entries()){
      const points=clouds[row];
      for(const [sx,sy] of samples){
        const cy=detector.y+(.5-(row+sy)/groups.length)*detector.height;
        const cz=detector.z+(.5-sx)*detector.width;
        const cx=detector.x-(paired?.013:0);
        for(let k=0;k<4;k++){
          const a=k*Math.PI*.5,b=a+Math.PI*.5;
          points.push(cx,cy,cz,cx,cy+radius*Math.cos(a),cz+radius*Math.sin(a),cx,cy+radius*Math.cos(b),cz+radius*Math.sin(b));
        }
      }
    }
    for(const [row,points] of clouds.entries()){
      if(!points.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
      mesh(g,three?distributionColors[row]:paired?(row?0xffbd76:0x85f1d8):0xffc27a,true);
    }
  }
  if(monitor){
    // Move only the readout, in world coordinates for both renderers.
    // The visitor, emitters and physical slit plate do not move between floors.
    const {x,y,z,yaw,scale}=monitor;
    const matrix=new T.Matrix4().makeTranslation(x,y,z)
      .multiply(new T.Matrix4().makeRotationY(yaw+Math.PI/2))
      .multiply(new T.Matrix4().makeScale(scale,scale,scale))
      .multiply(new T.Matrix4().makeTranslation(-detector.x,-detector.y,-detector.z));
    for(const m of group.children.slice(projection))m.geometry.applyMatrix4(matrix);
  }else{
    for(const m of group.children.slice(projection)){
      m.userData.slitPanel=true;
      m.userData.localGeometry=true;
    }
  }
  return group;
}
