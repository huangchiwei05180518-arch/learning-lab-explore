import * as T from '../../vendor/three.module.js';
import {calculateSky,decodeStars} from '../taiwan-sky.js';
import {RAD,skyReference} from '../sky-frame.js';
import {EARTH,dip,smooth} from './journey.js';

// A small, seamless density field shared between the low and high cloud
// shells. This is weather illustration, never used as a star catalogue.
function weather(){
  const size=256;
  const map=new Uint8Array(size*size);
  const hash=(x,y)=>{
    const a=Math.imul(x,874223)+Math.imul(y,91353);
    const b=Math.imul(a^a>>>13,1274126177);
    return ((b^b>>>16)>>>0)/4294967296;
  };
  const ease=t=>t*t*(3-2*t);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    let s=0,a=.496;
    for(let m=8;m<=256;m*=2){
      const x=i*m/size,y=j*m/size,u=x|0,v=y|0;
      const b=(u+1)%m,c=(v+1)%m,t=ease(x-u),f=ease(y-v);
      s+=a*((1-f)*((1-t)*hash(u,v)+t*hash(b,v))+f*((1-t)*hash(u,c)+t*hash(b,c)));
      a*=.51;
    }
    map[i+j*size]=Math.min(255,Math.floor(s*254));
  }
  const texture=new T.DataTexture(map,size,size,T.RedFormat);
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}
const vertexShader=/* glsl */`
  varying vec2 st;
  varying vec3 sight;
  uniform mat3 basis;
  uniform vec2 span;
  void main(){
    st=uv;
    sight=basis*vec3(position.xy*span,-1.);
    gl_Position=vec4(position.xy,1.,1.);
  }
`;
const fragmentShader=/* glsl */`
  precision highp float;
  uniform sampler2D globe,weatherMap,street;
  uniform float heightKm,dipSin,streetMix,moonRadius,hasMap,globeRadius;
  uniform vec3 eye,sun,moon;
  uniform vec2 orbitLight;
  uniform mat3 earthFrame;
  varying vec2 st;
  varying vec3 sight;
  const float PI=3.14159265;
  float density(vec2 uv){return texture2D(weatherMap,uv).r;}
  // Shell intersection in actual km. Blend adjoining samples across a
  // cloud band; never replace the whole frame with a white flash.
  vec3 cloud(vec3 color,vec3 ray,float alt,float scale,float thick){
    float rise=alt-heightKm;
    float d=rise/(abs(ray.y)<.002?.002:ray.y);
    float facing=smoothstep(0.,.078,abs(ray.y));
    if(d<0. || d>110.)return color;
    vec2 uv=ray.xz*d/scale + vec2(.284,.732);
    float rho=density(uv)*.83+density(uv*2.16+.153)*.17;
    float tint=density(uv+.007)-rho;
    float edge=smoothstep(.315,.709,rho)*thick*facing*(1.-smoothstep(32.,110.,d));
    float light=clamp(.46+4.52*tint+rise*-.12,0.,1.);
    return mix(color,mix(vec3(.656,.771,.887),vec3(1.,.992,.956),light),edge);
  }
  void main(){
    vec3 ray=normalize(sight);
    float h=max(0.,heightKm);
    float air=exp(-h*.089);
    float rim=ray.y+dipSin;
    float topTurning=smoothstep(23.,112.,h);
    vec3 space=vec3(.006,.016,.041);
    float day=clamp(dot(ray,sun),0.,1.);
    vec3 blue=mix(vec3(.108,.354,.708),vec3(.68,.842,.916),pow(1.-clamp(rim,0.,1.),3.));
    vec3 color=mix(space,blue,clamp(air*1.28,0.,1.));
    float width=mix(.158,.012,sqrt(clamp(h/400.,0.,1.)))*(1.-.74*topTurning)+.011;
    float arc=exp(-abs(rim)/width);
    color+=vec3(.126,.487,.944)*arc*(1.-air*.76);
    color+=vec3(.325,.406,.395)*exp(-abs(rim)*2.86/width);
    // Real Sun and Moon directions, including the direction of the
    // terminator. The daylight exposure of the island is illustrative.
    float r=length(ray-sun);
    color+=vec3(1.,.935,.786)*(.637*exp(-r*28.)+.263*exp(-r*4.5)*air);
    color=mix(color,vec3(1.,1.,.98),1.-smoothstep(.00435,.00539,r));
    vec3 off=(ray-moon)/moonRadius;
    float md=dot(off,off);
    if(md<1.2){
      vec3 n=normalize(off-moon*sqrt(max(0.,1.-md)));
      float lit=.097+.895*sqrt(max(0.,dot(n,sun)));
      color=mix(color,lit*vec3(.996,.98,.94),(1.-smoothstep(.77,1.18,md))*(1.-air*.59));
    }
    // Ray/sphere intersection. Rationalising the near root keeps the
    // curvature stable even at the pad, where two large terms cancel.
    if(rim<.001){
      float q=1.+h/globeRadius;
      float dr=h/globeRadius*(q+1.);
      float z=-ray.y*q;
      float t=dr/max(.00001,z+sqrt(max(0.,z*z-dr)));
      vec3 p=normalize(vec3(0.,q,0.)+t*ray);
      vec3 normal=earthFrame*p;
      vec2 atlas=vec2(.75+atan(normal.z,normal.x)/6.283185,.5+asin(clamp(normal.y,-1.,1.))/PI);
      vec3 data=texture2D(globe,atlas).rgb;
      float incidence=clamp(-dot(p,ray),0.,1.);
      vec2 coast=p.xz*2.34+vec2(.151,-.018);
      float low=density(coast);
      vec2 swirl=coast+vec2(.12*(low-.52),sin(low*6.)*.04);
      float base=density(swirl*.934);
      float detail=density(swirl*4.);
      float high=density(swirl*11.74);
      float front=base*.56+detail*.29+high*.15;
      float cloud=smoothstep(.416,.614,front);
      vec3 ocean=mix(vec3(.022,.147,.302),vec3(.128,.382,.573),low);
      vec3 land=mix(ocean,data*.78+vec3(.049,.128,.173),hasMap*.8);
      vec3 sea=mix(land,vec3(.251,.56,.762),.19+.095*day);
      vec3 water=mix(vec3(.18,.491,.617)+vec3(.071*high),sea,smoothstep(2.,28.,h));
      vec3 deck=mix(vec3(.493,.672,.821),vec3(.994,.992,.98),clamp(.324+.47*high+2.94*(detail-low),0.,1.));
      water=mix(water,deck,cloud*.941*smoothstep(3.1,22.,h));
      float haze=pow(1.-incidence,3.)*(.92-.523*topTurning);
      water=mix(water,vec3(.684,.852,.956),haze);
      water+=vec3(.251,.391,.402)*exp(-abs(rim)*2.8/width);
      // On the cupola bench only, light the globe with the same parallel
      // rays as its section diagram. A faint rim keeps the limb legible.
      if(dot(orbitLight,orbitLight)>.5){
        float shade=smoothstep(-.14,.14,dot(p.xy,orbitLight));
        vec3 night=water*vec3(.072,.114,.217)+vec3(.09,.24,.53)*arc;
        water=mix(night,water,shade);
      }
      color=mix(color,water,1.-smoothstep(-.001,.001,rim));
    }
    float visibleCity=0.;
    if(streetMix>0.){
      vec4 town=texture2D(street,st);
      // The island street is rendered from this exact perspective each
      // frame. Taper only the unbuilt edge of the finite ground backing.
      vec2 where=eye.xz-ray.xz*max(eye.y,1.)/min(ray.y,-.001);
      float coast=length((where+vec2(-4.,16.))/vec2(108.,93.));
      coast+=.227*(density(where*.0064)-.5)+.043*sin(where.x*.201+where.y*.114);
      float distant=smoothstep(.046,.377,h);
      float mask=1.-distant*smoothstep(.998,1.048,coast);
      // The sky uses display colours, also when the weather pass is offscreen.
      vec3 city=sRGBTransferOETF(vec4(town.rgb,1.)).rgb;
      city=mix(city,vec3(.941,.849,.641),distant*.781*smoothstep(.951,.992,coast));
      city=mix(city,vec3(.363,.861,.829),distant*smoothstep(.993,1.019,coast));
      visibleCity=streetMix*mask*town.a;
      color=mix(color,city,visibleCity);
    }
    if(h<90.&&visibleCity<.98){
      vec3 nearColor=color;
      color=cloud(color,ray,8.23,44.,.469);
      color=cloud(color,ray,3.28,19.,.854);
      color=cloud(color,ray,1.72,12.,.93);
      float vapor=exp(-abs(h-1.72)*2.7)+exp(-abs(h-3.28)*2.);
      color=mix(color,vec3(.882,.921,.971),vapor*(.384+.331*density(ray.xz*.4+h*.2)));
      color=mix(color,nearColor,visibleCity);
    }
    gl_FragColor=vec4(color,1.);
  }
`;


