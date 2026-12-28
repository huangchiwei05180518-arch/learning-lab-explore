// A fictional public pavilion, not a reconstruction. The operations gallery,
// crew displays and pad share a single east-west path and two real doors.
import {spaceCentre as site} from './sites.js';
import {consoles,suits,capsule,legs,tower,duty,stationAt,stops} from './port-plan.js';
import {crewGallery} from './space-gallery.js';
import {controlDoor} from './space-wing-forms.js';
import {transferFrame} from './transfer-bay.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {workPoints} from './transport-studio.js';
import {overviewOf} from './building-view.js';
export {walks,duty} from './port-plan.js';

// A slow frame can otherwise skip across the narrow doorway or turn
// past the console. Only guided walks use this cap, never the flight clock.
export const frameLimit=(_place,guided)=>guided ? .1 : undefined;

const pi=Math.PI,half=pi/2,tau=2*pi;
const chalk=0xf3f0df,pearl=0xfffff8,steel=0x84959e,silver=0xc2d5d5,sand=0xded1b5,
  navy=0x14314a,indigo=0x0c1c2c,sea=0x196376,glass=0x448995,slate=0x385562,
  teal=0x15bba8,foam=0xb2ffec,gold=0xfabe58,red=0xb64220,orange=0xf66a31;
