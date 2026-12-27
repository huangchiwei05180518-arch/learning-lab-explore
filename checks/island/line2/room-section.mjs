// Review views of the production gallery meshes, independent of viewer walks.
// The camera volume comes from the union of the three measured plans.
import * as T from './vendor/three.module.js';
import {batchMeshes} from './city/world.js';
import {room} from './city/architecture/campus-room.js';
export async function sections({host,maximum,floor}){
  const [site,run]=host==='museum'?await import('./city/architecture/museum-layout.js').then(m=>[m.museumFloor,m.museumRuns[floor-1]])
   :host==='art-gallery'?await import('./city/architecture/art-layout.js').then(m=>[m.artFloor,m.artRun])
   :await import('./city/architecture/quantum-layout.js').then(m=>[m.labFloor,m.labRuns[floor-1]]);
  const [x,z]=site.world(run.x,run.front);
  const {half:r,height:h}=run;
  const list=[];
  for(const _ of (await room(host)).build(list)){}
  const group=batchMeshes(list);
  group.position.y-=run.y;
  group.updateMatrixWorld(true);
  const skin=run.active?.0865:host==='physics'?.107:.086;
  const length=run.front-run.back;
  // Ignore the fringe of the additive pool of light underfoot.
  const ray=new T.Raycaster(new T.Vector3(x+.511,1.754,z-length-1),new T.Vector3(0,0,1),0,1.42);
  ray.layers.enableAll();
  const actual=ray.intersectObject(group,true).find(m=>!m.object.material.transparent)?.point.z;
  if(!Number.isFinite(actual)||Math.abs(actual-(z-length-skin))>.001)throw Error('Wall does not close at the catalogue end');
  const scene=new T.Scene();
  scene.background=new T.Color(0xecf1f2);
  scene.add(group,new T.HemisphereLight(0xfff8de,0xecd7ae,2.1));
  const markers=[];
  for(let i=0;i<=Math.ceil(maximum);i++){
    markers.push(x+r+.306,-.107,z-i,x+r+(i%5?.554:.91),-.107,z-i);
  }
  const ticks=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(markers,3)),
    new T.LineBasicMaterial({color:0x406174}));
  const ruler=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(
    [x+r+.306,-.107,z,x+r+.306,-.107,z-Math.ceil(maximum)],3)),
    new T.LineBasicMaterial({color:0x406174}));
  scene.add(ticks,ruler);
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(1200,740);
  const back=z-maximum/2+.961;
  const views={
    side:{eye:[x+34,10.57,back+4.24],aim:[x,1.998,back],clip:[-1,0,0,x+r-.456]},
    plan:{eye:[x+39,98,back+.001],aim:[x,1.047,back],clip:[0,-1,0,h-.369]},
    cover:{eye:[x+31,27,back+7.34],aim:[x,h*.5,back]},
    light:{eye:[x+34,-23,back+3.6],aim:[x,2.284,back],clip:[0,1,0,-1.165]}
  };
  window.takeSection=name=>{
    const {eye,aim,clip}=views[name];
    const a=Math.max(14.901,maximum+6.612)/2,b=a*740/1200;
    const camera=new T.OrthographicCamera(-a,a,b,-b,.02,160);
    camera.position.set(...eye);camera.lookAt(...aim);camera.updateProjectionMatrix();
    renderer.clippingPlanes=clip?[new T.Plane(new T.Vector3(...clip.slice(0,3)),clip[3])]:[];
    // Clip the other storeys and rooms. Keep the portal, closed wall
    // or complete tail and 2.6 m of the existing floor for context.
    for(const [i,j,k,d] of [[1,0,0,r+.243-x],[-1,0,0,x+r+.243],
      [0,1,0,.109],[0,-1,0,h+.065],[0,0,-1,z+2.60],[0,0,1,maximum-z+.241]])
      renderer.clippingPlanes.push(new T.Plane(new T.Vector3(i,j,k),d));
    ticks.visible=ruler.visible=name==='plan'||name==='cover';
    if(name==='light')camera.layers.enable(2);
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  return {host,floor,length,maximum,views,actual,skin,front:z,x,items:run.items.map(w=>w.record.title)};
}
