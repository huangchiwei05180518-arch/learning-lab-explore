import {softwareRenderer} from '../../city/software.js?v=county-atlas-1';

// Keep real scene nodes, their indexed geometry and visibility hierarchy.
// Refresh the display list when a different county or point is selected.
export function createSoftwareWorld(canvas,options) {
  const renderer=softwareRenderer(canvas,{children:[]},{...options,worldMatrices:true});
  renderer.setSize(canvas.width||1,canvas.height||1);
  let world;
  function setScene(scene) {
    world=scene;
    scene.updateMatrixWorld(true);
    const meshes=[];
    scene.traverse(node=>{if(node.isMesh)meshes.push(node);});
    renderer.setDynamic(meshes);
  }
  return {
    setScene,
    update(){if(world)setScene(world);},
    setSize:renderer.setSize,
    render(scene,camera){
      camera.updateMatrixWorld(true);
      renderer.render(scene,camera);
    }
  };
}
