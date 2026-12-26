// Orthographic render of the built scene in metres. Each camera and plane
// stays fixed for the installation and the withdrawal.
import * as T from './vendor/three.module.js';
import {parts} from './structures.mjs';

export async function section(mode){
  const {model}=await parts(mode),scene=new T.Scene(),plans={};
  scene.add(model,new T.HemisphereLight(0xfffaed,0xecd7ae,2.13));
  scene.background=new T.Color(0xdcebe7);
  const sun=new T.DirectionalLight(0xfff6e5,1.81);
  sun.position.set(-10,18,-7);scene.add(sun);
  const top=(x,z,y=45)=>[[x,y,z],[x,0,z],[0,0,-1]];
  if(mode==='camp'){
    const above=[...top(1,70.82),28,26];
    plans.floor=[...above,[0,-1,0,1.98]];
    plans.roof=above;
    plans.west=[ [39,2.3,74.11],[-5.77,2.3,74.11],[0,1,0],19,6,[-1,0,0,-5.77] ];
    plans.east=[ [-39,2.3,74.11],[7.77,2.3,74.11],[0,1,0],19,6,[1,0,0,-7.77] ];
  }
  if(!plans.floor)throw Error('No section for '+mode);
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  window.drawSection=key=>{
    const [eye,look,up,w,h,clip]=plans[key],scale=Math.min(72,1484/w);
    r.setSize(Math.round(w*scale),Math.round(h*scale));
    r.clippingPlanes=clip?[new T.Plane(new T.Vector3(...clip.slice(0,3)),clip[3])]:[];
    const c=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.05,160);
    c.position.set(...eye);c.up.set(...up);c.lookAt(...look);
    c.updateProjectionMatrix();
    r.render(scene,c);
    return r.domElement.toDataURL('image/png').split(',')[1];
  };
  return plans;
}
