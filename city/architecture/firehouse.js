import {turnout,reception,radioDesk} from './fixtures.js';
import {fire} from './sites.js';
import {floor} from './finishes.js';
import * as T from '../../vendor/three.module.js';
import {units,turnoutSequence} from './fire-plan.js';
import {tag,mug,clipboard} from './workroom.js';
import {fireWing} from './fire-wing.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {drillGallery} from './drill-gallery.js';
import {fireEngine} from './fire-engine.js';

const scarlet=0xb92c30, brick=0x7e292d, cream=0xfff1dc, steel=0x40505b,
  charcoal=0x263441, gold=0xffca58, timber=0xad6c47, chalk=0xe8e0d2;
const turn=Math.PI/2;

function coatRack(s){
  const {box,tube,oval,soft,group}=s;
  group(...turnout.mount(fire.origin),()=>{
    box(charcoal,0,1.172,0,1.97,2.34,.116);
    for(const y of [.09,1.789,2.262])box(steel,0,y,.3,1.98,.07,.63);
    for(const x of [-.964,0,.964])box(steel,x,1.17,.283,.058,2.16,.578);
    tag(s,'裝備櫃',0,2.262,.626);
    for(const x of [-.482,.482])group(x,0,.256,0,()=>{
      // Helmet shell, visor, neck guard and identification stripe.
      oval(gold,0,1.947,.046,.235,.221,.235);
      oval(0xe9a430,0,1.92,.078,.28,.045,.298);
      soft(0x2b3c48,0,1.933,.29,.337,.121,.045,.032);
      soft(cream,0,2.089,.228,.092,.088,.011,.016);
      tube(alloy,[0,1.755,.039],[0,1.563,.04],.021);
      if(x<0){
        soft(0x2b3540,0,1.107,.023,.456,.855,.165,.083);
        tube(0xc2c4bb,[0,.735,.175],[0,1.47,.175],.141,.141,12);
        oval(0xb7baab,0,1.466,.177,.139,.078,.138);
        for(const y of [.869,1.296])tube(0x202f3f,[0,y,.175],[0,y+.06,.175],.151);
        tube(0xcea049,[0,.628,.174],[0,.747,.174],.063);
        tube(0x253445,[0,.668,.193],[.224,.696,.199],.034);
        tube(0x253445,[.224,.696,.199],[.311,1.159,.188],.032);
        oval(0x2c3641,.262,1.281,.204,.104,.166,.132);
        oval(0x639097,.262,1.301,.306,.071,.098,.058);
        return;
      }
      const coat=0x324454;
      soft(coat,0,1.045,.032,.488,.898,.25,.062);
      tube(coat,[0,1.431,.036],[0,1.562,.03],.15,.128);
      for(const a of [-1,1]){
        tube(coat,[a*.181,1.422,.043],[a*.342,.774,.129],.128,.089);
        tube(gold,[a*.289,1.01,.104],[a*.308,.922,.114],.115,.108);
        tube(cream,[a*.296,.987,.107],[a*.302,.962,.109],.12,.115);
        tube(0x202836,[a*.135,.16,.063],[a*.135,.545,.029],.098,.112);
        tube(gold,[a*.135,.486,.034],[a*.135,.539,.03],.115);
        oval(0x17262e,a*.135,.208,.158,.107,.087,.187);
        soft(0x283942,a*.143,.881,.173,.167,.126,.038,.018);
      }
      for(const h of [.71,1.24]){
        box(gold,0,h,.162,.485,.098,.016);
        box(cream,0,h,.174,.483,.035,.01);
      }
      box(0x142536,0,1.068,.194,.03,.826,.021);
    });
  });
}
const alloy=0xbdc9cf;
function dispatchDesk(s){
  const {box,group,soft,tube}=s;
  group(...reception.mount(fire.origin),()=>{
    soft(0x844838,0,.502,0,1.793,.924,.53,.074);
    box(timber,0,.997,0,1.868,.097,.663);
    for(let i=-6;i<=6;i++)box(0x9f5a41,i*.129,.492,.274,.058,.817,.041);
    tag(s,'值班臺',0,.79,.315);
    mug(s,.79,1.045,.08);clipboard(s,-.14,1.046,.12,.12);
    box(0xf3d27e,-.79,1.049,.1,.1,.008,.1,0,.2);
    for(const x of [-.57,.613]){
      tube(steel,[x,1.036,0],[x,1.32,0],.034);
      soft(charcoal,x,1.322,.018,.478,.339,.059,.029);
      soft(0x2e5564,x,1.322,.051,.43,.274,.016,.014);
      for(let i=0;i<3;i++)box([0x6fddbd,0xfed26d,0x93cce0][i],x-.057+i*.025,1.392-i*.066,.068,.217+.05*i,.026,.014);
    }
    box(0x414850,0,1.079,-.154,.398,.043,.158);
    attendant(s,.276,0,-.55,0,{bun:true,headset:true,hands:[[-.161,1.469,.06],[.12,1.128,.39]]});
    box(steel,0,1.424,-1.905,1.777,1.848,.044);
    tube(0xb83232,[.685,2.044,-1.855],[.685,2.044,-1.703],.141);
    tube(0xffcb6b,[.685,2.043,-1.715],[.685,2.043,-1.672],.043);
    // Who is on which vehicle today, kept by hand with magnets.
    box(0xf5f3ea,-.2,1.63,-1.877,1.22,1.2,.008);
    tag(s,'今日勤務',-.45,2.1,-1.864);
    for(const [i,u] of units.entries()){
      const y=1.83-i*.24;
      tag(s,u.name,-.5,y,-1.864,0,{h:.13});
      for(const k of [0,1,2])tube([0x2f7f90,0xd9a441,0x3f8f68][k],[-.13+k*.12,y,-1.873],[-.13+k*.12,y,-1.855],.036,.036,10);
      box(0xb8c0c0,-.2,y-.12,-1.872,1.1,.008,.004);
    }
    clipboard(s,.26,2.02,-1.85,0,Math.PI/2);
    box(0xf3d27e,-.1,1.16,-1.87,.13,.13,.005,0,0,.1);box(0xbcd9cf,.1,1.14,-1.87,.13,.13,.005,0,0,-.08);
  });
}

