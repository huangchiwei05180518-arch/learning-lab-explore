import {light} from '../display.js';
import {gym} from '../architecture/sites.js';
import {sportsPlan} from '../architecture/arena-zones.js';
import {Vector3} from '../../vendor/three.module.js';
import {court,readyZ} from './bounce.js';

// The island draws the real table, net, trusses and people in the room.
// The actors use the very same perspective on a small transparent surface.
// No second GPU context. No per-frame redraw of the surrounding island.
export function tableView(host,overlay,meter){
  const {scene,camera,renderer}=host;
  const {frame}=sportsPlan.mounted.find(b=>b.frame.id==='serve');
  const hidden=[];
  scene.traverse(mesh=>{
    if(mesh.userData.practice===frame.id||mesh.userData.channel===frame.id){
      hidden.push([mesh,mesh.visible]);
      mesh.visible=false;
    }
  });
  const source=camera.clone(),eye=new Vector3(),aim=new Vector3(),pivot=new Vector3();
  const height=frame.mount()[1];
  function world(v,x,y,z){
    const [u,w]=gym.world(...frame.world(z,-x));
    return v.set(u,(height+court.surface+y)*gym.heightScale,w);
  }
  const paint=overlay.getContext('2d',{willReadFrequently:true});
  let w=0,h=0,scale=1,lens=1;
  const distance=2.69,high=1.26,pitch=.509,c=Math.cos(pitch),s=Math.sin(pitch);
  function frameAt(f){
    const W=overlay.clientWidth,H=overlay.clientHeight;
    if(!W||!H)return;
    const aspect=W/H;
    if(W!==w||H!==h){
      w=W;h=H;
      // Limit the writable plane even if a tablet rotates in full screen.
      scale=Math.min(devicePixelRatio||1,light()?1:1.5,Math.sqrt(680000/(w*h)));
      const nx=Math.ceil(w*scale),ny=Math.ceil(h*scale);
      overlay.width=1;overlay.height=1;
      meter(null,true,nx*ny*4,'rally');
      renderer.setSize(w,h,false);
      overlay.width=nx;overlay.height=ny;
      paint.setTransform(nx/w,0,0,ny/h,0,0);
      lens=Math.min(w*.965,h*.96);
    }
    camera.aspect=aspect;
    const k=f*f*(3-2*f),d=1-k;
    // Move around the end line, not through either end of the table.
    world(eye,0,high,distance);
    world(aim,0,high-distance*Math.tan(pitch),0);
    world(pivot,-3,1.48,3.28);
    camera.position.copy(source.position).multiplyScalar(d*d)
      .addScaledVector(pivot,2*k*d).addScaledVector(eye,k*k);
    camera.lookAt(aim);
    camera.quaternion.slerp(source.quaternion,d*d);
    camera.fov=source.fov*d+k*360/Math.PI*Math.atan(.5*h/lens);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  // Perspective coordinates in CSS pixels. +x is to the player's right.
  function point(x,y,z){
    const r=lens/((distance-z)*c+(high-y)*s);
    return [w/2+r*x,h/2+r*((high-y)*c-(distance-z)*s),r];
  }
  function input(clientX){
    const near=point(0,.205,readyZ);
    return (clientX-overlay.getBoundingClientRect().left-w/2)/near[2];
  }
  function restore(){
    for(const [mesh,visible] of hidden)mesh.visible=visible;
    overlay.width=overlay.height=1;
    meter(null,true,0,'rally');
  }
  return {frameAt,restore,point,input,paint};
}
