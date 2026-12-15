// The distant scene uses angular sizes in the same inertial frame as the
// camera. The close scene uses metres. Avoid a 400,000 km depth buffer.
import * as T from '../../vendor/three.module.js';
import {calculateSky} from '../taiwan-sky.js';
import {EARTH,MOON} from './lunar-astronomy.js';

// A tiled monochrome relief layer for low orbit, never used for named
// lunar features or the ephemeris. All crater rims share one 64 KiB map.
function relief(){
  const n=256,mask=n-1,shade=new Uint8Array(n*n);
  shade.fill(128);
  let seed=740;
  const next=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
  for(let i=0;i<272;i++){
    const x=next()*n,y=next()*n;
    const r=2.3+14*(1-i/272)**6;
    const a=Math.ceil(1.52*r);
    for(let j=-a;j<=a;j++)for(let k=-a;k<=a;k++){
      const u=(k+.5)/r,v=(j+.5)/r,d=Math.hypot(u,v);
      if(d>1.46)continue;
      const base=((j+Math.floor(y))&mask)*n+((k+Math.floor(x))&mask);
      const wall=Math.exp(-24*(d-.768)**2),rim=Math.exp(-32*(d-1.073)**2);
      const side=.66*u+.745*v;
      const value=-24*Math.max(0,1-d)+side*(124*wall-83*rim)+18*rim;
      shade[base]=Math.max(0,Math.min(255,shade[base]+value));
    }
  }
  const map=new T.DataTexture(shade,n,n,T.RedFormat);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

const vertexShader=/* glsl */`
  varying vec3 sight;
  uniform mat3 basis;
  uniform vec2 span;
  void main(){
    sight=basis*vec3(position.xy*span,-1.);
    gl_Position=vec4(position.xy,1.,1.);
  }
`;
const fragmentShader=/* glsl */`
  precision highp float;
  uniform sampler2D globe,regolith,cloud,reliefMap;
  uniform vec4 earth,moon;
  uniform vec3 sun;
  uniform float alpha,hasEarth,hasMoon,pixel,nearest;
  uniform mat3 earthFrame,moonFrame;
  varying vec3 sight;
  const float PI=3.14159265;
  vec2 atlas(vec3 normal,float origin){
    return vec2(origin+atan(normal.z,normal.x)/(2.*PI),.5+asin(clamp(normal.y,-1.,1.))/PI);
  }
  vec3 earthTone(vec3 n,float limb,float light){
    vec2 uv=atlas(earthFrame*n,.75);
    vec3 land=mix(vec3(.033,.225,.389),texture2D(globe,uv).rgb,hasEarth);
    vec2 z=vec2(uv.x*4.,uv.y*2.);
    float front=texture2D(cloud,z).r;
    float swirl=texture2D(cloud,z*1.91+vec2(.186*front,.11*cos(23.*uv.x))).r;
    float thin=texture2D(cloud,z*7.).r;
    float weather=smoothstep(.47,.652,.54*front+.29*swirl+.17*thin);
    vec3 ocean=land*vec3(.94,1.07,1.15)+vec3(.016,.088,.166);
    vec3 day=mix(ocean,vec3(.736,.849,.921)+thin*.24,weather*.938);
    day*=.461+.64*sqrt(max(light,0.));
    day+=vec3(.257,.58,.901)*pow(1.-limb,3.);
    vec3 night=vec3(.012,.031,.077)+land*vec3(.053,.057,.091)+weather*.044;
    return mix(night,day,smoothstep(-.067,.098,light));
  }
  vec3 moonTone(vec3 n,float limb,float light){
    vec2 uv=atlas(moonFrame*n,0.);
    float albedo=mix(.36,texture2D(regolith,uv).r,hasMoon);
    float grain=texture2D(cloud,vec2(72.,36.)*uv).r;
    vec2 z=vec2(11.,5.5)*uv;
    float rim=texture2D(reliefMap,z).r-.5;
    float fine=texture2D(reliefMap,z*3.0+vec2(.34,.6)).r-.5;
    float rock=.479+albedo*1.28+.43*(grain-.5)+(.711*rim+.45*fine)*smoothstep(.19,.72,moon.w);
    float illumination=.31+.67*sqrt(max(light,0.));
    float other=.116+.099*(1.-limb);
    return vec3(.973,.963,.943)*rock*mix(other,illumination,smoothstep(-.059,.087,light));
  }
  vec3 show(vec3 bg,vec3 ray,vec4 body,bool planet){
    float along=dot(ray,body.xyz);
    if(along<=0.)return bg;
    vec3 off=along*ray-body.xyz;
    float miss=length(off)-body.w;
    float rim=miss/max(along,.002);
    float thickness=.017*body.w;
    if(planet&&rim<.09){
      float shine=.33+.67*smoothstep(-.6,.37,dot(normalize(off-.00001*body.xyz),sun));
      bg+=vec3(.15,.52,.97)*shine*exp(-abs(rim)/thickness);
    }
    if(rim>pixel)return bg;
    // Near ray/sphere intersection. Using the perpendicular offset avoids
    // catastrophic cancellation for a small, distant Moon.
    float depth=sqrt(max(0.,body.w*body.w-dot(off,off)));
    vec3 n=normalize(off-depth*ray);
    float incidence=clamp(-dot(n,ray),.0,1.);
    float light=dot(n,sun);
    vec3 color=planet?earthTone(n,incidence,light):moonTone(n,incidence,light);
    return mix(bg,color,1.-smoothstep(-pixel,pixel,rim));
  }
  void main(){
    vec3 ray=normalize(sight);
    vec3 color=mix(vec3(.005,.012,.032),vec3(.019,.046,.086),.5+.5*ray.y);
    float r=length(ray-sun);
    color+=vec3(1.,.897,.744)*(.88*exp(-r*24.)+.161*exp(-r*3.7));
    color=mix(color,vec3(1.,1.,.98),1.-smoothstep(.00435,.00539,r));
    if(nearest>.5){
      color=show(show(color,ray,moon,false),ray,earth,true);
    }else{
      color=show(show(color,ray,earth,true),ray,moon,false);
    }
    gl_FragColor=vec4(color,alpha);
  }
`;

function field(rows,uniforms){
  const coords=new Float32Array(3*rows.length),mag=new Float32Array(rows.length);
  rows.forEach(({vector:[n,e,u],mag:m},i)=>{
    coords.set([e,u,-n],3*i);
    mag[i]=m;
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(coords,3));
  geometry.setAttribute('magnitude',new T.BufferAttribute(mag,1));
  const material=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:/* glsl */`
      attribute float magnitude;
      uniform vec4 earth,moon;
      uniform float alpha,ratio;
      varying float light;
      float visible(vec4 body){
        return step(dot(position,body.xyz),sqrt(max(0.,1.-body.w*body.w)));
      }
      void main(){
        vec3 p=mat3(viewMatrix)*position;
        gl_Position=projectionMatrix*vec4(p,1.);
        float b=clamp(1.-(magnitude+1.5)/7.,0.,1.);
        light=alpha*visible(earth)*visible(moon)*(.5+.5*sqrt(b));
        gl_PointSize=max(1.94,ratio*2.17)+ratio*3.86*b*b;
      }
    `,
    fragmentShader:/* glsl */`
      varying float light;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.875,.919,.992,light*(1.-smoothstep(.132,.499,r)));
      }
    `
  });
  const points=new T.Points(geometry,material);
  points.frustumCulled=false;points.renderOrder=1;
  return points;
}

