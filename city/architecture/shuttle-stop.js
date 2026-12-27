import {forecourtRest,forecourtSolids,buildForecourtMarks} from '../forecourt-rest.js?v=city-forecourt-rest-1';
import {shuttleStops} from '../shuttle.js?v=city-shuttle-1';
import {dutyDesk,canopies,braces} from './shuttle-plan.js';
import {attendant} from './people.js';
import {stopRoof} from './shuttle-crowns.js';

const ink=0x193443,teal=0x146161,slate=0x3a535d,steel=0x99aba9,
  ivory=0xf0ecd9,gold=0xe59822,amber=0xffcc59,timber=0xa26a45;
const deep='#143746',orange='#ffc150',half=Math.PI/2;

// A timber soffit, gently folded standing-seam roof and front gutter,
// held up from the furniture side. Keep the sidewalk free of columns.
function canopy(s,x,y,z,w,d,angle,paint,fascia){
  const {group,box,tube,soft}=s;
  group(x,y,z,angle,()=>{
    const rise=.179;
    for(const side of [-1,1]){
      const slope=side*Math.atan2(rise,d/2);
      const size=Math.hypot(rise,d/2);
      box(paint,0,.086,side*d/4,w,.109,size+.038,slope);
      for(let i=.098;i<w;i+=.437)box(steel,i-w/2,.149,side*d/4,.026,.028,size,slope);
      const count=Math.floor(d*3.4);
      for(let i=0;i<count;i++){
        const k=(i+.5)/count;
        box(timber,0,rise*(1-k)-.087,side*d/2*k,w-.103,.049,size/count-.017,slope);
      }
      box(ink,0,-.084,side*(d/2-.031),w,.162,.123);
      for(const a of [-1,1])box(ink,a*(w/2-.061),.091,side*d/4,.128,.162,size+.027,slope);
    }
    soft(fascia,0,-.102,d/2+.024,w-.033,.136,.062,.035);
    for(let i=.397;i<w-.378;i+=.894){
      tube(ink,[i-w/2,-.235,-d/2+.11],[i-w/2,-.152,d/2-.118],.047);
      box(0xfff3c6,i-w/2,-.231,.033,.476,.026,.107);
    }
  });
}

function seat(s,x,y,z,w,angle){
  const {group,soft,tube,box}=s;
  group(x,y,z,angle,()=>{
    const n=Math.max(2,Math.ceil(w/1.53));
    for(let i=0;i<n;i++){
      const a=(w-.342)*(i/(n-1)-.5);
      box(slate,a,.054,0,.103,.108,.496);
      tube(slate,[a,.086,.009],[a,.411,.012],.049);
      tube(steel,[a,.451,-.181],[a,.892,-.246],.033);
    }
    for(let i=-2;i<=2;i++)soft(timber,0,.472,i*.104,w,.087,.095,.022);
    for(let i=0;i<3;i++)soft(timber,0,.599+i*.128,-.201-i*.016,w,.106,.062,.028,-.121);
    for(const a of [w/2-.056,.056-w/2]){
      tube(ink,[a,.491,.095],[a,.669,.101],.025);
      tube(ink,[a,.661,-.203],[a,.669,.101],.024);
    }
  });
}

export function restArea(s){
  // Retain the actual four post centres, bench, pictogram, public route
  // and the distinction between the shaded rest stop and the boarding area.
  const {x,floor,left,right,north,south}=forecourtRest;
  buildForecourtMarks(s);
  const {box,sign,tube,pane,soft}=s;
  canopy(s,x,2.86,(north+south)/2,right-left,south-north,Math.PI,teal,ivory);
  for(const p of forecourtSolids.slice(0,4)){
    tube(slate,[p.x,floor,p.z],[p.x,2.791,p.z],.104,.084);
    tube(steel,[p.x,floor,p.z],[p.x,.282,p.z],.146);
    for(const d of [-1,1])tube(slate,[p.x,2.115,p.z],[p.x,2.701,p.z+d*.322],.042);
    box(amber,p.x,1.092,p.z,.183,.078,.184);
  }
  const bench=forecourtSolids[4];
  seat(s,bench.x,floor,bench.z,bench.w,Math.PI);
  for(let i=-1;i<=1;i++){
    pane(x+i*1.342,1.732,50.921,1.273,1.795);
    for(const h of [1.28,1.362])box(ivory,x+i*1.342,h,50.928,1.268,.018,.028);
  }
  box(ink,x,2.724,50.924,4.184,.101,.134);
  for(const a of [-.687,.687])box(slate,x+a,1.779,50.92,.058,1.982,.103);
  soft(ink,x,2.328,north+.041,2.675,.501,.088,.078);
  sign('站前休息區',x+.153,2.343,north-.014,1.903,.34,Math.PI,deep);
  for(const h of [2.317,2.442])box(amber,x-.968,h,north-.016,.343,.043,.028);
  for(const k of [-.117,.117])box(amber,x-.968+k,2.262,north-.016,.044,.139,.021);
  soft(teal,x,1.837,50.862,2.305,.455,.078,.092);
  sign('回頭找橘色站牌',x,1.837,50.813,2.217,.347,Math.PI,'#115151');
}

