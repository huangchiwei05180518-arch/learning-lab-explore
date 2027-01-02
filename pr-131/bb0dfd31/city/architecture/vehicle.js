import * as T from '../../vendor/three.module.js';
import {studio} from './studio.js';

// A tapered tyre footprint that travels with the chassis. One small
// vertex-coloured decal per moving vehicle, no light or shadow map.
const shade=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.55});
shade.userData.shared=true;
function contact(wheels){
  const side=Math.max(...wheels.map(w=>Math.abs(w.x)))+.324;
  const length=Math.max(...wheels.map(w=>Math.abs(w.z)+Math.min(.94,2.79*w.radius)));
  return contactPatch(side,length);
}
export function contactPatch(side,length){
  const g=new T.BufferGeometry();
  const n=20,position=[0,.012,0],tint=[3,4,8,255],index=[];
  const curve=v=>Math.sign(v)*Math.sqrt(Math.abs(v));
  for(const r of [.72,1]){
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n;
      position.push(r*side*curve(Math.cos(a)),.012,-r*length*curve(Math.sin(a)));
      tint.push(3,4,8,r===1?0:207);
    }
  }
  for(let i=1;i<=n;i++){
    const j=i%n+1;
    index.push(0,i,j,i,i+n,j,j,i+n,j+n);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(tint,4,true));
  g.setIndex(index);
  const mesh=new T.Mesh(g,shade);
  mesh.name='contact';mesh.userData.localGeometry=true;
  return mesh;
}

export function axles(xs,zs,r,w){
  const tyre=0x242b32,steel=0x80939b,ink=0x243748;
  return zs.flatMap(z=>xs.map(x=>({x,y:r,z,radius:r,steers:z>0,
    draw({tube}){
      tube(tyre,[-w,r*.006,0],[w,r*.006,0],r,r,14);
      tube(steel,[-w-.009,0,0],[w+.009,0,0],r*.641,r*.641,12);
      tube(ink,[-w-.019,0,0],[w+.019,0,0],r*.387,r*.387,9);
    }
  })));
}

// +Z forward, +Y up. Wheels turn about their hubs, steering is a parent
// transform. The seat camera and light/sound mounts travel with the cab.
export function vehicleRig(name,scale,pose,body,wheels,driver=[.365,1.585,1.354],wheelbase=2.718){
  const root=new T.Group();
  root.name=name;
  root.userData.architecture='vehicle';
  root.scale.setScalar(scale);
  function mount(name,x,y,z,parent=root){
    const pivot=new T.Group();
    pivot.position.set(x,y,z);pivot.name=name;
    parent.add(pivot);return pivot;
  }
  function geometry(node,draw){
    const pieces=[],s=studio(pieces);
    draw(s);s.finish();
    for(const mesh of pieces){
      mesh.userData.localGeometry=true;
      node.add(mesh);
    }
  }
  geometry(root,body);
  root.add(contact(wheels));
  const hubs=wheels.map(({x,y,z,radius,steers,draw},i)=>{
    const knuckle=mount('steer-'+i,x,y,z);
    const hub=mount('hub-'+i,0,0,0,knuckle);
    geometry(hub,draw);
    return {knuckle,hub,radius,steers,x};
  });
  const seat=mount('driver-seat',...driver);
  const eye=mount('driver-view',0,0,0,seat);
  eye.rotation.y=Math.PI;
  const beacon=mount('warning-lights',0,2.172,1.791);
  geometry(beacon,({soft})=>{
    for(const a of [-1,1])soft(0xffede2,a*.52,.012,.152,.517,.109,.031,.043);
  });
  beacon.visible=false;
  const siren=mount('siren',0,.67,2.213);
  siren.userData.enabled=false;
  function setPose({x,z,yaw,y=pose.y??.115}){
    Object.assign(pose,{x,z,yaw});
    root.position.set(x,y,z);root.rotation.y=yaw;
    root.updateMatrixWorld(true);
  }
  function steering(angle){
    for(const {knuckle,steers,x} of hubs){
      if(!steers)continue;
      const tangent=Math.tan(T.MathUtils.clamp(angle,-.73,.73));
      knuckle.rotation.y=Math.atan(wheelbase*tangent/(wheelbase-x*tangent));
    }
  }
  function roll(distance){
    for(const {hub,radius} of hubs)hub.rotation.x+=distance/(radius*scale);
  }
  setPose(pose);
  const rig={root,seat,eye,beacon,siren,hubs,mount,setPose,steering,roll,
    lights(on){beacon.visible=!!on;},
    sound(on){
      siren.userData.enabled=!!on;
      siren.dispatchEvent({type:'change',enabled:!!on});
    }
  };
  // Keep the live controller separate from serialisable Three.js userData.
  root.rig=rig;
  return rig;
}
