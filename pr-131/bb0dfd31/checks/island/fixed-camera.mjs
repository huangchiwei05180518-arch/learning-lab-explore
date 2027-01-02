import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {softwareRenderer} from '../../city/software.js';

// Two static occluders, one in front of and the other behind the moving
// green mesh. Reusing only colours would incorrectly erase the near red one.
const ctx={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData(image){this.current=image.data.slice();}
};
const canvas={getContext:()=>ctx};
const street=new T.Group(),scene=new T.Scene();
function plane(color,x,z,w,h){
  const piece=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color}));
  piece.userData.localGeometry=true;
  piece.position.set(x,0,z);
  return piece;
}
street.add(plane(0xff3333,-.24,-1,.39,.79),plane(0x1a2367,0,-4,9,8));
const player=plane(0x45fe3e,0,-2,1.78,.87);
const camera=new T.PerspectiveCamera(60,1.5,.1,20);
scene.add(player,street);
const painter=softwareRenderer(canvas,street);
painter.setDynamic([player]);
function draw(snapshot){painter.render(scene,camera,null,snapshot);return ctx.current;}
function empty(){player.visible=false;draw();player.visible=true;return painter.background();}
painter.setSize(180,120);
const bg=empty();
const first=draw();
assert.notDeepEqual(first,new Uint8ClampedArray(bg.pixels.buffer));
assert.deepEqual(draw(bg),first);
player.position.x=.615;
assert.deepEqual(draw(bg),draw());
assert.notDeepEqual(draw(bg),first);
painter.setSize(90,60);
assert.deepEqual(draw(bg),draw(),'invalid dimensions fall back to a full frame');
assert.deepEqual(draw(empty()),draw());
// Gallery door pass. The same screen-space transform is used on both
// sides of the opening. The back layer must not cover a solid interior.
player.position.x=0;
const combined=draw();
player.visible=false;
draw();
street.visible=false;
player.visible=true;
painter.render(scene,camera,[],null,true);
assert.deepEqual(ctx.current,combined,'inside and outside share the depth buffer');
painter.render(scene,camera,[]);
assert.notDeepEqual(ctx.current,combined,'other doors still reset depth');
street.visible=true;
assert.deepEqual(draw(),combined,'return to the street resets both buffers');
console.log('PASS fixed court, occlusion, movement, resize, gallery compositing and exit');
