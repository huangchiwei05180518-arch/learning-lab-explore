import {course,smooth} from './lunar-course.js';
import {ephemeris,path} from './lunar-astronomy.js';
import {world} from './lunar-world.js';
import {cockpit} from './lunar-ui.js';
import {diagram} from './lunar-diagram.js';

function sheet(signal){
  if(document.querySelector('link[data-lunar]')?.sheet)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';link.dataset.lunar='';
    link.href=new URL('./lunar.min.css?v=island-luna-2',import.meta.url).href;
    const fail=()=>{link.remove();reject(new Error('Lunar stylesheet unavailable'));};
    link.onload=()=>{signal.removeEventListener('abort',fail);resolve();};
    link.onerror=fail;signal.addEventListener('abort',fail,{once:true});
    document.head.append(link);
  });
}
export async function load(signal,withMap=true){
  const url=new URL('../../assets/space/orbit/moon.webp',import.meta.url);
  const [,blob]=await Promise.all([sheet(signal),withMap&&fetch(url,{signal,cache:'force-cache'})
    .then(r=>r.ok?r.blob():null).catch(()=>null)]);
  const result={image:null,bytes:blob?.size||0};
  if(blob&&!signal.aborted){
    try{result.image=await createImageBitmap(blob,{imageOrientation:'flipY'});}catch{/* marked colour surface */}
  }
  return result;
}

export function begin(context){
  const {ui,view,assets,supplies,entry,options,restart}=context;
  const departure=assets.reference.epoch+Math.round(1000*entry.elapsed);
  const trip=course(departure,entry.speed);
  const at=ephemeris(assets.reference,departure);
  let live,closeup=false,moved=false,meters,frame,ratio;
  const flatten=()=>{
    live?.dispose();live=null;
    supplies.image?.close();supplies.image=null;
    frame=null;closeup=moved=false;
  };
  if(view.lunar)live=world(view,assets,supplies,departure,entry);
  else flatten();
  function reset(){
    moved=closeup=false;live?.reset();
  }
  function primary(){
    const state=trip.read();
    if(state.held)reset();
    trip.primary();
  }
  const actions={
    primary,reset,
    zoom(){closeup=!closeup;moved=false;live?.reset();},
    speed(){trip.faster();},
    jump(target){reset();trip.go(target);},
    back(){reset();if(trip.read().back)trip.hurry();else trip.home();}
  };
  try{meters=cockpit(context,actions);}
  catch(error){flatten();throw error;}
  function pan(dx,dy){
    if(!live||meters.menu||closeup||(!dx&&!dy))return;
    live.pan(dx,dy);moved=true;context.animate();
  }
  function key(e){
    if(e.key==='Escape'){
      e.preventDefault();
      if(!meters.close(true))options.leave();
      return;
    }
    if(meters.menu||e.target.closest('button,a'))return;
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault();
      if(!e.repeat){primary();restart();}
      return;
    }
    else if(e.key==='ArrowLeft')pan(.094,0);
    else if(e.key==='ArrowRight')pan(-.094,0);
    else if(e.key==='ArrowUp')pan(0,.084);
    else if(e.key==='ArrowDown')pan(0,-.084);
    else if(e.key==='Home')reset();
    else return;
    e.preventDefault();context.animate();
  }
  function tick(view,dt){
    const radio=meters.tick();
    if(!meters.menu)trip.advance(dt);
    const state=trip.read();
    const v=path(state,at(state.epoch));
    const aspect=view.lunar?.camera.aspect;
    // The two real-time waits for a radio reply do not require another
    // GPU pass if the camera is stationary. Resizing still redraws it.
    const painted=!live||!radio||!frame||frame.moving||ratio!==aspect;
    if(!live)frame=diagram(view.canvas,v);
    else if(painted){
      frame=live.render(v,{...state,moving:state.moving&&!meters.menu},dt,closeup);
      ratio=aspect;
    }
    ui.glass(live?1-smooth(0,4,v.t):0);
    meters.update(v,state,{closeup,moved,flat:!live,focus:frame.focus});
    const moving=radio||frame.moving||(!meters.menu&&state.moving);
    if(performance.mark){
      performance.clearMarks('island:lunar');
      performance.mark('island:lunar',{detail:{...frame,...state,moving,radio,closeup,moved,
        departure,odometer:v.odometer,distance:v.distance,light:v.light,blackout:v.blackout,height:v.height}});
    }
    return {moving,painted,done:state.done,seconds:state.seconds,speed:state.speed};
  }
  function dispose(){
    meters.dispose();flatten();
    performance.clearMarks('island:lunar');
  }
  return {tick,pan,key,dispose,flatten,dismiss:()=>meters.close(true)};
}