const dark='#102c3e',light='#fff3dc',aqua='#81ebdb',coral='#ff9d5c';
const [west,east,back,front]=site.hall,[x,z]=site.pad,[mx,mz]=site.mast,f=site.floor;
// Both west-facing planes are measured with the same camera as the visitor.
export const westBoards=[
  [west-.136,3.096,-.968,.61,.618],
  [west-.135,3.099,.314,1.948,.623]
];
const extra=Math.max(0,(site.gallery?.back||0)+front-19.4);
export const inspect=overviewOf(site,{
  focus:[0,5.38,site.gallery?(front-site.gallery.back)/2:-.57],range:36.33+extra,span:14.93+extra*.544,minHalfHeight:15.77+extra*.521,azimuth:-1.163,side:1,tilt:.381,
  whole:'白色高廳的兩座門通往發射場。找找高塔和火箭之間的登艙棧橋。',
  cut:site.gallery?'沿橘線到東門前，往北看控制室旁的太空展廊。':'中央的橘線連接兩座門，北側是控制室，南側陳列太空衣和返回艙。'
});
export function fixtureAt(place){
  if(place.elevation)return null;
  const p=site.locate(place);
  if(p.x<west&&p.x>site.lane[0]&&Math.abs(p.z)<1.752)return ['studyBoard','前往登艙'];
  // The pad is operated from its existing viewing point, outside the
  // launch vehicle footprint. Do not add another obstruction to the walk.
  const [,u,v,heading]=stops[3];
  if(Math.hypot(p.x-u,p.z-v)<1.26&&Math.cos(p.yaw-heading)>.45)
    return ['studyThrust','測試起飛推力'];
  return stationAt(p);
}
const polar=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
function coat(ctx,w,h,c=dark){
  ctx.fillStyle=c;ctx.fillRect(-3,-3,w+6,h+6);
}
function label(c,text,x,y,size,color=light,align='left'){
  c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textBaseline='middle';c.textAlign=align;
  c.fillText(text,x,y);
}
function emblem(c,w,h){
  coat(c,w,h);
  c.save();c.translate(w*.5,h*.5);c.scale(w/120,h/120);
  c.strokeStyle=light;c.lineWidth=4;
  c.beginPath();c.arc(0,0,42,0,tau);c.stroke();
  c.fillStyle='#33beaa';c.beginPath();
  c.moveTo(-33,16);c.lineTo(-11,-16);c.lineTo(0,-6);c.lineTo(14,-30);c.lineTo(31,16);c.fill();
  c.strokeStyle=coral;c.lineWidth=6;c.beginPath();c.ellipse(0,0,55,14,-.36,0,tau);c.stroke();
  c.fillStyle='#ffdda3';c.beginPath();c.arc(44,-20,7,0,tau);c.fill();c.restore();
}
function path(s){
  const {box,tube,group}=s;
  const [l,r,n,b]=site.footprint;
  box(0xbac6c5,(l+r)/2,f-.255,(n+b)/2,r-l,.51,b-n);
  box(0x879ca3,0,.043,0,20.64,.089,3.192);
  for(const side of [-1,1]){
    box(slate,side<0?(east+west)*.5:4.087,f+.006,(side<0?back:front)-side*.13,side<0?east-west:11.82,.013,.067);
    box(0xa9b4b1,.142,f+.002,side*3.637,20.28,.007,3.91);
    box(0xe6d6b7,-4.6,f+.008,side*.864,11.288,.026,1.332);
  }
  box(0xdacdb5,-4.735,f+.011,0,11.053,.022,2.812);
  box(0xd98648,-4.756,f+.027,0,11.074,.013,.118);
  for(let i=0;i<11;i++){
    const u=west+.404+i*1.031;
    box(0xbeb9ae,u,f+.023,0,.016,.004,2.74);
    if(i%2)continue;
    for(const side of [-1,1])box(0xb15129,u,f+.035,side*.099,.347,.016,.065,0,side*.67);
  }
  for(let i=0;i<12;i++){
    const a=i*.433;
    box(chalk,2.282+1.456*Math.sin(a),f+.017,-1.42+1.432*Math.cos(a),.197,.011,.067,0,a);
  }
  box(orange,1.516,f+.041,0,1.78,.035,.12);
  box(orange,3.749,f+.035,-3.03,.12,.033,2.87);
  for(let i=0;i<3;i++)for(const side of [-1,1])
    box(red,3.749+side*.089,f+.052,-2.36-i*.699,.064,.021,.299,0,-side*.742);
  box(orange,4.414,f+.035,mz,1.405,.03,.12);
  for(const area of [consoles,suits,capsule,legs,tower]){
    const [u,v,yaw]=area.views[0];
    group(u,f+.05,v,yaw,()=>{
      for(const a of [-1,1]){
        box(teal,a*.317,.006,0,.052,.012,.416);
        box(teal,a*.264,.006,-.208,.155,.012,.048);
      }
    });
  }
  const [rx,rz]=site.returnPad;
  group(rx,f+.016,rz,0,()=>{
    tube(steel,[0,-.009,0],[0,.021,0],1.7,1.7,32);
    tube(slate,[0,.022,0],[0,.036,0],1.551,1.551,32);
    s.ring(orange,0,.048,0,1.222,.043,half);
    for(let i=0;i<4;i++)group(0,0,0,i*half,()=>{
      box(chalk,0,.055,1.282,.158,.012,.428);
    });
  });
  const x0=west-.129;
  for(const v of [front,back]){
    box(slate,x0,.19,v*.739,.234,.193,1.871);
    for(let j=0;j<7;j++){
      const h=.488+.082*(j%3),q=v*.739+(j-3)*.24;
      tube(0x33675b,[x0,.2,q],[x0-.087,h,q+.047],.149,.019,6);
      tube(0x628448,[x0,.2,q],[x0+.033,h+.154,q-.034],.122,.009,6);
    }
  }
}
function transferCrane(s){
  const {part,box,tube}=s,c=(west+east)/2;
  part({roofPanel:true},()=>{
    // Twin runway beams carry the bridge. The hook is parked to one
    // side, leaving an unobstructed line down the orange aisle.
    for(const d of [-1,1]){
      const v=d*1.923;
      box(slate,c,5.829,v,east-west,.281,.171);
      box(silver,c,5.984,v,east-west,.052,.291);
      box(orange,c,5.684,v,east-west,.092,.261);
      for(let i=1;i<=5;i++){
        const a=west+(east-west)*i/6;
        box(steel,a,6.918,0,.132,.165,4.314);
        tube(slate,[a,5.726,v],[a,6.967,v],.058,.058,6);
        tube(steel,[a,6.082,v],[a,6.911,d*.918],.048,.048,6);
      }
      box(steel,c,3.694,v,east-west,.126,.198);
      box(0xffefc2,c,3.612,v,east-west-.111,.062,.113);
      const u=c+.336+d*.264;
      box(gold,u,5.408,0,.193,.412,4.071);
      box(orange,u,5.205,0,.234,.074,4.087);
      box(navy,c+.336,5.563,v,.847,.172,.262);
      for(let i=0;i<7;i++)box(slate,u+d*.102,5.426,-1.45+.473*i,.035,.318,.105,.528);
    }
    const x=c+.336,z=-1.103;
    box(navy,x,5.108,z,.836,.229,.721);
    for(const d of [-1,1])tube(slate,[x,5.082,z+d*.209],[x,4.298,z+d*.063],.021,.021,7);
    box(gold,x,4.257,z,.159,.221,.263);
    const arc=t=>[x,4.011+.153*Math.cos(t),z+.137*Math.sin(t)];
    for(let i=0;i<9;i++)tube(navy,arc(i*.544),arc((i+1)*.544),.037,.037,7);
  });
}