// Charge bays sit behind the handover tray, facing the return from the stair.
// Only the loose handset, its indicator and count change when it docks.
function handover(s){
  const {box,soft,sign,group}=s;
  group(...radioDesk.mount(fire.origin),()=>{
    box(charcoal,0,.465,0,2.038,.908,.591);
    for(const x of [-.662,0,.662]){
      box(steel,x,.51,.292,.638,.77,.042);
      box(chalk,x,.801,.318,.202,.026,.021);
    }
    box(timber,0,.955,0,2.16,.083,.68);
    box(steel,0,1.012,-.091,1.724,.036,.306);
    // Numbered slots and a separate return tray.
    box(0x4c3629,.567,1.008,.201,.765,.02,.219);
    box(gold,.567,1.009,.309,.765,.021,.018);
    function handset(x,y,z,ink,yaw=0){
      group(x,y,z,yaw,()=>{
        box(charcoal,0,.151,0,.151,.286,.079);
        box(ink,0,.238,.043,.144,.041,.016);
        box(0x9ad0c1,0,.176,.043,.114,.056,.016);
        for(const v of [.065,.088,.111])box(steel,0,v,.042,.101,.012,.014);
        box(charcoal,-.047,.354,0,.021,.16,.021);
        box(steel,.047,.307,0,.042,.038,.031);
      });
    }
    const green=0x93ffc3;
    for(const [i,x] of [-.601,-.293,.015].entries()){
      box(charcoal,x,1.086,-.091,.246,.104,.19);
      box(0x141e2a,x,1.141,-.091,.165,.006,.091);
      if(i!==2){
        handset(x,1.134,-.091,cream);
        box(green,x,1.094,.007,.097,.031,.012);
      }
    }
    // Wire-bound log, pencil and shift board.
    box(0x80352b,-.391,1.008,.185,.454,.021,.23);
    box(cream,-.391,1.022,.185,.407,.011,.2);
    for(let k=0;k<4;k++)box(steel,-.391,1.029,.126+k*.035,.311,.003,.008);
    box(gold,-.112,1.009,.193,.021,.021,.184,0,.122);
    box(steel,.486,1.303,-.094,.592,.504,.086);
    box(cream,.486,1.493,-.046,.495,.047,.023);
    for(const active of [false,true])s.part({channel:'dockRadio',active},()=>{
      if(active)handset(.015,1.134,-.091,gold);
      else handset(.846,1.013,.201,gold,-.272);
      box(active?green:gold,.015,1.094,.007,.097,.031,.012);
      sign(active?'3 / 3':'2 / 3',.486,1.292,-.044,.531,.208,0,active?'#11574c':'#82352a');
    });
  });
  // Shift notes on a cork board, above the desk's sightline.
  box(timber,1.34,1.66,-2.93,1.16,.74,.03);box(0xc9a271,1.34,1.66,-2.912,1.1,.68,.008);
  for(const [a,b,w,h,c] of [[-.37,.12,.21,.28,chalk],[-.1,.16,.24,.18,0xf3d27e],[.2,.1,.2,.28,chalk],
    [-.3,-.19,.26,.17,0xbcd9cf],[.02,-.14,.2,.26,chalk],[.37,-.17,.19,.2,0xe9b9a4]])
    box(c,1.34+a,1.66+b,-2.906,w,h,.004,0,0,a*.13);
  tag(s,'無線電',1.34,2.14,-2.915);
  // The low seat faces the bay from the back wall.
  soft(0x885b3f,.57,.339,-2.688,1.61,.459,.436,.045);
  soft(0xf2d4a3,.57,.594,-2.688,1.612,.082,.448,.039);
}