export function deepSky({earth,fog},{reference,image,rows},supplies,epoch){
  const atlas=supplies.image?new T.Texture(supplies.image):fog;
  if(supplies.image){
    atlas.wrapS=T.RepeatWrapping;atlas.needsUpdate=true;
  }
  const uniforms={},detail=relief();
  for(const [key,value] of Object.entries({
    reliefMap:detail,regolith:atlas,globe:earth,cloud:fog,hasEarth:image?1:0,hasMoon:supplies.image?1:0,alpha:0,ratio:1,
    earth:new T.Vector4(),moon:new T.Vector4(),sun:new T.Vector3(),nearest:1,pixel:0,
    basis:new T.Matrix3(),span:new T.Vector2(),earthFrame:new T.Matrix3(),moonFrame:new T.Matrix3()
  }))uniforms[key]={value};
  const dome=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,depthTest:false,depthWrite:false
  }));
  dome.frustumCulled=false;
  dome.material.map=atlas;dome.material.normalMap=detail;
  const scene=new T.Scene();
  if(rows)calculateSky(new Date(epoch),rows,{...reference,elevationMeters:400000},false);
  const stars=field(rows||[],uniforms);
  scene.add(dome,stars);
  function body({value},p,r){
    value.set(p.x,p.y,p.z,r).multiplyScalar(1/p.length());
  }
  function place(v,camera,alpha,renderer){
    body(uniforms.earth,v.earth,EARTH);
    body(uniforms.moon,v.moon,MOON);
    uniforms.sun.value.copy(v.sun);
    uniforms.earthFrame.value.copy(v.earthFrame);
    uniforms.moonFrame.value.copy(v.moonFrame);
    uniforms.nearest.value=v.moon.lengthSq()<v.earth.lengthSq()?0:1;
    uniforms.basis.value.setFromMatrix4(camera.matrixWorld);
    const span=Math.tan(camera.fov*Math.PI/360);
    uniforms.span.value.set(span*camera.aspect,span);
    uniforms.pixel.value=span*1.47/renderer.domElement.height;
    uniforms.ratio.value=renderer.getPixelRatio();
    uniforms.alpha.value=alpha;
  }
  function dispose(){
    for(const obj of [dome,stars]){obj.geometry.dispose();obj.material.dispose();}
    detail.dispose();
    if(supplies.image)atlas.dispose();
    scene.clear();
  }
  return {scene,place,dispose};
}
