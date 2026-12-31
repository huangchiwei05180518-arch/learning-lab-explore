import {terminalSheet} from './architecture/terminal-batches.js';
import {homeDeck} from './architecture/department-plan.js';
import {northWalls,rearWallRuns,northPassages,rear,foodGate} from './architecture/annex-plan.js';
// One continuous mall. All fixtures and floor plates are in island coordinates.
import {arcadeOrders,mosaic} from './architecture/arcade.js';
import {mall} from './architecture/sites.js';
import {mallRoomWalls,mallPassageWalls,mallRooms,rearDoorLimits,rearDoorZ,passage} from './mall-layout.js';
import {cinemaStair,stairTreads,belt} from './mall-stairs.js';
import {southDeck,mezzanine,deckRails,lift,liftWalls} from './architecture/mall-plan.js';
import * as frontage from './architecture/street-forms.js';
import {studio} from './architecture/studio.js';
import {floor,hangingLight,rampSign} from './architecture/finishes.js';

const gold=0xeab573,brass=0xb67c46,ivory=0xe9e0cc,ink=0x253445,stone=0xbcb5a4,
  pine=0x216962,slate=0x385b64,aubergine=0x523853,light=0xffedb5;
// A tab can have the previous street module in memory before the mall
// is first requested. Its fixed strip lights match the old canopy depth.
const {marketDome,colonnade,shadeReach=()=>1.389}=frontage;
const {level,top,bottom}=cinemaStair;
const half=Math.PI/2;
export function slab(s,c,[l,r,n,f],y,h){
  s.box(c,(l+r)/2,y+h/2,(n+f)/2,r-l,h,f-n);
}

// Floor art has a different aspect ratio from the narrow labels. Keep
// each large plate tightly cropped, at its native resolution and on the
// ground even when the visitor hides writing. One quad per zone.
export function mallFloor(list,key,bounds,y,base,grout,shadows,grid){
  const s=studio(list);
  s.part({surface:true},()=>floor(s,key,bounds,y,base,grout,shadows,grid,32));
  s.finish();
}

// One transom below the awning, with the exit and the atrium on opposite
// faces. Keep the exit readable when leaving slightly off the centreline.
export const lobbyExit={inset:-.43,y:2.231,width:.916,height:.238};