export function dispatch(s){
  s.group(...dutyDesk.mount(),()=>{
    const {box,soft,tube,sign,part}=s;
    soft(teal,0,.547,.086,2.065,1.049,.513,.112);
    soft(timber,0,1.074,.095,2.084,.076,.586,.034);
    for(let k=-7;k<=7;k++)box(0x2a7573,k*.127,.484,.345,.043,.742,.016);
    box(ink,0,.553,.361,1.711,.463,.034);
    sign('接駁值班臺',0,.554,.383,1.621,.341,0,deep);
    attendant(s,-.246,.004,-.491,.115,{coat:0x15545d,headset:true,
      hands:[[-.217,1.161,.561],[.263,1.158,.527]]});
    // Channel selector, microphone and an operator copy of the waybill.
    soft(ink,-.719,1.24,.144,.362,.252,.248,.032);
    box(0x83d0be,-.718,1.278,.273,.249,.071,.018);
    for(let k=-1;k<=1;k++)tube(steel,[-.718+k*.091,1.176,.258],[-.718+k*.091,1.176,.304],.024);
    tube(ink,[-.844,1.312,.139],[-.851,1.807,.121],.015);
    box(slate,.696,1.267,.073,.075,.338,.115);
    soft(ink,.681,1.486,.073,.563,.394,.096,.047);
    sign('S   01',.681,1.491,.128,.487,.221,0,deep,orange);
    for(const active of [false,true])part({channel:dutyDesk.id,active},()=>{
      soft(slate,.151,1.302,.217,.712,.381,.056,.031);
      sign(active?'已核對':'行車單',.151,1.341,.252,.656,.209,0,active?'#1c6854':'#f1ead7',active?'#fff3c9':'#283b51');
      for(const a of [-1,0,1])box(active?0x7ee0be:ivory,.151+a*.197,1.183,.254,.134,.043,.02);
    });
  });
}

function mapPanel(s,p){
  const {box,soft,part,tube,sign,art}=s;
  s.group(...p.map.mount(),()=>{
    for(const a of [-.78,.78]){
      box(slate,a,1.295,-.037,.098,2.59,.107);
      tube(slate,[a,2.266,-.037],[a,2.552,.706],.046);
    }
    soft(ink,0,1.468,0,1.798,1.489,.168,.105);
    soft(ivory,0,1.47,.084,1.687,1.328,.04,.068);
    sign(p.name+[' · 轉火車','',' · 轉捷運'][p.i],0,2.021,.111,1.602,.221,0,deep,orange);
    for(const active of [false,true])part({channel:p.map.id,active},()=>{
      // Print the line already used by the ride. Keep the current and
      // following stop legible without opening another panel.
      art(p.id+active,0,1.356,.116,1.591,1.044,0,264,173,(c,w,h)=>{
        c.fillStyle='#f7efda';c.fillRect(-3,-3,w+6,h+6);
        c.scale(w/360,h/236);c.textBaseline='middle';
        c.lineWidth=10;c.strokeStyle='#17736d';
        c.beginPath();c.moveTo(37,39);c.lineTo(37,195);c.stroke();
        shuttleStops.forEach(({name},i)=>{
          const focus=active?(p.i+1)%3:p.i,y=39+i*77;
          const color=i===focus?'#ad4b19':'#173040';
          if(i===focus){
            c.fillStyle='#ffdc8b';c.fillRect(67,y-33,290,65);
          }
          c.fillStyle=color;c.beginPath();c.arc(37,y,19,0,7);c.fill();
          c.font='bold 24px sans-serif';c.fillStyle='#fff';c.fillText(i+1,30,y+1);
          c.fillStyle=color;c.font='bold 39px sans-serif';c.fillText(name,79,y+1,165);
          c.font='bold 27px sans-serif';
          if(i===p.i)c.fillText('本站',265,y,81);
          if(i===focus&&active)c.fillText(p.i===2?'起站':'下站',265,y,81);
        });
      });
    });
    soft(slate,0,1.26,-.104,1.678,.389,.051,.032);
    sign('S  •  教學接駁',0,1.26,-.136,1.552,.266,Math.PI,deep,orange);
  });
}
function pole(s,p){
  const {box,soft,tube,sign,part}=s;
  s.group(...p.pole.mount(),()=>{
    tube(ink,[0,0,0],[0,2.564,0],.075);
    tube(slate,[0,0,0],[0,.096,0],.171);
    soft(gold,0,2.036,0,.451,.774,.115,.204);
    sign('S'+(p.i+1),0,2.101,.064,.384,.269,0,'#de8d1b','#173444');
    soft(ink,0,1.214,0,.432,.647,.2,.061);
    for(const active of [false,true])part({channel:p.pole.id,active},()=>{
      const panel=active?'#0b684f':deep;
      sign(active?'亮燈':'按燈',0,1.378,.111,.359,.169,0,panel,active?'#fff':'#ffcd67');
      const glow=active?0x70dead:gold;
      tube(steel,[0,1.127,.109],[0,1.127,.145],.113);
      tube(glow,[0,1.127,.144],[0,1.127,active?.153:.181],.083);
      tube(glow,[0,1.808,.061],[0,1.808,.099],.095);
    });
    for(const a of [-1,1])box(ivory,a*.019,.716,.082,.023,.278,.032);
  });
}

