// A short, level-boarding tube car. Keep the simulation, door travel,
// platform clearances and onboard view anchors in the line's own frame.
import {metroLine as line} from './sites.js';
import {metroStations,metroFloor} from '../metro.js';
import {exhibitRig,skin,leafWindow} from './transport-studio.js';

const pi=Math.PI,half=pi/2,sides=[-1,1],doorX=1.526;
const shell=0xbbd2da,steel=0x57778d,pearl=0xe1f2ef,ivory=0xf4efe0,deck=0x456581,
  blue=0x113a68,ink=0x0e2335,glass=0x6394b9,glow=0xedfcf6,teal=0x06a4ac,
  mint=0x61efdc,gold=0xffbb48,silver=0x91adbc;

// One continuous profile wraps the windscreen, door window and light
// piping. Vertices are ordered around the face towards the platform.
function outline(halfWidth,bottom,top,r,z){
  const result=[];
  for(let k=0;k<4;k++){
    const cx=(k===0||k===1?1:-1)*(halfWidth-r);
    const cy=k===1||k===2?top-r:bottom+r;
    for(let j=0;j<=6;j++){
      const a=(k-1+j/6)*half;
      result.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z]);
    }
  }
  return result;
}
// The line strip sits in front of the sill. Both station codes must clear
// the last pair of seats when looking down the car in either direction.
export const lineStrip=Object.freeze({width:1.824,height:.206,y:.977,inset:.357});
function front(s){
  const {box:b,soft,tube:t}=s;
  const pane=outline(1.209,1.139,2.208,.226,.172);
  const edge=[
    outline(1.542,.307,2.924,.467,-.21),
    outline(1.525,.318,2.903,.527,.062),
    outline(1.455,.356,2.828,.557,.149),
    outline(1.391,.453,2.769,.573,.213),
    outline(1.347,.495,2.725,.547,.225),
    outline(1.294,.548,2.672,.501,.227),
    outline(1.238,1.106,2.244,.25,.22),pane
  ];
  skin(s,edge,i=>[silver,blue,teal,mint,blue,ink,steel][i],false);
  // The inside mask opens on precisely the same edge. There is no
  // full-width solid rectangle behind either pane.
  skin(s,[pane,outline(1.26,1.113,2.241,.26,-.195),outline(1.47,.318,2.821,.309,-.211)],
    i=>i?ivory:ink,false);
  for(const [i,p] of pane.entries())s.glassFace(glass,[0,1.672,.172],p,pane[(i+1)%pane.length]);
  b(steel,0,.694,-.146,2.592,.639,.203);
  b(ink,0,1.041,-.133,2.521,.068,.336);
  soft(blue,0,.929,-.294,2.192,.321,.109,.055);
  soft(blue,0,2.414,-.237,2.514,.408,.083,.09);
  const {y,inset,width,height}=lineStrip;
  s.sign('M1 市中心站   ●──●   校園站 M2',0,y,-inset,width,height,pi,'#132d47','#ddfff4');
  for(const d of sides){
    // Round markers and an outboard wiper at each corner leave the
    // central line of sight open from both passenger and crew cameras.
    const x=.901*d;
    t(blue,[x,.881,.208],[x,.881,.258],.179,.178,18);
    t(mint,[x,.881,.251],[x,.881,.267],.144,.144,16);
    t(glow,[x,.881,.264],[x,.881,.28],.103,.103,16);
    soft(glow,x,.655,.243,.46,.052,.019,.023);
    t(ink,[d*.886,1.147,.23],[d*.562,1.633,.231],.019);
    t(ink,[d*.422,1.333,.234],[d*.673,1.871,.234],.014);
    b(steel,1.399*d,1.566,-.207,.17,1.693,.215);
  }
  soft(ink,0,.39,.239,1.386,.197,.164,.076);
  b(steel,0,.382,.328,.474,.152,.114);
  s.ring(teal,0,.881,.233,.187,.025);
  s.sign('M',0,.873,.245,.224,.238,0,'#0e2335','#8dfbe5');
  for(const station of metroStations){
    s.part({destination:station.id},()=>{
      s.sign('往  '+station.name,0,2.448,.241,1.592,.313,0,'#102132','#9cffe0');
      s.sign('往  '+station.name,0,2.414,-.286,2.423,.315,pi,'#11344e','#a6ffed');
    });
  }
}
function coachShell(s){
  const {box:b,tube:t,soft}=s;
  b(ink,0,.293,0,3.044,.129,6.577);
  b(deck,0,metroFloor-.012,0,2.966,.025,6.61);
  // Shallow fluted vault. The ducts run over the bench seats.
  for(const d of sides){
    const roof=d*1.476,x=d*1.394;
    b(steel,roof,2.421,0,.136,.352,6.552);
    b(blue,roof,2.43,0,.154,.272,6.552);
    b(mint,roof,2.533,0,.157,.045,6.551);
    b(pearl,roof,2.248,0,.161,.047,6.546);
    b(pearl,d*1.265,2.681,0,.272,.483,6.473,0,0,d*.803);
    b(shell,d*1.277,2.753,0,.208,.55,6.397,0,0,d*.803);
    b(blue,d*1.118,2.637,0,.181,.152,6.369,0,0,d*.545);
    b(shell,d*1.433,.38,0,.216,.041,6.681);
    b(gold,d*1.298,.398,0,.067,.012,2.149);
    b(mint,d*.48,.369,0,.013,.008,6.381);
    for(const sign of sides){
      const z=sign*2.158;
      b(shell,x,.696,z,.119,.815,2.198);
      b(blue,x,.474,z,.132,.32,2.181);
      b(teal,x,.817,z,.149,.397,2.193);
      b(mint,x,.697,z,.159,.069,2.194);
      b(ink,x,1.087,z,.167,.143,2.197);
      b(pearl,d*1.306,1.093,z,.11,.076,2.191);
      for(const k of sides){
        const u=z+k*.976;
        b(steel,x,1.657,u,.142,1.158,.231);
        b(ink,x,1.654,u-k*.126,.146,1.146,.119);
        b(silver,x,1.633,u,.169,1.399,.073);
      }
      b(steel,x,1.626,z,.111,1.126,.059);
      s.pane(x,1.657,z,1.788,1.132,half,glass);
      b(ink,x,2.18,z,.16,.089,2.156);
      for(const k of sides){
        const u=z+k*.374;
        t(ink,[d*.679,.173,u],[d*.908,.173,u],.151,.151,12);
        t(steel,[d*.908,.173,u],[d*.944,.173,u],.126,.126,10);
      }
      b(ink,d*.948,.168,z,.091,.166,1.194);
    }
    b(silver,d*.793,2.701,0,.377,.129,6.452);
    b(glow,d*.793,2.606,0,.229,.064,6.296);
    for(let j=-7;j<=7;j++)b(steel,d*.535,2.692,j*.41,.113,.079,.238);
  }
  soft(shell,0,2.821,0,2.284,.232,6.586,.108);
  for(const d of sides){
    const z=d*1.423;
    soft(steel,0,2.95,z,1.833,.146,2.132,.065);
    for(let i=-6;i<=6;i++)b(ink,0,3.028,z+i*.137,1.593,.032,.05);
    b(blue,0,3.058,z,.083,.038,1.978);
  }
  for(const d of sides)s.group(0,0,d*3.299,d<0?pi:0,()=>front(s));
}
function strap(s,x,z){
  const t=s.tube;
  s.group(x,2.422,z,x>0?.568:-.568,()=>{
    s.box(blue,0,-.115,0,.061,.262,.027);
    const a=[0,-.222,0],b=[-.116,-.413,0],c=[.116,-.413,0];
    t(pearl,a,b,.022,.022,6);t(pearl,a,c,.022,.022,6);
    t(gold,b,c,.031,.031,8);
  });
}
function cabin(s){
  const {box:b,tube:t,soft}=s;
  for(const d of sides){
    t(pearl,[d*.692,2.425,-3.114],[d*.692,2.425,3.114],.036);
    for(const end of sides){
      const z=end*2.166;
      soft(steel,d*1.129,.669,z,1.922,.216,.513,.096,0,half);
      for(let j=-1;j<=1;j++){
        const priority=j===-end;
        const shade=priority?gold:j===0?0x144e90:teal,u=z+.613*j;
        soft(shade,d*1.117,.786,u,.586,.143,.561,.071,0,d*half);
        soft(shade,d*1.247,1.069,u,.584,.557,.104,.051,-.13,-d*half);
        soft(priority?0xf7dd95:0x72ccc6,d*1.19,1.235,u,.384,.055,.091,.024,0,d*half);
        strap(s,d*.689,u);
      }
      for(const u of [end*1.162,end*3.115]){
        t(pearl,[d*.798,.364,u],[d*.798,2.491,u],.041);
        t(silver,[d*.801,1.273,u],[d*1.318,1.273,u],.036);
        t(silver,[d*.671,2.424,u],[d*1.392,2.424,u],.039);
        t(teal,[d*.797,1.421,u],[d*.797,1.999,u],.048);
      }
    }
    s.sign('M1    市中心站      ● ─── ●      校園站    M2',d*1.408,2.413,0,2.102,.248,-d*half,'#153552','#bff8ec');
    for(const end of sides)for(let k=-3;k<=3;k++)b(steel,d*1.408,2.419,k*.143+end*2.194,.012,.113,.054);
  }
}