function facade(s){
  const {box,sign,soft,tube,group}=s;
  // Shared cornice, stone bands and public street canopy. The openings
  // below line up with the original three shop fronts and both side arcades.
  marketDome(s,true);
  colonnade(s,true);
  box(0xa08f75,1.85,5.745,38.008,19.05,.31,.201);
  box(ivory,1.85,5.622,38.172,19.114,.19,.168);
  box(0x293c48,-11.004,2.681,38.011,10.891,.171,.634);
  box(gold,-11.004,2.613,38.348,10.891,.076,.059);
  for(const room of mallRooms){
    const {x,w,front,id,color}=room;
    const sideWidth=w/2-.94;
    for(const a of [-1,1]){
      const cx=x+a*(.94+sideWidth/2);
      box(ink,cx,.234,front,sideWidth,.306,.213);
      box(gold,cx,.405,front,sideWidth,.031,.233);
      s.pane(cx,1.345,front,sideWidth,1.907);
      // A two-tone safety inlay stays in view at arm's length. Keep
      // letters off the glazing and the actual street visible above it.
      box(pine,cx,1.627,front,sideWidth-.055,.022,.018);
      box(ivory,cx,1.65,front,sideWidth-.055,.011,.018);
      for(const f of [-.375,-.125,.125,.375]){
        box(gold,cx+f*sideWidth,1.632,front,.052,.052,.023,0,0,Math.PI/4);
      }
      box(ink,cx,2.178,front+.033,sideWidth,.057,.095);
      // Clear display openings with recessed jambs. Full-height panes are
      // bounded by the same sill rectangles as the pedestrian collision.
      for(const t of [-.487,0,.487])box(0x29494a,cx+t*sideWidth,1.456,front,.069,2.164,.159);
      box(stone,x+a*(w/2-.143),1.365,front+.052,.29,2.607,.313);
      box(ink,x+a*.992,1.34,front+.04,.113,2.592,.285);
      box(gold,x+a*.998,1.32,front+.195,.035,2.365,.038);
    }
    box(ink,x,2.429,front,w,.267,.311);
    const canopy=2.029,reach=shadeReach(room);
    box(id==='cinema'?pine:color,x,id==='shopping-centre'?2.518:2.455,front+(reach-.231)/2,canopy,.145,reach+.231);
    box(0xfce1a1,x,2.455,front+reach,canopy+.013,.058,.034);
    // Give each doorway a separate inward face backed by an opaque
    // plate. Reuse the same atlas tile. Clear the canopy on the inside.
    // The cinema's mezzanine soffit is lower than the atrium.
    const lobby=id==='shopping-centre';
    const board=front-(lobby?lobbyExit.inset:.286),y=lobby?lobbyExit.y:id==='cinema'?2.18:2.396;
    box(ink,x,lobby?y+.02:y,board+.053,1.72,lobby?.39:.337,.087);
    sign('出口 ↑',x,y,board,lobby?lobbyExit.width:1.063,lobby?lobbyExit.height:.286,Math.PI,'#185c54');
    for(const a of [-1,1])box(gold,x+a*.677,y,board+.004,.163,.026,.024);
    if(id==='shopping-centre'){
      s.part({streetSign:true},()=>{
        soft(pine,x,3.209,38.159,3.535,.766,.24,.104);
        sign('購 物 中 心',x,3.204,38.283,2.842,.448,0,'#185c54');
        sign('1F  中庭',x,2.297,board+.101,1.503,.272,0,'#185c54');
        for(const a of [-1,1])tube(gold,[x+a*1.523,3.008,38.302],[x+a*1.523,3.407,38.302],.037);
      });
    }else if(id==='cinema'){
      s.part({streetSign:true},()=>{
        soft(pine,x,2.428,southDeck[3]+.301,2.438,.456,.119,.063);
        sign('商 場   南 口',x,2.428,southDeck[3]+.365,1.977,.334,0,'#185c54');
      });
    }else{
      s.part({streetSign:true},()=>{
        rampSign(s,'服 飾 店',x,2.407,southDeck[3]+.326,2.234,0,'#8f402c');
      });
    }
  }
  // The centre and the cinema share the same deep cornice.
  for(let i=4;i<12;i++){
    const x=-15.117+i*2.281;
    box(0x665d4d,x,5.581,38.31,1.944,.091,.271);
    for(const a of [-1,1])box(light,x+a*.578,5.529,38.331,.106,.017,.131);
  }
  // High clerestory across the arcade. The opaque cinema is set back from it.
  for(let i=9;i<11;i++){
    const x=-15.92+i*.991;
    if(mall.vaults.some(([l,r])=>x>=l&&x<=r)){
      s.pane(x,4.126,37.916,.991,2.849);
    }else box(i%3===1?0x41717b:slate,x,4.126,37.916,.985,2.849,.113);
    box(brass,x-.478,4.126,38.102,.058,2.858,.261);
    box(0x739494,x,4.794,37.995,.912,.049,.031);
  }
  box(ivory,11.249,4.178,33.773,.155,3.533,8.13);
  for(let j=0;j<6;j++)box(stone,11.347,4.112,30.236+j*1.373,.058,3.38,.044);
  for(const [l,r] of rearWallRuns)box(stone,(l+r)/2,4.143,29.792,r-l,3.51,.19);
  for(let i=0;i<18;i++){
    if(northPassages.some(([l,r])=>-15.586+i*1.534>=l-.694&&-15.586+i*1.534<=r+.694))continue;
    box(ink,-15.586+i*1.534,4.337,29.648,1.378,1.168,.092);
    box(0x518089,-15.586+i*1.534,4.337,29.584,1.251,1.065,.036);
  }
  for(const x of [-16.288,-7.752,-5.55,1.484,4.894,11.167]){
    if(northPassages.some(([l,r])=>x>l-.17&&x<r+.17))continue;
    box(0xa89b84,x,2.847,29.656,.226,5.613,.202);
    tube(ink,[x,.245,29.501],[x,5.797,29.501],.061);
  }
  for(const [l,r] of rearWallRuns)for(const h of [.307,2.576,2.725])box(h<1?slate:pine,(l+r)/2,h,29.686,r-l,.137,.181);
  for(const x of [-10.576,-2.762,5.092]){
    for(let i=0;i<7;i++)box(0xb8ab94,x+i*.279,1.523,29.626,.155,1.5,.091);
  }
  s.part({streetSign:true},()=>{
    group(-12,0,29.53,Math.PI,()=>sign('購物中心',0,2.498,.05,2.584,.422,0,'#21514b'));
  });
}