function shell(s){
  const {box,sign,art,pane}=s;
  const cx=(west+east)/2;
  box(0xddd9c8,cx,.035,0,east-west,.121,front-back);
  transferFrame(s,site,true);
  transferCrane(s);
  for(const u of [west,east]){
    const side=u===west?-1:1;
    for(const d of [-1,1]){
      const width=front-2.197,v=d*(front+2.197)*.5;
      box(navy,u,.27,v,.172,.428,width);
      pane(u,1.619,v,width,2.292,side*half,0x5798a7);
      box(pearl,u,3.026,v,.189,.615,width);
      for(let i=0;i<=4;i++){
        const a=d*(2.197+width*i/4);
        box(steel,u,1.625,a,.108,2.408,.071);
        box(i%2?chalk:silver,u+side*.102,3.037,a,.094,.591,.067);
      }
      box(slate,u,2.722,v,.227,.124,width);
      box(orange,u+side*.094,2.825,v,.121,.058,width);
    }
    if(side<0){
      art('port-emblem',...westBoards[0],-half,90,90,emblem);
      sign('太空中心',...westBoards[1],-half,dark,light);
    }else sign('登艙  →',u+.139,3.092,0,2.107,.535,half,dark,light);
    sign(side<0?'觀月台  ←':'發射場  →',u-side*.141,3.092,0,2.731,.564,-side*half,dark,light);
  }
  for(const d of [-1,1]){
    if(d<0&&site.gallery){controlDoor(s,site.gallery,west,east);continue;}
    const v=d*front;
    box(slate,cx,.547,v,east-west,.977,.18);
    pane(cx,1.855,v,east-west,1.759,d>0?0:pi,0x6399a8);
    box(navy,cx,2.75,v,east-west,.14,.2);
    box(chalk,cx,3.03,v,east-west,.594,.183);
    for(let i=0;i<=7;i++){
      const u=west+(east-west)*i/7;
      box(steel,u,1.702,v,.105,3.244,.13);
      if(i===7)continue;
      box(chalk,u+.592,.302,v+d*.17,1.126,.517,.217);
      box(orange,u+.592,.551,v+d*.24,1.138,.041,.123);
    }
  }
}

