// Run the real software depth buffer against the same front faces as WebGL.
// Check both types of shared atlas and a sign crossing the near clipping plane.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {softwareRenderer} from '../../city/software.js';
const camera=new T.PerspectiveCamera(65,1,.085,12);
camera.updateMatrixWorld();
const ctx={
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
  putImageData(frame){this.frame=frame.data;}
};
const wall=new T.Mesh(new T.PlaneGeometry(8,8).translate(0,0,-2),new T.MeshBasicMaterial({color:0x234055}));
function draw(...children){
  const renderer=softwareRenderer({getContext(){return ctx;}},{children});
  renderer.setSize(96,96);
  renderer.render(null,camera);
  return ctx.frame;
}
const plain=draw(wall);
let n=0;
for(const source of [new Uint8Array(4).fill(255),new Uint16Array(4).fill(0xffff)]){
  for(const edge of [false,true]){
    const make=reverse=>{
      const g=new T.PlaneGeometry(1,.81);
      if(reverse)g.rotateY(Math.PI);
      g.rotateY(edge?.93:.158).translate(0,0,edge?-.29:-1);
      const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:new T.DataTexture(source,2,2)}));
      mesh.userData.architecture='signs';
      return mesh;
    };
    const label=draw(make(false),wall);
    const white=label.filter((c,i)=>!(i%4)&&c>240).length;
    assert(white>500,'The forward face must be visible');
    assert(draw(make(true),wall).every((c,i)=>c===plain[i]),'A reverse face obscured the wall');
    assert(draw(wall,make(true)).every((c,i)=>c===plain[i]),'A reverse face changed a nearer pixel');
    assert(draw(make(true),make(false),wall).every((c,i)=>c===label[i]),'The readable face must win');
    n++;
  }
}
console.log('PASS',n,'atlas and near-clip cases on both sides');
