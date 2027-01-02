// CSS targets for an unmodified public visit and projected bounds through
// the swing. The ray picker is never called or imported by this check.
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../../vendor/three.module.js';
import {detector,panelMatrix,slitView} from '../../city/slit-apparatus.js';

function landmarks(width,height,t){
  const a=width/height;
  const {eye,at,fov}=slitView('apparatus',a,null,height,t);
  const lens=new PerspectiveCamera(fov,a,.01,100),turn=panelMatrix(t);
  lens.position.set(...eye);lens.lookAt(...at);lens.updateMatrixWorld();
  const screen=(x,y,z,panel=false)=>{
    const p=new Vector3(x,y,z);
    if(panel)p.applyMatrix4(turn);
    p.project(lens);
    assert.ok(Math.abs(p.z)<1);
    return [width*(1+p.x)/2,height*(1-p.y)/2].map(n=>Math.round(n*10)/10);
  };
  const face=[],names=[];
  for(const dy of [-.58,.58])for(const dz of [-.74,.74])
    face.push(screen(detector.x,detector.y+dy,detector.z+dz,true));
  for(const dx of [-1.25,0,1.3])for(const x of [-.446,.446])for(const y of [.595,.813])
    names.push(screen(-8+dx+x,y,-4.235));
  return {face,names,fire:screen(-9.306,1.159,-4.95),plate:screen(-8,1.433,-5.2),
    screen:screen(detector.x,detector.y,detector.z,true)};
}
const args=process.argv.slice(2).map(Number);
if(args.length===2){
  console.log(JSON.stringify([landmarks(...args,0),landmarks(...args,1)]));
}else{
  for(const [w,h] of [[1188,549],[362,261],[292,235],[390,599],[278,314],[458,354],[1214,398]]){
    for(const t of [0,.5,1]){
      const {names,face}=landmarks(w,h,t);
      for(const [x,y] of names.concat(face)){
        assert.ok(x>0&&x<w&&y>0&&y<h&&
          (y>56||x>100&&x<w-100),JSON.stringify({w,h,x,y,t}));
      }
      const [left,right]=[face[0],face[1]];
      assert.ok(left[0]<right[0]&&left[1]>face[2][1]);
    }
  }
  console.log('PASS all three labels, screen corners and row orientation through the turn');
}