function starField(rows,uniforms){
  const positions=new T.BufferAttribute(new Float32Array(rows.length*3),3);
  positions.setUsage(T.DynamicDrawUsage);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',positions);
  geometry.setAttribute('magnitude',new T.Float32BufferAttribute(rows.map(s=>s.mag),1));
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float heightKm,dipSin,ratio;
      attribute float magnitude;
      varying float light;
      void main(){
        vec3 p=mat3(viewMatrix)*position;
        gl_Position=projectionMatrix*vec4(p,1.);
        gl_Position.z=gl_Position.w; // Far plane, behind the visitor deck.
        float a=smoothstep(13.,56.,heightKm)*smoothstep(.018,.077,position.y+dipSin);
        float b=clamp(1.-(magnitude+1.5)/7.,0.,1.);
        light=a*(.522+.478*sqrt(b));
        gl_PointSize=max(1.84,ratio*2.02)+ratio*3.1*b*b;
      }
    `,
    fragmentShader:`
      varying float light;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.884,.931,1.,light*(1.-smoothstep(.126,.497,r)));
      }
    `
  });
  const points=new T.Points(geometry,material);
  points.frustumCulled=false;
  points.renderOrder=1;
  return points;
}
export async function readSky(signal){
  const load=async name=>{
    const response=await fetch(new URL('../../assets/space/'+name,import.meta.url),{signal,cache:'force-cache'});
    if(!response.ok)throw new Error('Sky asset '+response.status);
    return response;
  };
  const [rows,blob]=await Promise.all([
    load('hyg-v41-bright.bin').then(r=>r.arrayBuffer()).then(decodeStars).catch(()=>null),
    load('orbit/earth.webp').then(r=>r.blob()).catch(()=>null)
  ]);
  if(signal.aborted)return;
  let image=null;
  try{if(blob)image=await createImageBitmap(blob,{imageOrientation:'flipY'});}catch{/* colour-only ocean */}
  if(signal.aborted){image?.close();return;}
  return {rows,image,reference:skyReference()};
}
export function makeSky({image,rows,reference},target){
  const fog=weather(),earth=image?new T.Texture(image):fog;
  if(image){
    earth.wrapS=T.RepeatWrapping;
    earth.needsUpdate=true;
  }
  const date=new Date();
  const f=reference.latitude*RAD,l=reference.longitude*RAD;
  // East / up / south in the site frame, mapped onto the globe.
  const matrix=new T.Matrix3().set(
    -Math.sin(l), Math.cos(f)*Math.cos(l),Math.sin(f)*Math.cos(l),
    0,Math.sin(f),-Math.cos(f),
    Math.cos(l),Math.cos(f)*Math.sin(l),Math.sin(f)*Math.sin(l));
  const uniforms={};
  for(const [key,value] of Object.entries({globe:earth,weatherMap:fog,street:target.texture,
    heightKm:0,globeRadius:EARTH,ratio:1,dipSin:0,eye:new T.Vector3(),sun:new T.Vector3(),
    moon:new T.Vector3(),hasMap:image?1:0,moonRadius:0,streetMix:1,earthFrame:matrix,
    orbitLight:new T.Vector2(),span:new T.Vector2(),basis:new T.Matrix3()}))uniforms[key]={value};
  const dome=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,depthTest:true,depthWrite:false
  }));
  dome.frustumCulled=false;
  // The sphere and the weather texture belong to this shader alone. Supply
  // their actual textures to the normal residency counter as well.
  dome.material.map=earth;dome.material.normalMap=fog;
  const sky=new T.Scene();sky.add(dome);
  const stars=starField(rows||[],uniforms);sky.add(stars);
  // WebKit can present a cleared canvas for one frame whenever a change
  // of quality resizes it. Only the expensive weather pass needs to scale.
  // Draw it in a colour-only target and reuse the dome's full-screen quad.
  const weatherPass=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const preview=new T.Mesh(dome.geometry,new T.ShaderMaterial({
    uniforms:{frame:{value:weatherPass.texture}},depthWrite:false,
    vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:'varying vec2 st; uniform sampler2D frame; void main(){gl_FragColor=texture2D(frame,st);}'
  }));
  preview.frustumCulled=false;
  function layer(renderer,camera){
    if(weatherPass.width===1)return sky;
    renderer.setRenderTarget(weatherPass);
    renderer.render(sky,camera);
    return preview;
  }
  let last='',bodies;
  const copy=({value},[n,e,u])=>value.set(e,u,-n);
  function update(camera,km,seconds,weight,ratio,orbitMinute=null){
    if(orbitMinute===null)uniforms.orbitLight.value.set(0,0);
    else{
      const phase=orbitMinute*Math.PI/45;
      uniforms.orbitLight.value.set(-Math.sin(phase),Math.cos(phase));
    }
    const instant=Math.round(seconds),bucket=Math.round(km);
    const next=instant+':'+bucket;
    if(next!==last){
      last=next;
      date.setTime(reference.epoch+instant*1000);
      bodies=calculateSky(date,rows||[],{...reference,elevationMeters:bucket*1000},false);
      copy(uniforms.sun,bodies.sun.vector);copy(uniforms.moon,bodies.moon.vector);
      uniforms.moonRadius.value=bodies.angularRadius*RAD;
      const attr=stars.geometry.attributes.position;
      for(let i=0;i<(rows?.length||0);i++){
        const [n,e,u]=rows[i].vector;
        attr.setXYZ(i,e,u,-n);
      }
      attr.needsUpdate=true;
    }
    const span=Math.tan(camera.fov*RAD/2);
    uniforms.span.value.set(span*camera.aspect,span);
    uniforms.ratio.value=ratio;
    uniforms.basis.value.setFromMatrix4(camera.matrixWorld);
    uniforms.eye.value.copy(camera.position);
    uniforms.heightKm.value=km;
    uniforms.dipSin.value=Math.sin(dip(km));
    uniforms.streetMix.value=weight;
    stars.visible=!!rows&&km>13;
    return bodies;
  }
  function dispose(){
    for(const obj of [dome,stars]){obj.geometry.dispose();obj.material.dispose();}
    weatherPass.dispose();preview.material.dispose();
    fog.dispose();
    if(image){earth.dispose();image.close();}
    sky.clear();
  }
  return {sky,update,dispose,reference,earth,fog,weatherPass,layer};
}
