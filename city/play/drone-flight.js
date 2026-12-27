// Distances in island metres. +X is screen right, -Z is forward, even
// when switching between the chase camera and the downward lens.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const closeHeight=3,wideHeight=6;
export function survey({site,coastline,seaLevel}){
  // North of the river fan and dive trail, clear of the existing tide pools.
  const z=site.z-9,x=coastline(z)+10;
  return {x,z,water:seaLevel,plane:seaLevel+.41,
    home:{x:-3.1,z:6},subject:{x:0,z:0},other:{x:2.24,z:0},
    xmin:-4.5,xmax:4,zmin:-3.5,zmax:7.3};
}

// A square cut from a rectilinear projection. A 1:1 width/height
// ratio at the target plane means tan(half the field angle) = 1/2.
// Window size can change the size of the preview but never the coverage.
export function lens(w,h){
  const edge=Math.floor(Math.min(.83*w, Math.max(112,h-(h<370?176:h<502?196:224)),488));
  return {edge,fov:360/Math.PI*Math.atan(.5*h/edge)};
}
export function pilot(area,shutter,finish,reduced=false){
  const s={};
  const active=()=>s.phase==='close'||s.phase==='wide'||s.phase==='home';
  const target=()=>s.phase==='home'||s.phase==='land'?area.home:area.subject;
  const distance=()=>Math.hypot(s.x-target().x,s.z-target().z);
  const needed=()=>s.phase==='wide'?wideHeight:closeHeight;
  function park(){
    Object.assign(s,{...area.home,vx:0,vz:0,h:0,alt:closeHeight,locked:false,phase:'ready',
      down:false,angle:0,time:0,waypoint:null,photos:0,roll:0,pitch:0,border:false});
  }
  park();
  function point(x,z){
    if(!active()||!Number.isFinite(x)||!Number.isFinite(z))return;
    s.waypoint={x:clamp(x,area.xmin,area.xmax),z:clamp(z,area.zmin,area.zmax)};
  }
  function look(down){
    if(!active())return;
    s.down=down;
    if(reduced)s.angle=down?1:0;
  }
  function rise(up){
    if(active())s.alt=up?wideHeight:closeHeight;
  }
  function phase(name){
    s.phase=name;s.time=0;s.waypoint=null;
  }
  function action(){
    if(s.phase==='ready'||s.phase==='done'){
      park();phase('takeoff');return 'lift';
    }
    if(s.phase==='pair'){
      phase('home');s.locked=false;look(false);
      return 'return';
    }
    if(!active())return '';
    if(!s.locked)return distance()<.85?'hold':'away';
    if(s.alt!==needed())return 'height';
    if(s.h!==s.alt||s.angle!==Number(s.down))return 'hold';
    if(s.phase==='home'){
      phase('land');s.down=false;return 'land';
    }
    if(!s.down){look(true);return 'look';}
    // Capture the live lens before advancing. A failed read must not
    // change height, consume a shot or earn a seal.
    if(!shutter(s.photos))return 'retry';
    s.photos++;
    if(s.photos===1){phase('wide');return 'first';}
    phase('pair');return 'second';
  }
  function step(dt,ax,az){
    s.time+=dt;
    if(s.phase==='takeoff'){
      s.h=closeHeight*ease((s.time-.25)/1.42);
      if(s.time>=1.69)phase('close');
      return;
    }
    if(s.phase==='land'){
      s.angle=Math.max(0,s.angle-dt*1.9);
      s.h=closeHeight*(1-ease((s.time-.39)/1.64));
      if(s.time>=2.3){phase('done');finish();}
      return;
    }
    if(!active())return;
    s.h+=clamp(s.alt-s.h,-dt*2.1,dt*2.1);
    s.angle+=clamp(Number(s.down)-s.angle,-dt*1.25,dt*1.25);
    // A waypoint and a held stick both steer the same velocity controller.
    // Brake on release. Centre gently over the mark only within arm's reach.
    const input=Math.hypot(ax,az);
    if(input>0)s.waypoint=null;
    let x=ax,z=az;
    if(s.waypoint){
      x=s.waypoint.x-s.x;z=s.waypoint.z-s.z;
      if(Math.hypot(x,z)<.105)s.waypoint=null;
      x*=1.14;z*=1.14;
    }
    let center=false;
    if(!input&&!s.waypoint&&distance()<.89){
      center=true;
      x=(target().x-s.x)*1.32;z=(target().z-s.z)*1.32;
    }
    const scale=3.15/Math.max(1,Math.hypot(x,z)),blend=1-Math.exp(-9*dt);
    s.vx+=(x*scale-s.vx)*blend;s.vz+=(z*scale-s.vz)*blend;
    const nextX=s.x+s.vx*dt,nextZ=s.z+s.vz*dt;
    s.x=clamp(nextX,area.xmin,area.xmax);s.z=clamp(nextZ,area.zmin,area.zmax);
    s.border=nextX!==s.x||nextZ!==s.z;
    if(nextX!==s.x)s.vx=0;
    if(nextZ!==s.z)s.vz=0;
    s.roll+=(-s.vx*.085-s.roll)*blend;s.pitch+=(s.vz*.084-s.pitch)*blend;
    if(center&&distance()<.018&&Math.hypot(s.vx,s.vz)<.14){
      if(!s.locked&&s.phase!=='home')look(true);
      s.x=target().x;s.z=target().z;s.vx=s.vz=0;s.locked=true;
    }else s.locked=false;
  }
  function advance(dt,ax=0,az=0){
    for(let left=Math.min(dt,.1);left>1e-9;left-=1/90)step(Math.min(left,1/90),ax,az);
  }
  return {s,active,action,point,look,rise,distance,target,needed,advance};
}
