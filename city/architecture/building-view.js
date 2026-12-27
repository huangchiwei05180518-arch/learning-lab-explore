import {Box3,Ray,Vector3} from '../../vendor/three.module.js';

// Keep the street in view, but a camera looking back from a neighbouring
// building must not be trapped inside it. Check finite sightlines in world
// space, only against already resident, static distant facades.
export function sightlines(site,x,z){
  const [w,e,n,s]=site.footprint;
  const targets=[[x,z],[w,n],[w,s],[e,n],[e,s]].map(([u,v])=>{
    const [a,b]=site.world(u,v);
    return new Vector3(a,.84,b);
  });
  const volumes=new WeakMap(),ray=new Ray(),hit=new Vector3();
  return (model,eye)=>{
    let bounds=volumes.get(model);
    if(!bounds){
      const box=new Box3().setFromObject(model);
      bounds=model.userData.sightZones?.map(([l,r,n,f])=>
        new Box3(new Vector3(l,box.min.y,n),new Vector3(r,box.max.y,f)).expandByScalar(.19)
      )??[box.expandByScalar(.19)];
      volumes.set(model,bounds);
    }
    if(bounds.some(b=>b.containsPoint(eye)))return true;
    ray.origin.copy(eye);
    return targets.some(target=>{
      ray.direction.subVectors(target,eye).normalize();
      return bounds.some(b=>ray.intersectBox(b,hit)&&eye.distanceToSquared(hit)<eye.distanceToSquared(target));
    });
  };
}

// Read the existing near model from another angle. The visitor, collision
// frame, entrance, tour index and equipment remain entirely untouched.
export function overviewOf(site,{side=-1,azimuth,tilt,focus,range,span,whole,cut,plan=false,minHalfHeight=0}){
  return (canvas,update,returnToWalk)=>{
    const viewer=canvas.parentElement;
    const buttons=document.createElement('div');
    buttons.id='building-camera';
    buttons.setAttribute('role','group');
    buttons.setAttribute('aria-label','建築觀察 · 拖曳或用方向鍵轉動');
    let angle=azimuth,open=false,slope=tilt;
    const [cx,cy,cz]=focus;
    const vertical=site.heightScale||1;
    const [tx,tz]=site.world(cx,cz);
    function button(id,text,action,label=text){
      const b=document.createElement('button');
      b.id='building-'+id;b.type='button';b.textContent=text;
      b.setAttribute('aria-label',label);
      b.onclick=action;buttons.append(b);
      return b;
    }
    function move(x,y){
      angle+=x;
      slope=Math.min(1.444,Math.max(.211,slope+y));
    }
    function turn(sign){move(sign*Math.PI/9,0);update();}
    button('orbit-left','↶',()=>turn(-1),'向左轉動建築視角');
    const first=plan?'俯看子午線':'揭開屋頂';
    const roof=button('roof',first,()=>{
      open=!open;
      if(plan)angle=open?Math.PI-site.heading:azimuth;
      slope=open?(plan?1.473:1.105):tilt;
      roof.textContent=open?(plan?'回側面':'蓋回屋頂'):first;
      roof.setAttribute('aria-label',roof.textContent);
      update();
    });
    button('orbit-right','↷',()=>turn(1),'向右轉動建築視角');
    button('resume','回原處',returnToWalk);
    viewer.classList.add('observing-building');
    viewer.append(buttons);
    buttons.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();returnToWalk();}
    };
    canvas.focus({preventScroll:true});
    return {
      obstructed:sightlines(site,cx,cz),
      get cutaway(){return open;},
      get caption(){return open?cut:whole;},
      aim(camera){
        // Conservative fit for a portrait phone. Recompute on resize, using
        // local coordinates so the roof and the eye follow a rotated lot.
        const radial=range*Math.cos(slope);
        const [x,z]=site.world(cx+radial*Math.sin(angle),cz+side*radial*Math.cos(angle));
        const y=(open?cy*.58:cy)*vertical;
        camera.position.set(x,y+range*Math.sin(slope)*site.scale,z);
        camera.fov=2*Math.atan(Math.max(minHalfHeight,span/Math.min(camera.aspect,1.365))/range)*180/Math.PI;
        camera.lookAt(tx,y,tz);
      },
      drag(dx,dy){move(-dx*.0072,-dy*.005);},
      key(e){
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        const a=e.key;
        if(a==='Escape')returnToWalk();
        else if(a==='ArrowLeft'||a==='ArrowRight')turn(a==='ArrowLeft'?-1:1);
        else if(a==='ArrowUp'||a==='ArrowDown'){move(0,a==='ArrowUp'?.113:-.113);update();}
        else if(a.toLowerCase()==='e'&&!e.repeat)roof.click();
        else return;
        e.preventDefault();
      },
      dispose(){
        buttons.remove();viewer.classList.remove('observing-building');
      }
    };
  };
}
