import * as T from '../../vendor/three.module.js';
import {softwareRenderer} from '../../city/software.js?v=county-atlas-1';

export function createSoftwareWorld(canvas,options) {
  const renderer=softwareRenderer(canvas,{children:[]},options);
  const flat=new WeakMap();
  const normalMatrix=new T.Matrix3(), vertex=new T.Vector3(), normal=new T.Vector3();
  renderer.setSize(canvas.width||1,canvas.height||1);
  let world,animated;

  function bake(mesh) {
    let geometry=flat.get(mesh.geometry);
    if(!geometry){
      geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
      flat.set(mesh.geometry,geometry);
    }
    const input=geometry.attributes;
    const p=new Float32Array(input.position.count*3), n=new Float32Array(p.length);
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    for(let i=0;i<input.position.count;i++){
      vertex.fromBufferAttribute(input.position,i).applyMatrix4(mesh.matrixWorld).toArray(p,i*3);
      normal.fromBufferAttribute(input.normal,i).applyNormalMatrix(normalMatrix).toArray(n,i*3);
    }
    return {material:mesh.material,geometry:{attributes:{position:{array:p},normal:{array:n}}}};
  }

  function setScene(scene,actor) {
    world=scene;animated=actor;
    scene.updateMatrixWorld(true);
    const visible=[];
    const actorMeshes=new Set();
    actor?.traverse(node=>actorMeshes.add(node));
    scene.traverseVisible(node=>{if(node.isMesh&&!actorMeshes.has(node))visible.push(bake(node));});
    renderer.setDistricts(visible);
    renderer.setDynamic([]);
  }
  return {
    setScene,
    update(){if(world)setScene(world,animated);},
    setSize:renderer.setSize,
    render(scene,camera){
      if(animated){
        animated.updateWorldMatrix(true,true);
        const moving=[];
        animated.traverseVisible(node=>{if(node.isMesh)moving.push(bake(node));});
        renderer.setDynamic(moving);
      }
      camera.updateMatrixWorld(true);
      renderer.render(scene,camera);
    }
  };
}
