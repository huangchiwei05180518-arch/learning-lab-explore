import {makeLandmark} from '../knowledge-island/world/landmark-models.js';
import {batchMeshes} from './world.js?v=city-world-1';
import {roundhouseSite} from './central-rail-route.js';

export function createRoundhouse(turns){
  const {object,action}=makeLandmark('changhua-roundhouse');
  object.position.set(roundhouseSite.x,.01,roundhouseSite.z);
  object.rotation.y=Math.PI/2;
  action.move(turns);
  return {
    rotate:action.move,
    batch(){
      object.updateMatrixWorld(true);
      const meshes=[];
      object.traverse(node=>{
        if(node.isMesh)meshes.push({geometry:node.geometry,material:node.material,matrix:node.matrixWorld});
      });
      return batchMeshes(meshes);
    }
  };
}