function lookout(s){
  const {box,tube,group}=s;
  group(fire.tower.watchX-fire.origin[0],3.71,fire.tower.watchZ-fire.origin[1],0,()=>{
    box(0xb34234,0,1.21,0,1.491,2.42,1.511);
    for(const a of [-1,1]){
      box(brick,a*.744,1.1,0,.056,2.184,1.563);
      for(const x of [-.488,0,.488])box(0x873733,x,1.127,a*.756,.122,1.889,.072);
    }
    box(steel,0,2.459,0,1.947,.17,1.95);
    box(0x335966,0,2.94,0,1.619,.902,1.619);
    for(const a of [-.807,0,.807])for(const b of [-.807,.807]){
      box(cream,a,2.94,b,.055,.888,.06);
      if(!a)box(cream,b,2.94,a,.054,.887,.061);
    }
    box(steel,0,3.469,0,2.066,.181,2.066);
    box(cream,0,3.591,0,1.841,.096,1.841);
    tube(steel,[.731,3.596,.813],[.731,4.421,.813],.036,.021);
    tube(0xff4f40,[.731,4.41,.813],[.731,4.527,.813],.052);
  });
}

function envelope(s){
  const {box,soft,tube,sign,group,oval}=s;
  box(0xb4aca1,0,.048,0,7.4,.111,6.4);
  box(chalk,1.585,1.847,-3.08,4.23,3.69,.24);
  floor(s,'fire-duty',[-.965,3.467,-2.958,2.971],.113,'#d5ccba','#b8ad9b',
    [[1.346,-1.541,1.883,.719],[1.67,1.953,1.133,1.377],[3.221,-.096,.779,1.589]]);
  floor(s,'fire-bay',[-10.147,-.962,-3.042,2.932],.117,'#70777a','#777f83',
    units.map(u=>[u.x+24,u.z-34.5,1.371,2.943]),1.42);
  for(const a of [-1,1]){
    if(a>0){
    // Glazed clerestory on the external wall.
    box(chalk,a*3.58,1.241,0,.24,2.482,6.4);
    box(chalk,a*3.58,3.399,0,.24,.61,6.4);
    for(const z of [-2.907,-1.5,0,1.5,2.907])box(steel,a*3.58,2.785,z,.24,.68,.126);
    for(const y of [2.473,3.097])box(steel,a*3.58,y,0,.291,.07,6.4);
    box(scarlet,a*3.674,.276,0,.094,.343,6.423);
    }
    box(brick,a*3.64,1.542,3.075,.222,3.084,.282);
    for(const X of [.971,3.482])box(scarlet,a*X,1.507,3.092,.163,3.019,.274);
    // Raise the western shutter completely. Keep the desk behind its window.
    for(const h of a>0?[.168,2.625,2.768]:[2.625,2.768])box(scarlet,a*2.221,h,3.089,2.349,.146,.196);
    for(const y of a>0?[.302,2.494]:[2.494])box(steel,a*2.221,y,3.092,2.365,.105,.205);
    if(a>0){
      // Continuous spandrel and projecting sill under the dispatch glazing.
      box(scarlet,2.222,.579,3.089,2.35,.465,.193);
      box(steel,2.222,.829,3.091,2.37,.086,.336);
      for(const x of [1.07,3.374])box(steel,x,1.653,3.091,.055,1.59,.255);
      box(steel,2.224,1.617,3.113,.059,1.706,.096);
      s.pane(2.222,1.653,3.113,2.339,1.605);
      s.pane(3.576,2.784,.003,6.23,.626,turn);
    }
    box(steel,a*.927,1.359,2.933,.069,2.59,.121);
    box(cream,a*.945,1.339,3.263,.033,2.337,.033);
    tube(steel,[a*.864,2.593,3.847],[a*.864,3.283,3.179],.019);
  }
  box(scarlet,0,3.183,3.085,7.424,.784,.307);
  box(0x832327,0,2.707,3.097,1.896,.421,.263);
  box(cream,0,3.621,0,7.708,.226,6.69);
  box(steel,0,3.789,0,7.811,.154,6.768);
  box(0x677277,.461,3.876,-.084,5.531,.033,5.501);
  for(const z of [-1.8,-.94,-.08,.78,1.64]){
    box(0x364d60,-1.738,4.001,z,2.519,.064,.809,.19);
    box(alloy,-1.738,4.088,z-.385,2.53,.037,.039);
  }
  // Entrance and flame crest.
  s.part({streetSign:true},()=>{
    soft(brick,.131,3.205,3.295,2.492,.663,.174,.14);
    sign('消防局 119',.344,3.206,3.393,1.922,.548,0,'#812328');
    oval(gold,-.785,3.219,3.408,.154,.247,.041,0,0,-.371);
    oval(cream,-.733,3.125,3.456,.091,.141,.022,0,0,.189);
  });
  box(steel,0,2.575,3.456,2.367,.096,.908);
  box(gold,0,2.531,3.913,2.355,.043,.035);
  // One lintel, two directions. Keep the lower edge above the visitor.
  box(steel,0,2.346,3.726,1.893,.347,.111);
  s.part({streetSign:true},()=>{
    sign('值勤室',0,2.346,3.793,.84,.21,0,'#283744');
  });
  tag(s,'街道 ↑',0,2.346,3.66,Math.PI,{back:'#1f6a50',ink:'#f6fff4'});
  box(0xd6c6ac,0,.095,3.496,1.773,.033,1.106);
  // Overhead beam only. The truck aisle opens directly onto the duty room.
  box(steel,-.992,2.995,0,.158,1.159,6.054);

  box(0x747876,-2.199,.106,0,2.374,.018,5.95);
  for(const x of [-3.34,-1.105])box(gold,x,.12,0,.051,.012,5.676);
  const tank=units.find(u=>u.id==='water');
  s.part({streetSign:true},()=>{
    sign(tank.name,tank.x+24,3.155,3.252,.92,.23,0,'#8d2c27');
  });
  for(const x of [-2.196,.014,2.216]){
    for(const z of [-1.641,1.167]){
      box(steel,x,3.466,z,1.318,.097,.369);
      box(0xffedbc,x,3.408,z,1.207,.029,.279);
    }
  }

  for(const x of [-.332,.617,1.566,2.515])box(0x91918a,x,.106,.183,.014,.008,5.486);
  for(const z of [2.29,2.52,2.75,2.98,3.21,3.44]){
    for(const a of [-1,1])box(gold,-2.24+a*.847,.122,z,.273,.016,.091,0,-a*.36);
  }
  box(0x777974,-2.22,.093,3.354,2.315,.032,.62);
  lookout(s);
}

export function* firehouse(list){
  const s=studio(list,fire.origin[0],0,fire.origin[1]);
  envelope(s);
  // Named, unrendered anchors for a later duty controller. Vehicle ports
  // belong to the rig because their world positions change on departure.
  const stations=new T.Group();
  stations.name='turnout';stations.userData.architecture='anchors';
  for(const [name,x,y,z] of turnoutSequence){
    const mount=new T.Group();mount.name=name;mount.position.set(x,y,z);
    stations.add(mount);
  }
  list.push(stations);
  fireWing(list);
  yield;
  for(const unit of units){
    list.push(fireEngine(unit).root);
    yield;
  }
  s.detail(()=>{
    dispatchDesk(s);
    coatRack(s);
    handover(s);
  });
  s.finish();
  if(fire.gallery)yield* drillGallery(list,fire.gallery);
}