function trajectory(c,w,h,compare){
  coat(c,w,h,'#10293e');
  const g=c.createLinearGradient(0,0,w,0);
  g.addColorStop(0,'#15465e');g.addColorStop(1,'#112b45');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle='#28516a';c.lineWidth=1;
  for(let x=20;x<w;x+=29){c.beginPath();c.moveTo(x,33);c.lineTo(x,h-13);c.stroke();}
  const line=(y,color)=>{
    c.strokeStyle=color;c.beginPath();c.moveTo(18,y);c.lineTo(w-19,y);c.stroke();
  };
  const bottom=h-21,top=61,edge=bottom-(bottom-top)*.25;
  line(bottom,'#658499');line(edge,'#689494');line(top,'#689494');
  label(c,compare?'兩站相差 300 公里':'飛行高度  /  km',16,22,23);
  label(c,'太空站   400',w-17,top-16,21,aqua,'right');
  label(c,'卡門線   100',w-17,edge-16,21,coral,'right');
  label(c,'海平面   0',w-17,bottom-12,16,light,'right');
  if(compare){
    c.strokeStyle='#ffe7a0';c.lineWidth=5;c.beginPath();
    c.moveTo(48,top);c.lineTo(66,top);c.lineTo(66,edge);c.lineTo(48,edge);c.stroke();
    label(c,'300 km',82,(top+edge)/2,25,'#ffe7a0');
  }else{
    c.lineWidth=4;c.strokeStyle=aqua;
    c.beginPath();c.moveTo(30,bottom);
    c.bezierCurveTo(43,top+14,113,top-4,200,top);c.lineTo(w-24,top);c.stroke();
    for(const [x,y] of [[30,bottom],[w-26,top]]){
      c.fillStyle='#ffdc75';c.beginPath();c.arc(x,y,6,0,tau);c.fill();
    }
  }
}
function controlRoom(s){
  const {box,tube,group,soft,sign,art,part}=s;
  group(...consoles.mount(),()=>{
    box(navy,0,1.472,-1.718,6.177,2.951,.185);
    soft(indigo,0,1.839,-1.569,4.093,1.893,.184,.115);
    for(const active of [false,true])part({channel:consoles.id,active},()=>{
      art('ops-trace-'+active,0,1.839,-1.462,3.915,1.779,0,432,200,(c,w,h)=>trajectory(c,w,h,active));
      for(const i of [-1,1])box(active?teal:gold,i*2.687,1.737,-1.614,.049,1.8,.012);
    });
    for(const i of [-1,1]){
      box(silver,i*2.381,1.89,-1.546,.356,1.805,.118);
      for(let j=0;j<6;j++){
        box(slate,i*2.381,1.224+j*.245,-1.469,.287,.185,.054);
        box(j%3===1?gold:foam,i*2.431,1.255+j*.245,-1.437,.065,.035,.012);
      }
    }
    // Staff stand on the other side of the consoles. Each has one hand
    // at the earpiece and another over their control surface.
    for(const a of [-1,1]){
      group(a*1.922,0,0,-a*.175,()=>{
        attendant(s,0,0,-.512,0,{coat:a===1?sea:slate,headset:true,bun:a===1,
          skin:a===1?0xc38560:0xefac77,hands:a===1?[[-.136,1.047,.362],[.154,1.564,.016]]:[[-.17,1.438,.027],[.108,1.049,.39]]});
        soft(navy,0,.506,.197,1.707,.889,.43,.132);
        box(steel,0,.991,.114,1.737,.102,.739);
        box(indigo,0,1.146,.223,1.401,.343,.13,-.18);
        for(const d of [-1,1]){
          box(sea,d*.342,1.146,.291,.609,.288,.029,-.18);
          for(let k=0;k<5;k++){
            box(k===1?gold:a===d?foam:silver,d*.342-.151+k*.074,1.126,.326,.039,.044+k*.026,.036);
          }
        }
        box(gold,0,.824,.417,1.423,.037,.029);
        sign(a<0?'氣象台':'追蹤台',0,.664,.427,1.04,.285,0,dark,a<0?aqua:light);
        box(slate,0,.201,.443,1.598,.178,.225);
      });
    }
    soft(silver,0,.443,.24,1.81,.886,.428,.114);
    box(slate,0,.871,.194,1.863,.151,.738);
    box(navy,0,.997,.173,1.797,.16,.586,.164);
    for(let i=-5;i<=5;i++)box(i===0?teal:chalk,i*.149,1.069,.254,.129,.046,.132,.164);
    sign('任務控制室',0,.653,.466,1.576,.332,0,dark,light);
    for(const i of [-1,1])box(orange,i*.62,.351,.459,.224,.042,.041);
  });
}
function crewLocker(s){
  const {box,tube,soft,oval,group,part,sign}=s;
  group(...suits.mount(),()=>{
    soft(slate,0,1.326,-.311,2.806,2.652,.286,.212);
    soft(indigo,0,1.288,-.124,2.657,2.489,.121,.166);
    sign('乘員通話',0,2.367,-.048,1.891,.363,0,dark,light);
    for(const a of [-1,1]){
      const d=.681*a,c=a>0?chalk:orange;
      tube(steel,[d,.112,.223],[d,1.429,.223],.064);
      tube(chalk,[d,.073,.183],[d,.166,.183],.448,.438,16);
      for(const k of [-1,1]){
        const xx=d+.111*k;
        tube(c,[xx,.258,.192],[xx,.884,.218],.101,.124);
        oval(indigo,xx,.247,.243,.121,.084,.186);
        tube(slate,[xx,.512,.19],[xx,.578,.194],.128);
        tube(steel,[xx,.621,.19],[xx,.689,.194],.132);
        tube(c,[d+k*.308,.981,.353],[d+k*.207,1.337,.201],.085,.118);
        tube(navy,[d+k*.305,.992,.343],[d+k*.278,1.069,.327],.101);
        oval(chalk,d+k*.315,.913,.356,.079,.123,.086);
      }
      soft(c,d,1.141,.202,.471,.587,.296,.129);
      box(slate,d,1.181,.355,.323,.244,.059);
      box(foam,d,1.219,.392,.231,.068,.03);
      tube(steel,[d,1.407,.217],[d,1.525,.217],.203);
      oval(pearl,d,1.714,.232,.271,.286,.281);
      oval(indigo,d,1.704,.378,.244,.203,.162);
      oval(0x568092,d-.063,1.772,.489,.124,.044,.043,0,0,.249);
      for(const side of [-1,1])tube(slate,[d+side*.238,1.691,.198],[d+side*.304,1.691,.198],.103);
      tube(navy,[d+.291,1.683,.222],[d+.238,1.604,.541],.019);
      tube(navy,[d+.238,1.604,.541],[d+.081,1.604,.571],.019);
      oval(silver,d+.081,1.604,.571,.047,.041,.034);
    }
    for(const active of [false,true])part({channel:suits.id,active},()=>{
      sign(active?'地面收到，聲音清楚':'待機',0,.53,.588,1.791,.316,0,active?'#106458':dark,light);
      for(let i=0;i<9;i++)box(active?foam:steel,(i-4)*.063,2.081,-.041,.046,active?.046+Math.abs(Math.sin(3.1*i+i))*.141:.028,.024);
    });
  });
}
function cutaway(s){
  const {box,tube,sign,oval,ring,soft,group,part}=s;
  group(...capsule.mount(),()=>{
    // A walk-up section through the pilot seat. The capsule used in the
    // flight itself is a separate piece of the rig below.
    for(let i=0;i<16;i++){
      const a=1.487+(pi+.17)*i/15;
      tube(i===0||i===15?orange:chalk,polar(a,1.23,.13),polar(a,.697,2.016),.159,.091,7);
    }
    tube(navy,[0,.012,0],[0,.156,0],1.278,1.238,24);
    tube(slate,[0,.161,0],[0,.437,0],.398,.306,14);
    soft(navy,0,.576,.17,.841,.263,.717,.107);
    soft(sea,0,.546,.17,.727,.173,.736,.079);
    soft(slate,0,1.004,-.17,.712,1.092,.131,.1,-.213);
    soft(chalk,0,1.437,-.205,.407,.326,.145,.081,-.214);
    for(const a of [-1,1]){
      const d=a*.235;
      tube(orange,[d,1.291,-.038],[a*.123,.742,.081],.032);
      tube(steel,[a*.481,.438,.011],[a*.481,.851,.231],.049);
      soft(slate,a*.481,.861,.249,.159,.139,.474,.049);
      box(foam,a*.481,.927,.342,.114,.036,.191);
    }
    for(const active of [false,true])part({channel:capsule.id,active},()=>{
      oval(active?0x06314f:0x46647d,0,1.91,-.448,.609,.362,.101);
      if(active){
        oval(0xa5e9eb,0,1.789,-.417,.496,.171,.171);
        oval(0x2178b4,0,1.771,-.41,.491,.151,.174);
      }
    });
    soft(steel,0,1.932,-.557,1.454,.849,.128,.235);
    tube(chalk,[-.771,2.295,-.392],[.771,2.295,-.392],.058);
    sign('返回艙剖面',0,.294,1.123,1.554,.306,0,dark,light);
  });
}


