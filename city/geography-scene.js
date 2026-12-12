import * as T from '../vendor/three.module.js';
import {geoLandmarks} from '../knowledge-island/world/central-rail-geodata.js?v=landmark-catalog-2';
import {block,cylinder,tree} from '../knowledge-island/world/model-kit.js';
import {makeLandmark} from '../knowledge-island/world/landmark-models.js';
import {daylight,ribbon,trainModel,modernStation,makeGeography} from '../knowledge-island/world/rail-geography-scene.js?v=landmark-catalog-2';
import {createSoftwareWorld} from '../knowledge-island/world/world-software.js';
import {networks,stationWalkOrigin} from './geography-route.js?v=taichung-stations-1';
import {makeTrainScenery,scenicTrainPose} from './train-scenery.js';
import {batchMeshes} from './world.js';

function buildStationArea(scene,area){
  const network=networks[area],{nodes,paths}=network;
  const points=Object.values(nodes);
  for(const ids of paths){
    const line=ids.map(id=>nodes[id]);
    ribbon(scene,line,.022,3.0,0xa5947e,.043);
    ribbon(scene,line,.047,2.75,0xeee0c6,.015);
  }
  for(const [x,z] of points)cylinder(scene,x,.049,z,1.365,.013,0xeee0c6,{sides:16});
  for(let i=0;i<points.length;i+=3){
    const [x,z]=points[i],offset=i%2===0?4.7:-4.7;
    const position=[x+offset,z+1.5];
    if(network.nearest(position).distance>3.1)tree(scene,...position,.77+(i%4)*.07,{tint:0x779674});
  }

  const [px,pz]=nodes.platform;
  modernStation(scene,area==='taichung'?px+7.6:px+7.5,pz+4.1,area==='taichung');
  const train=trainModel(.67);
  train.position.set(px+1.6,.09,pz+7.3);
  train.rotation.y=Math.PI/2;
  scene.add(train);
  ribbon(scene,[[px-13,pz+7.3],[px+17,pz+7.3]],.025,2.2,0x676b62,.05);
  for(const side of [-.49,.49])ribbon(scene,[[px-13,pz+7.3+side],[px+17,pz+7.3+side]],.092,.086,0x4c5452,.08);
  for(const waypoint of [nodes.platform,nodes.roundhouse].filter(Boolean)){
    cylinder(scene,waypoint[0],.063,waypoint[1],.68,.026,0x608a80,{sides:16});
    cylinder(scene,waypoint[0],.081,waypoint[1],.45,.016,0xece2cb,{sides:16});
  }
}
function makeChanghua(){
  const network=networks.changhua, scene=daylight(0xcadbd2);
  scene.fog=new T.FogExp2(0xd3ded4,.013);
  const xs=Object.values(network.nodes).map(p=>p[0]), zs=Object.values(network.nodes).map(p=>p[1]);
  const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
  block(scene,x,-.25,z,Math.max(...xs)-Math.min(...xs)+135,.50,Math.max(...zs)-Math.min(...zs)+135,0xa5b692);
  buildStationArea(scene,'changhua');
  ribbon(scene,network.route(network.nodes.platform,'roundhouse'),.061,.14,0x398276,.016);
  const landmark=makeLandmark('changhua-roundhouse');
  const reference=network.local(geoLandmarks.find(place=>place.id==='changhua-roundhouse').point);
  landmark.object.scale.setScalar(.78);
  landmark.object.position.set(reference[0],.08,reference[1]);
  scene.add(landmark.object);
  return {scene,mechanism:landmark.action};
}

export function makeTaichungStationExtension(){
  const local=new T.Group();
  const {nodes,paths}=networks.taichung;
  const [x,z]=nodes.platform;
  block(local,24,-.06,0,42,.13,18,0xa8ad81);
  block(local,x+1,.018,z+2,8,.036,6,0xe4d7bd);
  buildStationArea(local,'taichung');
  // Follow the plaza paving from the original forecourt to the platform.
  ribbon(local,paths[0].map(key=>nodes[key]),.063,.12,0x398276,.016);
  local.position.set(stationWalkOrigin.x,0,stationWalkOrigin.z);
  local.rotation.y=Math.PI;
  local.updateMatrixWorld(true);
  const meshes=[];
  local.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const worldMesh=mesh.clone(false);
    worldMesh.matrix.copy(mesh.matrixWorld);
    meshes.push(worldMesh);
  });
  return batchMeshes(meshes);
}

export function geographyRenderer(canvas){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
  if(!context)return createSoftwareWorld(canvas);
  const renderer=new T.WebGLRenderer({canvas,context});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
  return renderer;
}

export function geographyView(canvas,counties){
  const renderer=geographyRenderer(canvas);
  const walking=new T.PerspectiveCamera(65,1,.08,135);
  const aerial=new T.PerspectiveCamera(43,1,.1,960);
  const inside=new T.PerspectiveCamera(66,1,.07,180);
  let active,overview,changhua,scenery,width=0,height=0;
  function prepare(area){
    if(area==='overview')return overview??=makeGeography(counties);
    if(area==='ride')return scenery??=makeTrainScenery();
    return changhua??=makeChanghua();
  }
  function draw(state,ride,angle='right',glance=0){
    const view=prepare(ride?(angle==='overview'?'overview':'ride'):state.area);
    if(active!==view){
      renderer.setScene?.(view.scene,view.train);
      active=view;
    }
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      renderer.setSize(w,h,false);
      width=w;height=h;
    }
    const camera=ride?(angle==='overview'?aerial:inside):walking;
    camera.aspect=w/h;
    if(camera===inside){
      const pose=scenicTrainPose(ride,angle,glance);
      view.train.position.set(pose.x,pose.y,pose.z);
      view.train.rotation.y=ride.yaw;
      camera.fov=camera.aspect<1?79:63;
      camera.position.set(pose.x,pose.y+1.72,pose.z);
      camera.rotation.set(-.085,pose.yaw,0,'YXZ');
    }else if(ride){
      view.train.visible=true;
      view.train.position.set(ride.x,1,ride.z);
      view.train.rotation.y=ride.yaw;
      const height=camera.aspect<.9?81:64;
      camera.position.set(ride.x,height,ride.z+height*.49);
      camera.lookAt(ride.x,0,ride.z);
    }else{
      camera.position.set(state.x,1.73,state.z);
      camera.rotation.set(-.065,state.yaw,0,'YXZ');
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    renderer.render(view.scene,camera);
  }
  return {draw,turn(){
    const local=prepare('changhua');
    if(!local.mechanism)return false;
    local.mechanism.move();
    renderer.update?.();
    return true;
  }};
}
