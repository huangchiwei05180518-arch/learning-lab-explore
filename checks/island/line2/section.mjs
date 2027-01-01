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
  if(mode==='grid'||mode==='wafer'){
    const grid=mode==='grid',dir=grid?1:-1;
    const cx=grid?14.29:-14.45;
    const overall=[...top(grid?8.96:-10.54,55.94),grid?18.66:17.25,29.81];
    plans.floor=[...overall,[0,-1,0,2.065]];
    plans.roof=overall;
    plans.gallery=[ [cx-dir*29,2.125,61.355],[cx,2.125,61.355],[0,1,0],18.086,5.237,[dir,0,0,-dir*cx] ];
    plans.close=[ ...top(cx,61.458),7.557,17.614,[0,-1,0,2.27] ];
  }
  if(mode==='fire'){
    const plan=[...top(-31.173,26.403),17.088,24.721];
    plans.floor=[...plan,[0,-1,0,5.744]];
    plans.roof=plan;
    plans.gallery=[[1.39,5.642,22.618],[-33.508,5.642,22.618],[0,1,0],15.784,5.491,[-1,0,0,-33.508]];
    plans.close=[...top(-33.509,22.627),7.621,15.881,[0,-1,0,5.947]];
  }
  if(mode==='clinic'){
    const overall=[...top(-4.62,-12.383),22.68,35.12];
    plans.floor=[...overall,[0,-1,0,2.041]];
    plans.roof=overall;
    plans.gallery=[ [3.972,2.119,-10.395],[0,2.119,-10.395],[0,1,0],10.2,5.153,[-1,0,0,3.994] ];
    plans.close=[ ...top(0,-10.395),10.262,9.382,[0,-1,0,2.193] ];
  }
  if(mode==='air'){
    const x=-39.602;
    const overall=[...top(-37.614,77.226),13.74,23.563];
    plans.floor=[...overall,[0,-1,0,1.793]];
    plans.roof=overall;
    plans.gallery=[[-68,2.111,81.437],[x,2.111,81.437],[0,1,0],14.711,5.55,[1,0,0,-x]];
    plans.close=[...top(x,81.228),7.872,14.685,[0,-1,0,2.473]];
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