function supports(s,open,c=slate){
  const {tube,box,group}=s;
  for(let i=0;i<4;i++){
    group(0,0,0,pi*.25+half*i,()=>{
      const ankle=[0,open?.136:2.566,open?2.061:1.079];
      const knee=[0,open?.63:1.903,open?1.181:1.082];
      for(const k of [-1,1]){
        tube(c,[k*.161,.852,.844],ankle,.082,.049,7);
        tube(silver,[k*.131,1.837,.81],knee,.044,.038,7);
      }
      tube(steel,knee,ankle,.047);
      tube(orange,[0,1.092,.947],knee,.071);
      box(c,...ankle,.362,.098,.356,open?0:half);
    });
  }
}
function recovery(s){
  const {tube,group,part,sign}=s;
  group(...legs.mount(),()=>{
    tube(slate,[0,0,0],[0,.182,0],1.555,1.52,24);
    tube(steel,[0,.182,0],[0,.22,0],1.414,1.414,24);
    group(0,.145,0,0,()=>{
      tube(steel,[0,.174,0],[0,1.108,0],.587,.412,18);
      tube(navy,[0,.742,0],[0,1.171,0],.944,.959,20);
      tube(chalk,[0,1.17,0],[0,3.91,0],.932,.932,24);
      tube(orange,[0,2.831,0],[0,3.19,0],.947,.947,24);
      tube(slate,[0,3.881,0],[0,4.044,0],.977,.977,24);
      for(const active of [false,true])part({channel:legs.id,active},()=>supports(s,active,indigo));
    },.722);
    sign('回收支腳',0,.487,1.342,1.097,.284,0,dark,light);
    sign('第一節',0,2.673,.686,1.039,.281,0,dark,light);
  });
}
function towerFrame(s){
  const {box,tube,soft,group,sign,part,art}=s;
  // A lift, an open-sided access bridge and its folding sill. Keep a clear
  // eye path from the door at grade to the capsule's forward hatch.
  group(mx,0,mz,0,()=>{
    const y=site.bridge;
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        box(orange,a*.805,7.243,b*.836,.175,14.45,.165);
        box(slate,a*.805,.342,b*.836,.291,.618,.276);
      }
      for(let i=1;i<8;i++){
        const h=1.387*i+1.027;
        for(const d of [-1,1]){
          tube(red,[a*.804,h,-.761*d],[a*.804,h+1.293,.761*d],.046,.046,6);
          tube(orange,[-.746*d,h,.831*a],[.746*d,h+1.293,.831*a],.049,.049,6);
        }
      }
      box(navy,.312,y*.5,.637*a,.512,y,.219);
      box(silver,-.133,y*.5,.659*a,.095,y,.088);
    }
    for(const h of [2.342,5.109,7.893,10.671,y,14.411]){
      box(slate,0,h-.112,0,1.911,.207,1.983);
      box(chalk,0,h-.022,0,1.925,.058,2.013);
    }
    box(steel,.793,y/2,0,.092,y,1.563);
    box(navy,.034,1.15,0,1.4,2.289,1.592);
    part({spacecraft:'door'},()=>{
      for(const side of [-1,1]){
        box(silver,-.721,1.161,.339*side,.057,2.129,.666);
        box(sea,-.756,1.478,.304*side,.044,.49,.49);
      }
    });
    sign('登艙電梯',-.982,2.603,0,1.769,.397,-half,dark,light);
    box(navy,-.933,1.319,.826,.13,.713,.268);
    box(foam,-1.005,1.375,.835,.031,.19,.166);
    soft(chalk,0,13.174,0,1.837,2.531,1.741,.116);
    box(navy,0,13.163,.851,1.325,1.982,.042);
    box(indigo,0,14.63,0,1.377,.276,1.382);
    tube(silver,[0,14.711,0],[0,15.816,0],.059,.027);
    tube(orange,[0,15.767,0],[0,15.941,0],.081);
    art('port-emblem',-.931,13.288,0,1.232,1.232,-half,90,90,emblem);
    part({spacecraft:'arm'},()=>{
      const span=z-mz-1.63,center=.823+span/2;
      box(steel,0,y-.097,center,1.43,.177,span);
      box(navy,0,y-.239,center,1.197,.125,span);
      box(chalk,0,y+2.216,center,1.521,.162,span);
      for(const d of [-1,1]){
        for(const h of [.17,.679,1.09,2.121])
          tube(h===1.09?orange:chalk,[d*.682,y+h,.779],[d*.682,y+h,.792+span],.049);
        for(let i=0;i<=3;i++){
          const t=.812+span*i/3;
          tube(steel,[d*.682,y,t],[d*.682,y+2.192,t],.044);
        }
      }
    });
  });
}
function launching(s){
  const {group,box,tube,oval,art,part,sign}=s;
  // Original reusable stage and a detachable crew vehicle. These named
  // meshes are also the flight meshes, with no second copy on the pad.
  group(x,site.padFloor,z,0,()=>{
    const pipe=(c,a,b,r,R=r)=>tube(c,[0,a,0],[0,b,0],r,R,28);
    pipe(slate,-.571,-.176,2.083,2.039);pipe(steel,-.178,-.071,2.056);
    pipe(navy,-.07,0,2.039);pipe(indigo,.001,.019,1.313);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      group(0,0,0,a,()=>{
        box(chalk,0,-.351,2.022,.459,.23,.089);
        box(gold,0,-.122,2.037,.372,.071,.053);
        tube(slate,[0,0,1.623],[0,.894,1.034],.133,.112);
        box(orange,0,.834,1.119,.227,.221,.317);
      });
    }
    part({spacecraft:'booster'},()=>{
      pipe(steel,0,.716,.61,.474);
      pipe(indigo,.551,1.183,.908,.953);pipe(steel,1.16,1.28,.976);
      pipe(pearl,1.28,6.992,.951);pipe(navy,6.967,7.631,.971,.942);
      for(const h of [1.467,3.427,6.737,7.513])pipe(steel,h,h+.047,.961);
      pipe(orange,3.48,3.722,.96);
      for(let i=0;i<4;i++)group(0,0,0,i*half,()=>{
        box(steel,.286,4.393,.91,.073,4.951,.089);
        box(navy,0,5.211,.918,.213,2.554,.085);
        box(orange,0,6.523,.934,.233,.172,.09);
      });
    });
    part({spacecraft:'feet'},()=>supports(s,false));
    part({spacecraft:'service'},()=>{
      pipe(steel,7.29,8.141,.449,.308);pipe(silver,7.638,7.998,.942,.953);
      pipe(chalk,7.991,10.738,.943,.933);pipe(orange,8.105,8.337,.959);
      pipe(navy,10.712,10.951,.974);
      for(let i=0;i<8;i++)group(0,0,0,i*pi/4,()=>{
        box(silver,0,9.375,.937,.041,2.309,.026);
        if(i%2===1){
          box(slate,0,10.287,.957,.387,.299,.063);
          box(orange,0,10.287,.989,.282,.158,.041);
        }
      });
      for(const a of [-half,half])art('port-emblem',Math.sin(a)*.956,9.428,0,.956,.956,a,90,90,emblem);
    });
    part({spacecraft:'crew'},()=>{
      pipe(steel,10.942,11.127,1.023);pipe(pearl,11.122,11.522,1.024,.958);
      pipe(navy,11.516,12.131,.966,.797);pipe(chalk,12.126,12.936,.801,.412);
      pipe(silver,12.934,13.047,.423);pipe(slate,13.036,13.151,.362);
      pipe(gold,13.133,13.184,.301);
      pipe(indigo,13.184,13.199,.222);
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        group(0,0,0,a,()=>{
          oval(sea,0,11.827,.852,.241,.211,.071,-.289);
          oval(0x76c6d8,-.031,11.88,.911,.142,.074,.023,-.26);
          box(steel,.291,11.801,.823,.047,.661,.089,-.282,.269);
        });
      }
      sign('潮汐一號',0,11.262,-1.012,.881,.251,pi,dark,light);
    });
  });
}
export function* build(list){
  const apron=studio(list,0,0,0,52);path(apron);shell(apron);apron.finish();yield;
  const desk=studio(list,0,0,0,48);controlRoom(desk);desk.finish();yield;
  const lab=studio(list,0,0,0,54);crewLocker(lab);cutaway(lab);lab.finish();yield;
  const exhibit=studio(list,0,0,0,48);recovery(exhibit);towerFrame(exhibit);exhibit.finish();yield;
  const pad=studio(list,0,0,0,54);launching(pad);pad.finish();yield;
  yield* crewGallery(list,site.gallery);
  workPoints(list,site.id+'-duty',duty);
}
