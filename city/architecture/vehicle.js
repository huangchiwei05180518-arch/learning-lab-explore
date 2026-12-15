import * as T from '../../vendor/three.module.js';
import {studio} from './studio.js';

// +Z forward, +Y up. Wheels turn about their hubs, steering is a parent
// transform. The seat camera and light/sound mounts travel with the cab.
export function vehicleRig(name,scale,pose,body,wheels,driver=[.365,1.585,1.354]){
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
  function setPose({x,z,yaw,y=.115}){
    Object.assign(pose,{x,z,yaw});
    root.position.set(x,y,z);root.rotation.y=yaw;
    root.updateMatrixWorld(true);
  }
  function steering(angle){
    for(const {knuckle,steers,x} of hubs){
      if(!steers)continue;
      const tangent=Math.tan(T.MathUtils.clamp(angle,-.73,.73));
      const wheelbase=2.718;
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
