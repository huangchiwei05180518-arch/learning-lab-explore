import * as T from '../../vendor/three.module.js';
import {approaches,rise} from './z01-ground.js';
import {waymarks as landmarks} from '../landmarks.js';
import {entranceRail} from './learning-rail.js?v=1';

// Only the walking camera filters this layer. Interior equipment labels
// stay readable inside even when the street silhouettes are being studied.
export const signLayer=1;

// Coordinates are in the original architectural plans. Detailed facades
// keep their own lettering; mount a small badge alongside it where clear.
const near={
  'aviation-terminal':true,market:true,hospital:true,library:true,school:true,sports:true,'island-station':true,
  'power-hall':[1.343,2.861,-.42,.437],'wafer-hall':[1.343,2.861,-.42,.437],
  'police-station':[-36.21,2.969,38.184,.475],
  'fire-station':[-22.05,3.205,37.768,.57],
  'shopping-centre':[-13.99,3.21,38.29,.566],
  'clothing-shop':[6.564,2.826,38.656,.424]
};

// Only coverage goes into the shared R8 sheet. The enamel colours come
// from the same records as the map icons, as per-vertex attributes. The
// cropped badge is reused on side walls and at close range. No font loads.
const leaf='M12 21V11M12 16C4 16 3 11 3 5C9 5 12 8 12 13M12 17C21 16 21 9 21 3C15 4 12 7 12 13';
const drop='M12 2C10 6 4 10 4 14A8 8 0 0 0 20 14C20 10 14 6 12 2ZM8 14Q8 18 12 18';
const park=approaches.map(p=>({...p,path:p.id.startsWith('water-')?drop:leaf}));
const back={name:'回廣場',color:0xa35b2b,path:'M12 21V3M5 10L12 3L19 10'};
let sheet;
function lettering(){
  const width=816,tiles=new Map();
  let x=0,y=0,row=0;
  for(const d of [...landmarks.filter(d=>d.mount),...park,back]){
    const h=['plaza','market','clinic'].includes(d.owner)?60:40,w=Math.round(h*(1.52+.69*d.name.length));
    if(x+w+8>width){x=0;y+=row;row=0;}
    tiles.set(d,{x:x+4,y:y+4,w,h});
    x+=w+8;row=Math.max(row,h+8);
  }
  const height=y+row;
  const ink=new Uint8Array(width*height),canvas=document.createElement('canvas');
  canvas.width=Math.max(...[...tiles.values()].map(t=>t.w));canvas.height=60;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  for(const [d,{x,y,w,h}] of tiles){
    c.clearRect(0,0,w,h);
    c.font='750 '+Math.round(h*.675)+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
    c.textBaseline='middle';c.textAlign='center';
    c.fillText(d.name,(w+h)/2,h*.524,w-h*1.31);
    c.save();c.translate(h/8,h/8);c.scale(h/32,h/32);
    c.lineCap=c.lineJoin='round';c.lineWidth=2;c.stroke(new Path2D(d.path));c.restore();
    const pixels=c.getImageData(0,0,w,h).data;
    for(let j=0,i=3;j<h;j++){
      let at=(y+h-1-j)*width+x;
      for(let k=0;k<w;k++,i+=4)ink[at++]=pixels[i];
    }
  }
  canvas.width=canvas.height=0;
  const map=new T.DataTexture(ink,width,height,T.RedFormat,T.UnsignedByteType);
  map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.needsUpdate=true;map.userData.budgetOwner='plaza';
  const material=new T.MeshBasicMaterial({map,vertexColors:true});
  material.userData.shared=true;
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.97,.88),texture2D(map,vMapUv).r);');
  };
  return {width,height,tiles,material};
}

