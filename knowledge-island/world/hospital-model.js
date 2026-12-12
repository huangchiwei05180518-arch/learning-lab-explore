import * as T from '../../vendor/three.module.js';
import {block,cylinder,blob,roof,colors as c} from './model-kit.js';

export const hospitalRoom=(x,z)=>z>5||z< -6||Math.abs(x)>7?'':z>=.5?'lobby':x< -2?'clinic':x>2?'heart':'hall';
export function makeHospital(center){
  const object=new T.Group();object.name='taipei-hospital';const rocks=[];
  const b=(...args)=>block(object,...args);
  function solid(x,z,w,d,h=2.9,color=0xe1d6c0){
    b(x,h/2+.08,z,w,h,d,color);
    rocks.push({minX:center.x+x-w/2-.18,maxX:center.x+x+w/2+.18,minZ:center.z+z-d/2-.18,maxZ:center.z+z+d/2+.18});
  }
  function wall(x,z,w,d,color){solid(x,z,w,d,3.15,color);}
  b(0,.07,-.5,14.2,.14,11.1,0x9ca8a4);
  b(0,.098,4.65,13.65,.04,.4,0xc3b89d);
  b(0,.105,-.2,2.4,.044,10.25,0x729c8e);
  for(let z=4;z>-5.2;z-=1)b(0,.14,z,.1,.016,.46,0xe8e1b8);
  for(const x of [-7,7])wall(x,-.5,.3,11.25,c.brick);
  wall(0,-6,14.2,.3,c.brick);
  for(const x of [-4.23,4.23])wall(x,5,5.55,.29,c.brick);
  for(const x of [-7,-1.46,1.46,7]){
    b(x,1.52,5.21,.3,3.02,.34,c.plaster);
    b(x,2.92,5.24,.48,.19,.44,c.plaster);
  }
  b(0,2.86,5.02,3.05,.40,.55,c.plaster);
  b(0,3.27,5.8,4.1,.20,2.05,c.redRoof);
  b(0,3.49,-.55,14.5,.21,11.7,c.plaster);
  roof(object,0,3.52,-.55,14.5,11.3,1.70,c.redRoof,'gable');
  for(const x of [-5.9,-4.05,-2.42,2.42,4.05,5.9]){
    b(x,1.75,5.16,1.04,1.6,.09,c.plaster);
    b(x,1.75,5.23,.81,1.36,.07,0x31565e);
    b(x,1.75,5.28,.055,1.34,.045,c.plaster);
    b(x,1.75,5.28,.81,.055,.045,c.plaster);
    b(x,.82,5.24,1.18,.12,.22,c.lightStone);
  }
  for(const y of [.42,2.63,3.05])b(0,y,5.18,14.25,.094,.09,c.plaster);
  for(const x of [-2.02,2.02]){
    wall(x,-5.05,.22,1.65);
    wall(x,-.32,.22,1.4);
    b(x,2.71,-2.75,.24,.37,3.5,0x51776d);
  }
  for(const x of [-4.55,4.55])wall(x,.5,5.02,.24);
  // Furniture and barriers share the same footprint.
  solid(-4.8,2.8,2.6,.76,1.05,0x785849);
  b(-4.8,1.16,2.8,2.77,.14,.88,0xcba77f);
  for(const x of [3.4,4.25,5.1,5.95]){
    solid(x,3.55,.7,.69,.59,0x517971);
    b(x,1.02,3.79,.69,.58,.11,0x517971);
  }
  solid(-5.02,-3.15,2.33,1.08,.64,0x526a64);
  b(-5.02,.76,-3.15,2.37,.18,1.08,0xf2edda);
  b(-5.87,.91,-3.15,.53,.11,.90,0xb8d6d1);
  solid(-5.97,-4.78,1.05,.68,.98,0x846d53);
  b(-5.97,1.11,-4.78,.27,.22,.22,0x2c4548);
  solid(5.10,-4.54,1.55,.94,.87,0x5b756f);
  b(5.10,.99,-4.54,1.66,.16,1.04,0x97b4b0);
  blob(object,5.11,1.53,-4.54,.42,.57,.36,0xb05454);
  for(const x of [4.75,5.47])blob(object,x,1.66,-4.68,.34,.64,.28,0xb48083);
  b(5.05,1.9,-5.73,2.62,1.12,.10,0x304d54);
  for(const x of [-4.8,0,4.8])for(const z of [2.5,-3.3]){
    b(x,3.09,z,1.53,.075,.24,0xfcf3d3);
    const light=new T.PointLight(0xffe9c1,12,8,2);
    light.position.set(x,2.91,z);object.add(light);
  }
  for(const x of [-2.06,2.06])b(x,.12,-2.7,.35,.045,2.95,0xc7aa72);
  return {object,rocks,halfWidth:7.25,halfDepth:6,height:5.23};
}