// Pictogram made of solids, visible even with all lettering removed.
function busTile({box,soft,tube},x,y,z){
  soft(amber,x,y,z,.454,.459,.075,.076);
  soft(ink,x,y+.015,z+.047,.332,.313,.047,.062);
  box(0xbde3e6,x,y+.037,z+.074,.266,.128,.016);
  box(gold,x,y+.132,z+.074,.149,.029,.016);
  for(const u of [-1,1]){
    box(ink,x+u*.112,y-.146,z+.045,.059,.086,.041);
    tube(ivory,[x+u*.099,y-.076,z+.065],[x+u*.099,y-.076,z+.087],.024,.024,7);
  }
}

function bracesAndSigns(s,p){
  const [x,y,z,w,d,r]=canopies[p.i];
  const metal=0xc4d4d6;
  const {box,sign,soft}=s;
  s.group(x,y,z,r,()=>{
    const first=p.i===0,shop=p.i===2,u=shop?-1:1;
    const [a,h,b]=p.map.mount(),panel=(a-x)*u;
    const postZ=(b-z)*u-.037;
    // Map supports carry the forward blade, the sign and the rear band.
    for(const side of [-1,1]){
      const postX=panel+side*.78;
      const dy=h+2.505-y;
      box(slate,postX,dy/2,postZ,.113,-dy,.134);
      if(shop){
        box(metal,postX,.201,.006,.131,.143,d*.982,-.22);
        box(slate,postX,.047,postZ,.156,.309,.183);
        s.tube(metal,[postX,-.23,postZ],[postX,.218,.491],.044);
      }else{
        box(first?ink:0x275645,postX,-.074,0,.136,.133,d-.048);
      }
    }
    if(first){
      for(const [a,b] of braces){
        box(ink,a-x,-1.427,b-z,.096,2.694,.085);
        box(ink,a-x,-.119,0,.128,.136,d-.055);
        s.tube(slate,[a-x,-.694,b-z],[a-x,-.177,.193],.042);
      }
      soft(ink,-2.015,-.268,d/2,.995,.338,.118,.043);
      sign('值班臺',-2.015,-.259,d/2+.069,.898,.253,0,deep);
      box(teal,-1.93,-.384,-.737,2.099,.396,.105);
    }
    for(const side of [-1,1]){
      box(ink,0,-.106,side*(d/2-.082),w-.069,.179,.092);
      if(shop)for(const a of [-1,1]){
        const height=side===1?.616:.242;
        box(metal,a*1.009,height/2-.156,side*(d/2-.082),.052,height,.056);
      }
    }
    box(ink,0,-.107,.284,w-.141,.086,.107);
    if(shop)for(const u of [-1,1])box(slate,panel+u*.78,.098,.284,.075,.463,.077);
    const offset=first?0:.241;
    soft(ink,offset,-.213,d/2,2.351,.404,.123,.059);
    sign('S'+(p.i+1)+'   '+p.name,offset,-.206,d/2+.067,2.283,.312,0,deep,orange);
    box(ink,0,-.219,-d/2+.041,1.936,.354,.102);
    sign('教學接駁',0,-.214,-d/2-.016,1.832,.257,Math.PI,deep,orange);
    busTile(s,first?1.508:-1.169,-.218,d/2-.007);
    for(let k=-1;k<=1;k++){
      const mid=k*w*.3;
      box(ink,mid,-.14,.284,.537,.071,.117);
      box(0xfff5c2,mid,-.18,.284,.463,.021,.083);
    }
  });
}

export function stopFurniture(s,p){
  mapPanel(s,p);
  stopRoof(s,p.i,true);
  bracesAndSigns(s,p);
  pole(s,p);
  if(p.chair){
    const [x,y,z,r]=p.chair.mount();
    seat(s,x,y,z,.924,r);
  }
}
