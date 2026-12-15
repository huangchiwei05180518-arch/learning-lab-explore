import * as T from '../../vendor/three.module.js';
import {block} from './model-kit.js';

export function daylight(background){
  const scene=new T.Scene();
  scene.background=new T.Color(background);
  scene.add(new T.HemisphereLight(0xfff4df,0xc7d4c3,2.05));
  const sun=new T.DirectionalLight(0xffebd0,2.65);
  sun.position.set(-14,24,15);scene.add(sun);
  return scene;
}

export function ribbon(scene,points,y,width,color,height){
  for(let index=1;index<points.length;index+=1){
    const [x,z]=points[index-1],[b,d]=points[index];
    const dx=b-x,dz=d-z,length=Math.hypot(dx,dz);
    if(length>0)block(scene,(x+b)/2,y,(z+d)/2,width,height,length+width*.4,color,Math.atan2(dx,dz));
  }
}
