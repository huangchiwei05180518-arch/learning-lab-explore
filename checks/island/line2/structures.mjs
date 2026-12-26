// Standalone comparison of the actual near models. No camera changes in user walks.
import * as T from './vendor/three.module.js';
import {batchMeshes} from './city/world.js';
import {addWaymarks} from './city/architecture/waymarks.js';
export async function parts(mode){
  const list=[];
  let owner,site,route,duty,equipment,cams,origin=[0,0,0],options={},decorate;
  if(mode==='school'||mode==='library'){
    const school=mode==='school';
    owner=mode;
    site=(await import('./city/architecture/sites.js'))[mode];
    const wing=await import('./city/architecture/'+mode+'.js');
    for(const _ of wing.build(list)){}
    // On main the teaching equipment and staff load separately at the
    // threshold. Include the same child in the model photos and export.
    if(wing.interior){
      const inside=await wing.interior.load();
      for(const _ of inside.build(list)){}
    }
    const plan=await import('./city/architecture/learning-plan.js');
    route=wing.walks;duty=wing.duty;
    equipment=plan[mode+'Equipment'];
    options.furniture=school?{desks:plan.desks,benches:plan.benches}:{shelves:plan.shelves};
    const gate=school?0:-3.68;
    cams={
      front:[[.084,2.809,-13.436],[0,2.437,.478],36],
      west:[[-12.936,5.169,-8.326],[0,2.433,2.811],38],
      east:[[14.165,5.748,-8.431],[.268,2.684,2.21],38],
      rear:[[3.742,4.22,19.988],[.17,2.318,6.038],39],
      roof:[[7.47,13.846,-6.84],[0,2.222,2.277],51],
      porch:[[gate+.441,1.663,-4.381],[gate,3.476,.741],67],
      door:[[gate,1.674,-1.592],[gate,1.846,2.137],78]
    };
    Object.assign(cams,school?{
      wind:[[2.843,3.442,-2.918],[2.676,3.692,1.792],50],
      air:[[2.813,1.648,2.585],[2.871,3.451,3.992],78],
      class:[[.247,1.718,1.414],[-3.556,1.638,5.897],76],
      desk:[[1.18,1.602,4.833],[3.716,1.687,1.802],79],
      glass:[[-1.952,1.724,1.742],[-3.361,1.694,-1.315],82]
    }:{
      desk:[[-3.757,1.774,1.269],[-.214,1.507,3.46],83],
      lamp:[[2.167,1.713,2.815],[4.242,1.827,.429],79],
      atrium:[[-1.857,1.632,3.836],[1.937,3.302,1.941],81],
      glass:[[4.15,1.72,1.15],[4.32,1.85,-.74],82],
      books:[[3.962,1.611,2.464],[1.763,1.725,5.21],75]
    });
  }
  if(mode==='camp'){
    const {districtMeshes}=await import('./city/district-world.js');
    const {districtById}=await import('./city/districts.js');
    const camp=await import('./city/camp-exhibition.js');
    site=districtById.get('camp-visitor');
    list.push(...districtMeshes(site));
    options.halls=camp.campRooms;
    options.zOrigin=camp.campOrigin??67;
    if(camp.campGuide)route=[camp.campGuide(camp.campRooms)];
    options.collision='city/camp-exhibition.js';
    decorate=group=>{
      const plates=[];addWaymarks(plates,site.id,'far');
      for(const m of plates)group.add(m);
    };
    cams={
      front:[[1,4.918,47.657],[1,1.675,67.991],42],
      west:[[-18.56,6.736,61.11],[-4.45,2.589,71.55],48],
      east:[[22.73,7.663,59.48],[7.117,2.413,72.489],44],
      rear:[[-4.13,7.379,94.195],[1,2.131,73.486],48],
      roof:[[-4.41,25.41,58.61],[1.0,1.68,70.43],47],
      porch:[[-5.77,1.76,62.385],[-5.77,2.085,68.557],61],
      door:[[-5.77,1.76,67.463],[-5.77,1.895,71.128],77],
      eastgate:[[7.77,1.76,61.52],[7.77,2.194,68.54],56],
      westhall:[[-4.79,1.76,69.137],[-7.49,1.625,72.702],81],
      easthall:[[7.045,1.76,69.401],[9.081,1.795,72.612],82],
      structure:[[-5.72,1.76,69.493],[-5.723,3.231,71.486],88],
      window:[[7.77,1.76,71.068],[7.842,1.83,74.171],79],
      exit:[[-5.77,1.76,71.366],[-5.77,1.976,67.381],79],
      garden:[[7.128,1.76,72.959],[9.593,1.666,74.66],78]
    };
  }
  if(!cams)throw Error('Unknown comparison '+mode);
  const model=batchMeshes(list);
  if(owner){
    const plates=[];addWaymarks(plates,owner,'near');
    for(const m of plates)model.add(m);
  }
  model.traverse(m=>{
    if(!m.isMesh)return;
    if(m.userData.active||m.userData.architecture==='light')m.visible=false;
    if(m.userData.streetSign)m.layers.set(1);
  });
  decorate?.(model);
  model.updateMatrixWorld(true);
  const record={id:mode,site,origin,modelUnits:'metre',cameras:cams,guideInWorld:route,fixtures:equipment,duty,...options};
  return {model,cams,record};
}
export async function shoot(mode){
  const {model,cams,record}=await parts(mode);
  const scene=new T.Scene();
  scene.background=new T.Color(0xd4e8e7);
  const carpet=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshBasicMaterial({color:0xeed9b8}));
  carpet.rotation.x=-Math.PI*.5;carpet.position.y=-.017;
  scene.add(carpet,model,new T.HemisphereLight(0xfff8de,0xecd7ae,2.11));
  const key=new T.DirectionalLight(0xfff6e5,1.76);
  key.position.set(-8,18,-10);scene.add(key);
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(1120,720);
  const camera=new T.PerspectiveCamera(40,1120/720,.031,450);
  window.drawFrame=name=>{
    const [eye,look,fov,inside]=cams[name];
    camera.fov=fov;camera.position.set(...eye);camera.lookAt(...look);
    if(inside===true||(![false].includes(inside)&&!['front','west','east','rear','roof','porch','door'].includes(name)))camera.layers.disable(1);
    else camera.layers.enable(1);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  return record;
}
