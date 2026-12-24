import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {duringBuild,disposeBlock} from '../architecture/resources.js';
import {clamp,smooth} from './journey.js';

// Pilot's eye at the origin. The front, cheek and overhead windows have
// open geometry: they show the same island, cloud layers and rendezvous
// as the exterior camera. No second sky, video or street framebuffer.
const ink=0x091728,night=0x172b40,steel=0x43586c,edge=0x8499aa,
  pearl=0xe0e2da,mint=0x6fffea,amber=0xffa643,ice=0xd4faff;
const rake=-.36;
function hull({box,soft,tube,face,group}){
  // Laminated pressure bow, blackout seals and an inset instrument hood.
  function spar(x,y,u,v,z,width,colour){
    box(colour,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+width*.34,width,.052,0,0,Math.atan2(v-y,u-x));
  }
  for(const s of [-1,1]){
    for(const [z,w,c] of [[-1.54,.176,edge],[-1.49,.132,night],[-1.44,.09,steel],[-1.40,.026,ink]]){
      spar(0,.983,.488*s,.983,z,w,c);
      spar(.488*s,.983,.729*s,.703,z,w,c);
      spar(.729*s,.703,.792*s,-.386,z,w,c);
      spar(.792*s,-.386,0,-.386,z,w,c);
    }
    for(let i=0;i<7;i++){
      const y=.659-i*.145,x=s*(.73+i*.0084);
      tube(edge,[x,y,-1.37],[x,y,-1.403],.019,.017,6);
      box(i<3?mint:steel,x-s*.036,y,-1.41,.014,.076,.02);
    }
    // Chamfered side windows and thermal lining.
    const A=[s*.487,.963,-1.513],B=[s*.71,.702,-1.519],C=[s*1.28,.578,-.496];
    const D=[s*1.32,1.09,-.438],E=[s*.49,1.09,-1.537];
    const skin=(colour,a,b,c,d)=>s>0?face(colour,a,b,c,d):face(colour,d,c,b,a);
    skin(pearl,A,B,C,D);skin(steel,A,D,E,E);
    skin(steel,B,[s*1.42,.739,-1.543],[s*1.45,1.077,-.468],C);
    tube(night,B,C,.079,.093,8);
    tube(edge,[s*.698,.708,-1.427],[s*1.227,.588,-.469],.043,.04,9);
    tube(ice,[s*.789,.665,-1.236],[s*1.115,.592,-.631],.016);
    box(night,s*.365,1,-1.493,.775,.25,.167);
    box(steel,s*.256,.946,-1.384,.556,.087,.03);
    for(let j=0;j<6;j++)box(j===1?mint:ink,s*(.062+.074*j),.945,-1.362,.044,.04,.011);
    tube(steel,[s*.752,-.342,-1.54],[s*1.27,-.306,-.51],.068,.083,8);
    tube(amber,[s*.798,-.288,-1.41],[s*1.176,-.254,-.619],.022);
    box(steel,s*1.212,.753,.015,.412,.671,1.13);
    for(const y of [-.12,.412]){
      tube(edge,[s*1.21,y,-.472],[s*1.122,y,-.606],.036);
      tube(steel,[s*1.176,y,-.545],[s*1.119,y,-.609],.049);
    }
    tube(amber,[s*1.119,-.12,-.606],[s*1.119,.412,-.606],.031);
    box(night,s*1.274,.057,-.492,.166,1.67,.14,0,-s*.46);
    box(steel,s*1.208,.051,-.432,.134,1.688,.09,0,-s*.46);
    box(steel,s*1.381,.081,.194,.307,2.194,1.35);
    for(let i=0;i<4;i++)box(i%2?edge:pearl,s*1.205,.665-i*.349,.022,.107,.327,.88);
    box(ink,s*1.065,-.76,-.943,.645,.83,1.58,0,-s*.452);
    box(night,s*.949,-.731,-.798,.413,.53,1.71,0,-s*.452);
    box(steel,s*.991,-.313,-.94,.321,.1,1.134,0,-s*.452);
    box(edge,s*.972,-.248,-.929,.034,.035,.994,0,-s*.452);
    // Canted switch banks, guarded levers and seat bolsters.
    group(s*.706,-.426,-.918,-s*.46,()=>{
      soft(steel,0,0,0,.37,.453,.096,.042,rake);
      soft(ink,0,0,.052,.329,.399,.087,.032,rake);
      for(let i=-2;i<=2;i++){
        const x=i*.052;
        box(i===s?amber:mint,x,.117,.066,.031,.026,.035,rake);
        box(edge,x,.022,.098,.029,.06,.027,rake);
        box(steel,x,-.057,.125,.044,.019,.025,rake);
      }
      for(const x of [-.081,.081]){
        tube(edge,[x,-.115,.134],[x,-.116,.214],.047,.043,12);
        tube(night,[x,-.116,.216],[x,-.117,.237],.039,.039,10);
        box(ice,x,-.097,.24,.007,.026,.01);
      }
    });
    box(night,.64*s,-.876,-.848,.72,.561,.919);
    soft(ink,.502*s,-.62,-.408,.31,.247,.676,.093);
    soft(steel,.502*s,-.52,-.39,.272,.124,.586,.058);
    tube(ink,[.495*s,-.501,-.506],[.543*s,-.31,-.555],.049,.043);
    soft(steel,.546*s,-.298,-.556,.114,.131,.113,.031,.23);
    soft(ink,.546*s,-.304,-.514,.109,.116,.043,.021,.23);
    box(amber,.546*s,-.232,-.534,.052,.014,.038);
    tube(edge,[.571*s,-.279,-.469],[.571*s,-.279,-.501],.018);
    soft(night,s*.399,-.745,-.706,.293,.37,.061,.044,-.45);
    for(let j=0;j<6;j++)box(j<2?edge:steel,s*.399,-.645-.031*j,-.714+j*.016,.187,.013,.018,-.45);
    for(const x of [.136,.295]){
      tube(steel,[s*x,-.934,-.37],[s*x,-.85,-.752],.052,.039,8);
      tube(amber,[s*x,-.912,-.456],[s*x,-.898,-.516],.06,.06,8);
    }
  }
  box(ink,0,-1.034,-.696,3,.31,2.46);
  box(steel,0,1.11,-.477,2.8,.184,2.33);
  box(ink,0,.957,-.817,1.38,.157,.567);
  for(let i=-4;i<=4;i++)box(i%3?edge:ice,.125*i,.873,-.868,.094,.02,.117);
  box(night,0,-.705,-1.31,1.917,.698,.489,rake);
  soft(steel,0,-.435,-1.21,1.254,.462,.235,.062,rake);
  soft(ink,0,-.432,-1.134,1.19,.396,.124,.039,rake);
  box(edge,0,-.211,-1.233,1.256,.023,.17);
  soft(steel,0,-.736,-.85,.789,.224,.141,.037,rake);
  soft(ink,0,-.698,-.801,.739,.207,.093,.027,rake);
  for(let i=-3;i<=3;i++){
    const x=i*.098;
    box(i===0?amber:edge,x,-.684,-.737,.072,.043,.058,rake);
    box(i===0?amber:i%2?mint:steel,x,-.633,-.783,.048,.014,.043,rake);
    box(night,x,-.715,-.726,.071,.016,.048,rake);
  }
}

