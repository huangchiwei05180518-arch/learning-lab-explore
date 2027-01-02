// Local landing site in metres, an illustration rather than a survey.
import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {disposeBlock,duringBuild} from '../architecture/resources.js';
import {smooth} from './lunar-course.js';

export const PAD_X=-.57,PAD_Z=-15.19;
const two=2*Math.PI;
function terrain(){
  let state=127;
  // Only for rocks and craters, never for the sky.
  const number=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const basins=[[11,-11,4.22],[-14,-6,5.25],[5,-3,1.39],[-5.6,-2.4,1.01],
    [29,-58,16],[-74,-131,41],[39,-184,41],[-173,-317,106]];
  for(let j=0;j<50;j++){
    const r=8+number()**2*144,a=number()*two;
    basins.push([r*Math.cos(a),r*Math.sin(a),1.22+r*(.033+.113*number())]);
  }
  function height(x,z,r=Math.hypot(x,z)){
    let d=.063*Math.sin(x*1.47+z*1.81)+.12*Math.cos(z*.713-x*.442);
    for(const [cx,cz,size] of basins){
      if(Math.abs(x-cx)>size*1.48||Math.abs(z-cz)>size*1.48)continue;
      const p=Math.hypot(x-cx,z-cz)/size;
      d+=size*(.094*Math.exp(-((p-1)**2)*42)-.168*(1-smooth(.22,1,p)));
    }
    const ridge=.052+.039*Math.sin(.044*x+.021*z)+.031*Math.sin(z*.067-x*.093);
    d+=ridge*Math.min(230,r)*smooth(49,275,r)+.59*Math.cos(.173*x-.085*z)*smooth(9,27,r);
    // Leave a flat pad for the feet. The horizon follows lunar curvature.
    return d*smooth(3.97,8,Math.hypot(x-PAD_X,z-PAD_Z))*smooth(1.85,5,r)-Math.max(0,r-18)**2/3474800;
  }
  const slices=128,rings=76;
  const pos=new Float32Array(3*slices*(rings+1)),index=new Uint16Array(6*slices*rings);
  for(let j=0;j<=rings;j++){
    const r=1.5*(Math.exp(j/rings*7.19)-1);
    for(let i=0;i<slices;i++){
      const a=i/slices*two,x=r*Math.cos(a),z=r*Math.sin(a),k=j*slices+i;
      pos[k*3]=x;pos[k*3+1]=height(x,z,r);pos[k*3+2]=z;
      if(j===rings)continue;
      const n=i+1===slices?k+1-slices:k+1;
      index.set([k,n,k+slices,n,n+slices,k+slices],6*k);
    }
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.BufferAttribute(pos,3));
  mesh.setIndex(new T.BufferAttribute(index,1));
  mesh.computeVertexNormals();
  function rocks(group){
    const parts=[],s=studio(parts);
    for(let i=0;i<230;i++){
      const r=1.4+number()**2*44,a=two*number();
      const x=r*Math.sin(a),z=r*Math.cos(a);
      if(Math.hypot(x-PAD_X,z-PAD_Z)<3.9)continue;
      const y=height(x,z),scale=(.026+.056*r)*(.12+number()**3);
      const rock=[0x898681,0x78767a,0x585b61,0x67676c][i%4];
      const apex=[x+scale*.24,y+scale*(.41+.572*number()),z+.131*scale];
      const points=[];
      for(let k=0;k<6;k++){
        const angle=k*two/6+a;
        points.push([x+Math.sin(angle)*scale*(.63+number()*.56),y+scale*(.07+number()*.33),z+.82*scale*Math.cos(angle)]);
      }
      // A broken shoulder below the crown keeps near rocks from sharing
      // the same pyramidal silhouette. All facets stay in one draw call.
      const crown=points.map(([u,h,v],k)=>{
        const f=.59+.173*Math.sin(a*4.2+k*1.36);
        return [u+f*(apex[0]-u),h+(apex[1]-h)*(.54+.44*f),v+f*(apex[2]-v)];
      });
      for(let k=0;k<6;k++){
        const next=(k+1)%6;
        const u=points[k],v=points[next];
        s.face(rock,crown[k],crown[next],apex);
        s.face(rock,u,v,crown[next],crown[k]);
        s.face(rock,u,[u[0],y-.41*scale,u[2]],[v[0],y-.41*scale,v[2]],v);
      }
    }
    s.finish();group.add(...parts);
  }
  return {mesh,rocks};
}

export function landscape(fog){
  const stage=new T.Group(),meter={peak:0,bytes:0},scatter=new T.Group();
  const {mesh,rocks}=terrain();
  duringBuild(meter,()=>rocks(scatter));
  const uniforms={weatherMap:{value:fog},sun:{value:new T.Vector3()},alpha:{value:1},shade:{value:0}};
  const ground=new T.Mesh(mesh,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:true,
    vertexShader:/* glsl */`
      varying vec3 p,n;
      void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:/* glsl */`
      precision highp float;
      uniform sampler2D weatherMap;
      uniform vec3 sun;
      uniform float alpha,shade;
      varying vec3 p,n;
      void main(){
        vec2 at=p.xz;
        vec3 textureL=vec3(texture2D(weatherMap,at*.005).r,texture2D(weatherMap,at*.077).r,
          texture2D(weatherMap,at*.89).r);
        float grey=dot(textureL,vec3(.28,.24,.37));
        float l=max(.0,dot(normalize(n),normalize(vec3(-.73,.39,.52)+.32*sun)));
        float tone=.39+.625*l;
        tone*=.9+.18*textureL.z;
        vec2 d=at-vec2(${PAD_X},${PAD_Z});
        float under=length((d-vec2(1.96,-1.26))/vec2(4.55,2.35));
        float contact=length(d/vec2(2.59,2.71));
        float ao=.77-.39*smoothstep(.42,1.,under)-.38*smoothstep(.48,1.,contact);
        tone*=1.-shade*ao;
        vec3 color=mix(vec3(.28,.286,.322),vec3(.95,.922,.885),grey)*tone;
        color+=vec3(.043,.048,.066)*smoothstep(28.,500.,length(at));
        gl_FragColor=vec4(color,alpha*(1.-smoothstep(900.,1840.,length(at))));
      }`
  }));
  stage.add(ground,scatter);
  const inverse=new T.Quaternion();
  function place(v,frame){
    const alt=v.height*1000;
    stage.visible=alt<1150;
    if(!stage.visible)return;
    uniforms.alpha.value=1-smooth(116,1150,alt);
    uniforms.shade.value=1-smooth(4,34,alt);
    uniforms.sun.value.copy(v.sun).applyQuaternion(inverse.copy(frame).invert());
    stage.position.copy(v.normal).multiplyScalar(-alt);
    stage.quaternion.copy(frame);
    scatter.visible=alt<116;
  }
  return {stage,place,peak:meter.peak,dispose(){disposeBlock(stage);}};
}