export function addWaymarks(list,owner,lod='far'){
  if(typeof document==='undefined')return;
  const plaza=owner==='plaza',detail=lod==='near';
  const facades=landmarks.filter(d=>d.owner===owner&&d.mount);
  for(const d of facades){
    const lamp=entranceRail(d,lod);
    if(lamp){lamp.layers.set(signLayer);list.push(lamp);}
  }
  const group=facades.filter(d=>!detail||near[d.id]);
  if(!group.length)return;
  const {width,height,tiles,material}=sheet??=lettering();
  const positions=[],colors=[],uv=[],index=[],names=[];
  const tone=new T.Color();
  function mount(d,x,y,z,yaw,w,h,badge=false){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const l=-w*.5,r=w*.5,b=-h*.5,t=h*.5,back=-h*.17;
    const {x:u,y:v,w:tw,h:th}=tiles.get(d);
    function face(color,points,start=0,end=0){
      const offset=positions.length/3;
      tone.set(color);
      for(const [a,k,f] of points){
        positions.push(x+c*a+s*f,y+k,z-s*a+c*f);
        colors.push(tone.r,tone.g,tone.b);
      }
      const left=start/width,right=end/width,low=end?v/height:0,high=end?(v+th)/height:0;
      uv.push(left,low,right,low,right,high,left,high);
      index.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
    }
    // Bronze reveal and folded metal returns. The back stays opaque so
    // lettering is never seen reversed when walking under a canopy.
    const edge=0x1c333c,base=b-.033;
    face(edge,[[r,base,back],[l,base,back],[l,t,back],[r,t,back]]);
    face(edge,[[l,t,0],[r,t,0],[r,t,back],[l,t,back]]);
    face(edge,[[l,base,back],[r,base,back],[r,base,0],[l,base,0]]);
    for(const a of [-1,1]){
      const k=a*r,f=a>0?0:back,g=back-f;
      face(edge,[[k,base,f],[k,base,g],[k,t,g],[k,t,f]]);
    }
    function panel(color,left,right,low,high,...tile){
      face(color,[[left,low,0],[right,low,0],[right,high,0],[left,high,0]],...tile);
    }
    panel(0xedc57c,l,r,base,b);
    // Leave the solid bronze frame on the facade. Only the two gallery
    // names and their icons are separate inserts in the shared atlas.
    const inlay=plaza&&(d.id==='museum'||d.id==='art-gallery');
    if(inlay){
      const f=-.012;
      face(0x14343e,[[l,b,f],[r,b,f],[r,t,f],[l,t,f]]);
      finish();
    }
    panel(d.color,l,l+h,b,t,u,u+th);
    if(!badge){
      // The lettering is centred on its plate, clear of the emblem.
      names.push(positions.length/3,Math.min(1,.675*h*d.name.length/(w-h)));
      panel(0x14343e,l+h,r,b,t,u+th,u+tw);
    }
    if(inlay)finish(true);
  }
  if(plaza)for(const d of park){
    const {x,z}=d,y=1.637+rise(x,z);
    mount(d,x,y,z+.097,0,1.265,.336);
    mount(back,x,y,z-.097,Math.PI,1.265,.336);
  }
  for(const d of group){
    const {id,site}=d;
    const [u,y,v,yaw,w]=d.mount;
    if(detail&&near[id]!==true){
      const [x,h,z,size]=near[id];
      const local=owner==='grid'||owner==='wafer';
      mount(d,local?u+x:x,h,local?site.front+z:z,yaw,size,size,true);
      continue;
    }
    const h=Math.min(w/(1.54+.69*d.name.length),plaza?.883:owner==='metro'?.551:1.46);
    if(plaza||owner==='camp-visitor'){
      mount(d,d.x,y,d.z,yaw+(site?.heading||0),w*(site?.scale||1),h);
    }else{
      mount(d,u,y-(site.datum||0),v,yaw,w,h);
    }
    // Cross streets see the end walls of the teaching rooms, not their
    // entrance canopy. Keep signs high, clear of doors and all paths.
    if(!d.entry&&(owner==='grid'||owner==='wafer')){
      const [l,r,n,f]=site.footprint;
      for(const a of [-1,1])mount(d,a<0?l-.076:r+.076,2.24,(n+f)/2,a*Math.PI/2,1.82,1.82,true);
    }
    if(id==='shopping-centre')mount(d,-16.808,3.916,33.929,-Math.PI/2,2.41,2.41,true);
    if(id==='fire-station')mount(d,-20.21,2.31,34.77,Math.PI/2,1.94,1.94,true);
    if(id==='island-station')mount(d,9.34,2.18,.54,Math.PI/2,1.8,1.8,true);
  }
  finish();
  function finish(inlay=false){
    if(!index.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(index);
    const mesh=new T.Mesh(geo,material);
    mesh.layers.set(signLayer);
    mesh.userData.architecture='signs';mesh.userData.budgetOwner=owner;
    if(names.length)Object.assign(mesh.userData,{lettering:names.slice(),corners:[3,2,0]});
    if(inlay){
      geo.computeBoundingSphere();
      mesh.material=material.clone();
      mesh.material.onBeforeCompile=material.onBeforeCompile;
      mesh.material.transparent=true;
      mesh.material.depthWrite=false;
      mesh.userData.lintel=true;
      mesh.userData.localGeometry=true;
    }
    list.push(mesh);
    positions.length=colors.length=uv.length=index.length=names.length=0;
  }
}