function paint(c,v){
  const label=(text,x,y,size,color='#eafaff')=>{
    c.fillStyle=color;c.font='bold '+size+'px system-ui,sans-serif';c.fillText(text,x,y);
  };
  c.fillStyle='#061828';c.fillRect(0,0,640,192);
  c.fillStyle='#17364b';c.fillRect(0,0,640,58);
  const active='#76ffe3',hot='#ffc475';
  label(v.label,21,42,36,hot);
  label('T'+(v.t<0?'−':'+')+Math.abs(v.t).toFixed(1)+' s',435,42,32);
  label('高度 km',22,99,29,active);
  label('爬升速度 km/s',338,99,29,active);
  label(v.altitude,20,159,54);
  label(v.climb.toFixed(3),336,159,54);
  for(const [x,f] of [[22,v.h/400],[338,clamp(v.climb/20)]]){
    c.fillStyle='#214154';c.fillRect(x,172,279,7);
    c.fillStyle=active;c.fillRect(x,172,279*f,7);
  }
}

export function pilotSeat(){
  const meter={bytes:0,peak:0};
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(75,1,.03,6);
  const metal=duringBuild(meter,()=>{
    const meshes=[],s=studio(meshes);
    hull(s);s.finish();
    return meshes[0];
  });
  // Never change the material shared with the launching pad.
  metal.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true});
  const canvas=document.createElement('canvas');
  canvas.width=640;canvas.height=192;
  const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const display=new T.Mesh(new T.PlaneGeometry(1.074,.3222),new T.MeshBasicMaterial({map,transparent:true}));
  display.rotation.x=rake;display.position.set(0,-.422,-1.047);
  display.renderOrder=1;
  scene.add(metal,display);
  let previous='';
  function draw(renderer,v,fade,aspect,yaw,pitch,zoom){
    const changed=[v.label,v.altitude,v.climb.toFixed(3),v.t.toFixed(1)].join();
    if(previous!==changed){
      paint(c,v);map.needsUpdate=true;previous=changed;
    }
    camera.aspect=aspect;
    const span=Math.max(.757,.611/aspect);
    camera.fov=2*Math.atan(span-zoom*(span-Math.max(.389,.548/aspect)))*180/Math.PI;
    camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.updateProjectionMatrix();
    metal.material.opacity=display.material.opacity=smooth(.09,.97,fade);
    renderer.clearDepth();
    renderer.render(scene,camera);
  }
  return {scene,draw,peak:meter.peak,dispose(){disposeBlock(scene);}};
}