function gates(s){
  // Outer leaves slide clear of the recessed window band. The opposite
  // side stays parked and the round glass travels with the platform pair.
  for(const d of sides)for(const leaf of sides){
    const x=d*doorX,z=leaf*.535;
    s.part({door:d<0?leaf:0},()=>s.group(x,0,z,d*half,()=>{
      const {box:b}=s;
      b(silver,0,.765,0,1.061,.832,.042);
      b(blue,0,.474,0,1.057,.287,.051);
      b(teal,0,.824,0,1.045,.377,.051);
      b(mint,0,.69,0,1.054,.064,.058);
      b(silver,0,2.131,0,1.061,.188,.043);
      const edge=outline(.53,1.157,2.051,.021,.018);
      const rim=outline(.381,1.223,1.985,.377,.02);
      const lens=outline(.339,1.265,1.943,.336,.021);
      const flip=points=>points.map(([u,v,w])=>[u,v,-w]).reverse();
      skin(s,[edge,rim,lens,lens.map(([u,v,w])=>[u,v,-w])],i=>i?blue:silver,false);
      skin(s,[flip(edge),flip(rim),flip(lens)],i=>i?blue:silver,false);
      s.ring(ink,0,1.604,.022,.361,.016);
      s.ring(ink,0,1.604,-.022,.361,.016);
      b(ink,d*leaf*.511,1.294,0,.034,1.822,.065);
      b(gold,d*leaf*.412,1.601,.024,.043,.374,.023);
    }));
    if(d>0)s.pane(x,1.604,z,.692,.692,half,glass);
  }
}

export function* trainModel(list){
  const pose={x:line.trackX,z:line.centreZ,yaw:0};
  const rig=exhibitRig('metro-coach',pose,0,s=>{
    coachShell(s);cabin(s);gates(s);
  });
  const {root,mount}=rig;
  rig.eye=mount('passenger-eye',0,metroFloor+1.76,0);
  rig.seat=mount('crew-seat',0,.826,-2.762);
  rig.cab=mount('cab-view',0,1.677,-2.827);
  rig.threshold=mount('platform-side',-1.533,metroFloor,0);
  rig.signal=mount('departure-board',0,2.324,-3.175);
  const doors=root.children.filter(part=>part.userData.door);
  for(const door of doors)leafWindow(door,-doorX,1.604,door.userData.door*.535,.692,.692,half,glass);
  const boards=root.children.filter(part=>part.userData.destination);
  rig.sync=rail=>{
    if(pose.z!==rail.z)rig.setPose({...pose,z:rail.z});
    for(const leaf of doors)leaf.position.z=leaf.userData.door*rail.open*1.024;
    for(const sign of boards)sign.visible=sign.userData.destination===rail.destination;
  };
  list.push(root);
  yield;
}