function arcade(s){
  const {box,tube,sign}=s;
  slab(s,stone,passage,-.026,.114);
  s.part({},()=>arcadeOrders(s));
  for(const wall of northWalls)slab(s,ivory,wall,0,2.457);
  for(const wall of mallPassageWalls)slab(s,ivory,wall,0,2.447);
  for(const r of mallRooms){
    const [l,rgt]=rearDoorLimits(r),cx=(l+rgt)/2;
    const walls=mallRoomWalls(r);
    // The west bookshop display has a stone sill and a real opening
    // in colonnade(). Its pedestrian wall rectangle stays unchanged.
    for(const i of [0,1,4,5]){
      if(i===0&&r.id==='shopping-centre')continue;
      slab(s,ivory,walls[i],0,i<2?2.54:2.424);
    }
    const header=r.id==='cinema'?3.246:2.32;
    for(const edge of [l-.065,rgt+.065]){
      box(r.color,edge,header/2+.1,rearDoorZ,.125,header+.044,.342);
      box(gold,edge,header/2+.1,rearDoorZ-.184,.033,header-.103,.023);
    }
    box(r.color,cx,header,rearDoorZ,rgt-l+.25,.246,.318);
    box(r.color,cx,.112,32.13,rgt-l+.1,.032,.139);
    if(r.id!=='cinema'){
      const title=r.id==='clothing-shop'?'服飾店':'購物中心';
      // The arcade arch starts in front of the lintel. Suspend the name
      // behind it to clear the sight line back into the atrium.
      const books=r.id==='shopping-centre';
      rampSign(s,title,cx,2.105,33.402,1.525,Math.PI,books?'#205c55':'#99492e');
      for(const dx of [-.681,.681])tube(brass,[cx+dx,2.289,33.402],[cx+dx,books?5.56:2.433,33.402],.022);
    }
    if(r.id==='shopping-centre'){
      // On the other side the two onward routes share a support.
      box(brass,cx,2.411,33.481,2.012,.303,.061);
      sign('1F   咖啡吧   ↗',cx,2.41,33.517,1.949,.247,0,'#51402e');
    }

  }
  for(let i=0;i<5;i++){
    const x=-15.387+i*1.985;
    box(0xb5a585,x,1.22,29.94,.095,2.271,.069);
    // Mount strip lights on the solid edge of the glazed balcony.
    box(light,x,2.338,x>homeDeck[0]?31.884:31.096,1.475,.054,.133);
  }
  for(const [x,w] of [[-6.659,1.905],[3.197,3.013]]){
    box(stone,x,.052,34.937,w,.083,5.015);
    if(x<0)box(0xbda175,x,.098,34.623,.067,.027,4.35);
    rampSign(s,x<0?'中庭 ←':'1F  咖啡吧',x,2.197,32.455,1.562,Math.PI,'#614432');
  }
  for(const [x,label] of [[-12,'← 書店   中庭   電梯 →'],[-6.571,'← 中庭    1F 咖啡吧 →']]){
    rampSign(s,label,x,1.667,29.986,2.923);
  }
  for(const [a,b] of northPassages){
    const x=(a+b)/2;
    const dining=a===foodGate[0];
    rampSign(s,dining?'↑  國際美食街':'↑  服飾街  ・  北口',x,2.828,29.224,Math.min(b-a-.195,1.902),0,'#793443');
    rampSign(s,'中庭  ↑  咖啡吧',x,2.828,29.077,Math.min(b-a-.195,1.902),Math.PI,'#275453');
    s.part({streetSign:true},()=>rampSign(s,dining?'商場  ・  美食街':'商場北口  ・  服飾街',x,4.105,rear-.069,b-a-.109,Math.PI,'#384b51'));
    rampSign(s,'←  校園步道',x,2.648,rear+.26,1.458,0,'#28544e');
    for(const d of [-1,1]){
      const q=x+d*Math.min((b-a)*.395,.871);
      tube(brass,[q,2.98,29.151],[q,6.117,29.151],.028);
      tube(brass,[x+d*.56,2.82,rear+.26],[x+d*.56,5.724,rear+.26],.021);
    }
  }
  for(const z of [33.4,35.527])tube(light,[-6.67,2.318,z],[-6.67,2.357,z],.235);
}
function balcony(s){
  const {box,tube}=s;
  for(const rect of mezzanine)if(rect!==homeDeck)slab(s,0xbfae95,rect,level-.16,.16);
  for(const [l,r,n,f] of deckRails){
    const w=r-l,d=f-n;
    slab(s,0x3c5354,[l,r,n,f],level,.148);
    slab(s,brass,[l,r,n,f],level+1.005,.087);
    const count=Math.ceil(Math.max(w,d)/.641);
    for(let i=0;i<=count;i++){
      const x=w>d?l+w*i/count:(l+r)/2,z=w>d?(n+f)/2:n+d*i/count;
      tube(ink,[x,level+.105,z],[x,level+1.018,z],.027,.027,6);
    }
  }
  // Balcony route starts at the accessible lift and ends at the stair landing.
  box(0x8e573f,-8.735,2.559,31.36,4.56,.018,.117);
  box(0x8e573f,-10.972,2.56,32.517,.112,.018,2.394);
  box(0x8e573f,-6.554,2.558,34.236,.124,.018,5.799);
  box(0x8e573f,-4.384,2.558,37.103,4.443,.018,.128);
  rampSign(s,'←  童書・閱讀咖啡席',-10.849,5.213,31.997,2.258,0,'#254852');
  rampSign(s,'影廳  ↑',-6.529,4.811,32.866,1.406,Math.PI,'#513458');
  rampSign(s,'←  影廳',-6.442,4.823,37.653,1.326,Math.PI,'#513458');
  rampSign(s,'← 電梯  影城 →',-6.617,5.215,31.997,1.628);
  // One compact direction above each flight, readable both a few steps
  // below and at the comb plate on the top landing.
  for(const [x,label] of [[-4.018,'← 影廳'],[(belt.left+belt.right)/2,'售票 →']]){
    box(brass,x,4.586,37.668,.792,.307,.053);
    s.sign(label,x,4.586,37.637,.733,.257,Math.PI,'#52355c');
  }
}
// A single moving mesh for the whole flight. At each pitch the lower
// step emerges flush with the comb while the last disappears under the sill.
function escalator(s){
  const {box,tube,part}=s;
  const {tread,riser,left:l,right:r}=belt,w=r-l,c=(r+l)/2;
  const run=top-bottom,span=Math.hypot(run,level),tilt=-Math.atan2(level,run);
  const plate=(near,far,y)=>{
    box(ink,c,y-.092,(near+far)/2,w-.094,.18,far-near);
    box(0x8ba3aa,c,y-.017,(near+far)/2,w-.095,.031,far-near);
    box(0xf8c655,c,y-.009,near+.017,w-.094,.028,.031);
  };
  plate(top-tread,top,level);
  part({motion:'escalator'},()=>{
    for(const q of stairTreads)plate(q.near,q.far,q.y);
  });
  for(const x of [l,r]){
    // A dark rubber handrail above a warm brass edge and a lit skirt.
    box(slate,x,level/2+.356,(bottom+top)/2,.079,1.046,span,tilt);
    box(brass,x,level/2+.713,(bottom+top)/2,.084,.066,span,tilt);
    tube(ink,[x,.936,bottom],[x,level+.936,top],.058,.058,10);
    for(const [z,h,d] of [[bottom,0,-1],[top,level,1]]){
      tube(ink,[x,h+.936,z],[x,h+.838,z+d*.102],.057);
      tube(ink,[x,h+.838,z+d*.102],[x,h+.38,z+d*.102],.057);
      box(slate,x,h+.438,z,.088,.876,.153);
      box(light,x,h+.63,z+d*.081,.065,.071,.03);
    }
    tube(0x8ae2d1,[x,.232,bottom],[x,level+.232,top],.051);
  }
  for(const [z,h,d] of [[bottom,0,-1],[top,level,1]]){
    box(0x456176,c,h+.058,z+d*.157,w-.05,.029,.314);
    for(const k of [-1,1])box(0xc3fff2,c+k*.076,h+.078,z+d*.145,.214,.012,.039,0,d*k*.624);
  }
}
function stairs(s){
  const {box,tube}=s;
  const {left,right}=cinemaStair;
  escalator(s);
  for(const {near,far,y} of stairTreads){
    slab(s,0x4c344a,[left,right,near,far],0,y-.026);
    slab(s,0x966252,[left,right,near,far],y-.027,.027);
    box(gold,(left+right)/2,y-.018,near,right-left-.006,.026,.038);
    for(const x of [left+.176,right-.176])box(light,x,y-.071,near-.004,.121,.026,.041);
  }
  for(const x of [right]){
    for(let i=0;i<15;i+=2){
      const {near,y}=stairTreads[i];
      tube(ink,[x,y,near+.036],[x,y+.926,near+.036],.033);
    }
    tube(brass,[x,.986,bottom],[x,3.549,top],.051);
    tube(ink,[x,.537,bottom],[x,3.104,top],.022);
  }
  box(aubergine,-2.89,1.37,34.81,.11,2.663,3.737);
  // Face the arrival in the arcade, then read the two signs across the
  // slope. A lintel at the old wall plane was inside the portrait camera.
  rampSign(s,'2F 影城  →',-5.717,2.23,31.164,1.62,-half,'#533559');
  // Hang both directions at the first riser so the deck and side wall
  // don't mask the 2 from the original map entrance.
  const barZ=bottom+.025,barY=2.53;
  rampSign(s,'2F 影城',-3.841,barY,barZ,1.09,Math.PI,'#533559');
  for(const x of [-5.277,-4.422,-3.328])tube(brass,[x,barY+.161,barZ],[x,5.43,barZ],.022);
  box(brass,-4.299,barY+.206,barZ,2.045,.038,.046);
  rampSign(s,'電扶梯',-4.873,barY,barZ,.857,Math.PI,'#195853');
  rampSign(s,'↓   1F  商場',-3.811,3.641,32.786,1.667,0,'#533559');
}
function elevator(s){
  const {box,tube,part,sign}=s;
  for(const rect of liftWalls)slab(s,slate,rect,0,5.472);
  for(const z of [32.819,34.45])for(const x of [-10.179,-8.428]){
    tube(brass,[x,.066,z],[x,5.644,z],.057);
  }
  for(const h of [0,level]){
    rampSign(s,(h?'2F':'1F')+'   電梯',-10.242,2.215+h,33.641,1.416,-half);
    // Face the car, not the hallway. A separate landing plate for each
    // floor comes into view only as the corresponding doorway aligns.
    box(ink,-10.056,h+2.134,33.635,.073,.234,.872);
    sign(h?'2F  影城':'1F  中庭',-10.014,h+2.134,33.635,.722,.181,half,'#142f3b','#ffe5a3');
    for(const dz of [-.395,.395])box(gold,-10.016,h+2.134,33.635+dz,.031,.169,.024);
    box(ink,-10.206,.964+h,34.391,.083,.463,.216);
    tube(light,[-10.246,1.064+h,34.39],[-10.279,1.064+h,34.39],.043);
    // The inactive landing remains closed even when the other floor is occupied.
    part({channel:'upperLift',active:!h},()=>{
      for(const a of [-1,1])box(0x789096,-10.13,1.115+h,33.635+a*.315,.078,2.084,.61);
    });
  }
  part({motion:'cab'},()=>{
    slab(s,ink,lift,0,.088);
    slab(s,0xcbb28b,[-10.063,-8.396,32.82,34.43],.084,.016);
    box(0xc1bdac,-8.489,1.159,33.635,.111,2.294,1.63);
    // Ceiling, ribs and lighting move with the car. From the first
    // person view the central lamp recedes towards the landing plate.
    box(ink,-9.337,2.302,33.63,1.52,.044,1.388);
    box(light,-9.337,2.268,33.63,1.31,.025,.699);
    for(const a of [-1,1]){
      box(brass,-9.338,2.264,33.63+a*.389,1.34,.036,.043);
      box(slate,-9.337,2.266,33.63+a*.564,1.492,.024,.284);
    }
    for(const x of [-9.993,-9.739,-9.144,-8.676])
      box(ink,x,2.24,33.63,.049,.036,1.388);
    box(ink,-8.573,1.346,33.668,.08,.644,.321);
    for(const h of [1.178,1.503]){
      tube(gold,[-8.608,h,33.651],[-8.638,h,33.651],.091,.091,12);
    }
    for(const z of [32.934,34.361])tube(brass,[-10.07,.962,z],[-8.553,.962,z],.039);
    sign('2',-8.646,1.501,33.651,.12,.12,-half);
    sign('1',-8.646,1.178,33.651,.12,.12,-half);
  });
}
export function buildMall(list){
  // Square compass artwork stays out of the narrow strips used for lettering.
  const paving=studio(list);
  mosaic(paving);paving.finish(terminalSheet);
  const s=studio(list,0,0,0,36);
  facade(s);arcade(s);balcony(s);stairs(s);elevator(s);
  s.finish(terminalSheet);
}
