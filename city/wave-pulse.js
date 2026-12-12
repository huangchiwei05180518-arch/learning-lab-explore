import * as T from '../vendor/three.module.js';
import {detector,openingOffsets} from './slit-apparatus.js';

// Stylized wavefronts, shown at a readable speed; no animation encodes a photon trajectory.
export function buildWavePulse(mode,progress) {
  const group=new T.Group();
  const cx=-8, z=detector.z,y=1.47;
  function ribbon(vertices,color){
    if(!vertices.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    group.add(new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false})));
  }
  function arc(cx,cz,r,spread,color,startClip=-Infinity,endClip=Infinity){
    if(r<.025)return;
    const vertices=[], half=.016,N=24;
    for(let i=0;i<N;i++){
      const a=(2*i/N-1)*spread,b=(2*(i+1)/N-1)*spread;
      function p(t,dr){return [cx+(r+dr)*Math.cos(t),y,cz+(r+dr)*Math.sin(t)];}
      const A=p(a,-half),B=p(a,half),C=p(b,-half),D=p(b,half);
      if([A,B,C,D].every(q=>q[0]>startClip&&q[0]<endClip))vertices.push(...A,...B,...C,...B,...D,...C);
    }
    ribbon(vertices,color);
  }
  const front=Math.min(1,Math.max(0,progress))*2.19;
  for(let k=0;k<3;k++){
    const distance=front-k*.135;
    arc(cx-1.05,z,distance,.48,0xffd88a,-Infinity,cx-.055);
    const r=distance-1.04;
    for(const [i,offset] of openingOffsets(mode).entries()){
      // Orthogonal path tags retain both alternatives, but the intensity strip has no interference term.
      const color=mode==='marked'?(i?0xfdc172:0x71daf1):(i?0xb6a0ff:0x6fe8ee);
      arc(cx+.055,z+offset,r,1.36,color,cx+.04,detector.x-.017);
    }
  }
  return group;
}
