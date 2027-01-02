import * as T from '../../vendor/three.module.js';
import {lights} from '../learning-lights.js?v=1';

// Lamps live in each facade's own drawing frame. Only the plaza has its
// site placement baked into the base geometry. Near trims sit on the
// existing lintels and never project down into a doorway.
function railMount(d,lod){
  const s=d.site,[u,y,v,yaw,width]=d.mount;
  // At the pier a low lintel crosses the sloping portico. Fit the
  // single lamp above its signboard at both distances.
  if(d.id==='passenger-pier')return [u,y+.601,v,yaw,width*.62];
  // The courtyard is drawn directly in world coordinates, like its lettering.
  if(d.id==='camp-visitor')return [d.x,y+.369,d.z-.017,yaw,width*.76];
  if(lod==='near'){
    const [x,z]=s.origin;
    switch(d.id){
      case 'fire-station':return [x+.13,2.837,z+3.394,0,2.41];
      case 'police-station':return [x,2.641,z+3.678,0,4.28];
      case 'spaceport':return [s.hall[0]-.191,2.729,0,yaw,2.714];
      case 'wafer-hall':
      case 'power-hall':return [x,2.563,s.front-.429,yaw,2.925];
    }
  }
  const plaza=d.owner==='plaza';
  const h=Math.min(width/(1.54+.69*d.name.length),plaza?.883:1.46);
  const at=plaza?s.pose([u,v,yaw]):[u,v,yaw];
  return [at[0],y-h/2-.089-(s.datum||0),at[1],at[2],width*.956*(plaza?s.scale:1)];
}
const enamel=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
enamel.userData.shared=true;

// One draw call per loaded entrance. The diffuser moves behind the dark
// baffle when unpowered. Updating a single buffer works on the software
// renderer too, which caches colours but reads positions at draw time.
export function entranceRail(d,lod='far',initial=lights.buildings.get(d.id)){
  if(!initial)return;
  const [x,y,z,angle,width]=railMount(d,lod);
  const c=Math.cos(angle),s=Math.sin(angle),a=width/2,h=.092;
  const vertices=[],index=[],colors=[],lenses=[];
  const tint=new T.Color();
  function quad(color,...points){
    const offset=vertices.length/3;
    tint.set(color);
    // These are fixed enamels. Both renderers read normalized channels,
    // so pack linear RGB once per quad and keep positions at full precision.
    const red=Math.round(tint.r*255),green=Math.round(tint.g*255),blue=Math.round(tint.b*255);
    for(const [r,t,f] of points){
      vertices.push(x+c*r+s*f,y+t,z-s*r+c*f);
      colors.push(red,green,blue);
    }
    index.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  }
  const back=-.144,face=.018;
  quad(0x172c35,[-a,-h,face],[a,-h,face],[a,h,face],[-a,h,face]);
  quad(0x203744,[a,-h,back],[-a,-h,back],[-a,h,back],[a,h,back]);
  quad(0x516675,[-a,h,face],[a,h,face],[a,h,back],[-a,h,back]);
  quad(0x273e4a,[-a,-h,back],[a,-h,back],[a,-h,face],[-a,-h,face]);
  for(const end of [-1,1]){
    const side=a*end,r=end>0?face:back,l=end>0?back:face;
    quad(0xb38554,[side,-h,r],[side,-h,l],[side,h,l],[side,h,r]);
  }
  function pane(color,left,right,bottom,top,depth){
    quad(color,[left,bottom,depth],[right,bottom,depth],[right,top,depth],[left,top,depth]);
  }
  // One lens per real measurement. Wider brass breaks separate the three
  // journeys that start at the same space centre.
  const margin=.055,seam=.018,joint=.074;
  const pitch=(width-2*margin+seam-(initial.parts.length-1)*joint)/initial.flags.length;
  let r=-a+margin;
  for(const part of initial.parts){
    if(lenses.length){
      pane(0xdfb575,r+.009,r+joint-seam-.009,-h,h,.027);
      r+=joint;
    }
    for(let j=0;j<part.total;j++){
      const end=r+pitch-seam;
      pane(0x455d66,r,end,-.058,.058,.023);
      pane(0x637882,r,end,.035,.058,.024);
      lenses.push({start:vertices.length/3,left:r,right:end});
      pane(0xf3b14c,r,end,-.058,.058,.032);
      pane(0xfff8b2,r+.006,end-.006,-.034,.034,.034);
      r+=pitch;
    }
  }
  const g=new T.BufferGeometry();
  const positions=new T.Float32BufferAttribute(vertices,3);
  g.setAttribute('position',positions);
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  g.setIndex(index);
  const mesh=new T.Mesh(g,enamel);
  mesh.name='passport-'+d.id;
  mesh.userData={architecture:'learning-rail',streetSign:true,place:d.id};
  const cache=[];
  function sync(group){
    let changed=false;
    for(const [i,on] of group.flags.entries()){
      if(cache[i]===on)continue;
      cache[i]=on;changed=true;
      const {start,left,right}=lenses[i];
      for(let k=0;k<8;k++){
        const t=start+k;
        const step=k<4?0:.006;
        const offset=k%4===0||k%4===3?left+step:right-step;
        const depth=(on?.032:.002)+(k>=4?.002:0);
        positions.setX(t,x+c*offset+s*depth);
        positions.setZ(t,z-s*offset+c*depth);
      }
    }
    if(changed)positions.needsUpdate=true;
    mesh.userData.lit=cache.filter(Boolean).length;
  }
  sync(initial);
  const refresh=()=>sync(lights.buildings.get(d.id));
  globalThis.addEventListener?.('island-learned',refresh);
  g.addEventListener('dispose',()=>globalThis.removeEventListener?.('island-learned',refresh));
  return mesh;
}
