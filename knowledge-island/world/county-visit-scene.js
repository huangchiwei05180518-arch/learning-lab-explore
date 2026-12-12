import * as T from '../../vendor/three.module.js';
import {block,plate,tree} from './model-kit.js';

export const visitEyeHeight=1.68;
const walkerRadius=.16;
const pathColor=0x428b75;

// Collision is derived from the same meshes as the visible model. Rotated walls
// keep their own axes so a doorway in the roundhouse stays open.
export function modelBarriers(model){
  const rocks=[];
  model.updateMatrixWorld(true);
  model.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.visitScenery)return;
    mesh.geometry.computeBoundingBox();
    const local=mesh.geometry.boundingBox;
    const box=local.clone().applyMatrix4(mesh.matrixWorld);
    if(box.max.y<=.55||box.min.y>=visitEyeHeight+.03)return;
    const e=mesh.matrixWorld.elements;
    const c=Math.atan2(e[8],e[10]);
    const cos=Math.cos(c),sin=Math.sin(c);
    const size=local.getSize(new T.Vector3()).multiply(mesh.getWorldScale(new T.Vector3()));
    const center=local.getCenter(new T.Vector3()).applyMatrix4(mesh.matrixWorld);
    const halfX=size.x/2+walkerRadius,halfZ=size.z/2+walkerRadius;
    rocks.push({
      minX:box.min.x-walkerRadius,maxX:box.max.x+walkerRadius,
      minZ:box.min.z-walkerRadius,maxZ:box.max.z+walkerRadius,
      blocks(x,z){
        const dx=x-center.x,dz=z-center.z;
        return Math.abs(dx*cos-dz*sin)<halfX&&Math.abs(dx*sin+dz*cos)<halfZ;
      }
    });
  });
  return rocks;
}

function approach(group,gate,outsideX,outsideZ){
  for(let i=1;i<=4;i++){
    const x=gate[0]+outsideX*i*.54,z=gate[1]+outsideZ*i*.54;
    plate(group,[
      [x-outsideX*.22,z-outsideZ*.22],
      [x+outsideX*.16-outsideZ*.17,z+outsideZ*.16+outsideX*.17],
      [x+outsideX*.16+outsideZ*.17,z+outsideZ*.16-outsideX*.17]
    ],.32,pathColor);
  }
}

export function makeCountyVisit(config,place){
  const layout=config.visits[place.id];
  const {gate,inside,area}=layout;
  const direction=new T.Vector2(gate[0]-inside[0],gate[1]-inside[1]).normalize();
  const [x,z]=layout.start??[gate[0]+direction.x*3.76,gate[1]+direction.y*3.76];
  const scene=new T.Scene();
  scene.background=new T.Color(0xc4d7cf);
  scene.add(new T.HemisphereLight(0xffedce,0xb0c0b5,2.45));
  const sun=new T.DirectionalLight(0xffe7c5,2.1);
  sun.position.set(-9,15,8);scene.add(sun);
  const model=config.makeLandmark(place.id);
  const rocks=modelBarriers(model);
  const modelBounds=new T.Box3().setFromObject(model);
  const bounds={
    minX:modelBounds.min.x-2.2,maxX:modelBounds.max.x+2.2,
    minZ:layout.northLimit??modelBounds.min.z-2.0,maxZ:Math.max(modelBounds.max.z,z)+2.0
  };
  const local=new T.Group();
  local.add(model);
  block(local,0,-.12,0,260,.24,260,0x9aa586);
  block(local,0,.04,0,Math.max(bounds.maxX,-bounds.minX)*2,.08,Math.max(bounds.maxZ,-bounds.minZ)*2,0xbfb49c);
  approach(local,gate,direction.x,direction.y);
  for(const [x,z] of [[bounds.minX-3,bounds.maxZ-4],[bounds.maxX+4,bounds.maxZ-6],[bounds.maxX+5,bounds.minZ-2]]){
    tree(local,x,z,1.45);
  }
  // Model front points to +Z in the authoring space and to this bearing on the county map.
  local.rotation.y=(180-place.bearing)*Math.PI/180;
  scene.add(local);
  return {scene,rocks,bounds,start:{x,z},yaw:Math.atan2(x-gate[0],z-gate[1]),
    rotation:local.rotation.y,layout,area};
}

export function inVisitArea(position,area){
  const {x,z}=position;
  return x>area[0]&&x<area[2]&&z>area[1]&&z<area[3];
}
