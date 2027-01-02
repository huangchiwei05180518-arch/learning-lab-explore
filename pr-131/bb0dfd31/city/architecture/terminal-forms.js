// The broad side faces the station square, the low side meets the train.
// A tall glazed gable and a timber soffit open onto the square.
import {shell} from './shell.js';
import {platformEave} from './sites.js';
import {canopyHeight as high,canopyEdge as edge,canopyFeet,platformPosts,ridgeX,sportsPillars} from '../island-station.js';

const pale=0xf9f3de,oak=0xe7a65c,cedar=0xae5a31,steel=0x254352,teal=0x11696c,
  copper=0xcb6f3a,gold=0xffbc44,light=0xffecb9;
const rear=-3.632,wall=9.17;
const point=(x,z,h=0)=>[x,high(x,z)+h,z];
const grid=i=>(i-22)*.47;
const rim=(s,a,b,close)=>{
  const p=h=>point(a,edge(a),h),q=h=>point(b,edge(b),h);
  s.face(0xaabfcd,p(-.102),q(-.102),q(.232),p(.232));
  s.face(0xe7f3f5,p(-.196),q(-.196),q(-.102),p(-.102));
  s.face(steel,p(-.302),q(-.302),q(-.196),p(-.196));
  s.face(gold,p(-.381),q(-.381),q(-.302),p(-.302));
  if(close)s.lit(()=>s.tube(light,p(-.361),q(-.361),.065,.065,5));
};
export function stationVault(s,close){
  const inc=close?1:4;
  const section=x=>close?[rear,-2.53,-.715,1.636,3.513,edge(x)]:[rear,1.636,3.513,edge(x)];
  for(let i=0;i<44;i+=inc){
    const a=grid(i),b=grid(i+inc),l=section(a),r=section(b);
    for(let j=1;j<l.length;j++){
      const p=h=>point(a,l[j-1],h),q=h=>point(a,l[j],h),
        u=h=>point(b,r[j-1],h),v=h=>point(b,r[j],h);
      const glass=close&&j===3&&i>4&&i<39;
      if(glass){
        s.glassFace(0x77b4c5,p(.162),q(.162),v(.162),u(.162));
        s.face(steel,p(-.197),u(-.197),u(.207),p(.207));
        s.face(steel,v(-.197),q(-.197),q(.207),v(.207));
        if(i===5||i===38){
          const [e,f]=i===5?[q,p]:[u,v];
          s.face(steel,e(-.197),f(-.197),f(.207),e(.207));
        }
      }else{
        s.face(i%(close?4:8)===0?0x94a9b7:0xc2cfd4,p(.202),q(.202),v(.202),u(.202));
        if(close||j===l.length-1)
          s.face(i%(close?4:8)===0?0xc37338:0xf4b271,p(-.175),u(-.175),v(-.175),q(-.175));
      }
      if(close){
        if(i%2===0)s.tube(0x798f9f,p(.224),q(.224),.037,.037,4);
        if(i%2===0||j===l.length-1)s.tube(glass?steel:cedar,p(-.216),q(-.216),.068,.068,5);
        if(i%6===1&&j!==3)s.tube(light,p(-.188),q(-.188),.024,.024,4);
      }
      if(i===0)s.face(pale,p(-.19),q(-.19),q(.21),p(.21));
      if(i+inc===44)s.face(pale,v(-.19),u(-.19),u(.21),v(.21));
    }
    rim(s,a,b,close);
    const p=h=>point(a,rear,h),q=h=>point(b,rear,h);
    s.face(steel,q(-.22),p(-.22),p(.207),q(.207));
    // A glass wall over the doors gives a view across the entire hall.
    if(b<=-wall||a>=wall)continue;
    const start=Math.max(a,-wall),end=Math.min(b,wall);
    for(const dir of [-1,1]){
      const z=dir>0?3.513:-2.53;
      const l=dir>0?start:end,r=dir>0?end:start;
      const pane=close?s.glassFace:s.face;
      pane(close?0x6ba8b7:0x296574,[l,3.238,z],[r,3.238,z],point(r,z,-.15),point(l,z,-.15));
      if(close){
        if(!(i%2))s.tube(steel,[start,3.221,z],point(start,z,-.173),.066,.066,5);
        s.tube(steel,point(start,z,-.291),point(end,z,-.291),.109,.109,5);
      }
    }
  }
  // A thin folded metal cap protects the ridge. The only interruption
  // is the daylight strip. Flat vertical ribs carry the glazed gable.
  for(const [a,b] of close?[[rear,-.715],[1.636,edge(ridgeX)]]:[[rear,edge(ridgeX)]]){
    s.tube(0x6b7c90,point(ridgeX,a,.225),point(ridgeX,b,.225),.094,.094,4);
  }
  const gable=3.593;
  for(const [a,b] of [[-9.13,-4.7],[-4.7,0],[0,ridgeX],[ridgeX,5.64],[5.64,9.13]]){
    const u=(a+b)/2;
    s.tube(steel,[a,3.349,gable],point(u,gable,-.359),.074,.047,5);
    s.tube(steel,[b,3.349,gable],point(u,gable,-.359),.074,.047,5);
    if(close){
      const h=high(u,gable);
      s.tube(0xffcf88,[u,h-.541,gable+.068],[u,h-.541,gable+.165],.143,.105,8);
      s.tube(0xd79c63,[a,3.443,gable+.046],[b,3.443,gable+.046],.064,.064,5);
    }
  }
  if(close){
    // Subdivide the two soffits at the crease. Timber outriggers converge
    // on the cantilever, with inlaid light strips between adjacent rafters.
    for(const u of [-8.46,-5.64,-2.82,0,ridgeX,5.64,8.46]){
      const x=u+(ridgeX-u)*.31;
      s.tube(0x824324,point(u,3.54,-.312),point(x,edge(x)-.101,-.321),.125,.054,6);
      s.lit(()=>s.tube(0xffe9ac,point(u,3.54,-.413),point(x,edge(x)-.101,-.36),.049,.038,5));
    }
  }
  // The high windows end at the hall corners, under the overhang.
  const bays=[-2.53,-.715,1.636,3.513];
  for(const dir of [-1,1]){
    const u=wall*dir;
    for(let i=1;i<bays.length;i++){
      const l=dir>0?bays[i]:bays[i-1],r=dir>0?bays[i-1]:bays[i];
      const pane=close?s.glassFace:s.face;
      pane(close?0x78b9be:0x296574,[u,3.211,l],[u,3.211,r],point(u,r,-.158),point(u,l,-.158));
      if(close){
        s.tube(steel,[u,3.147,l],point(u,l,-.177),.069,.069,6);
        s.tube(teal,point(u,l,-.249),point(u,r,-.249),.147,.147,5);
      }
    }
    if(close){
      const z=dir>0?bays[0]:bays.at(-1);
      s.tube(steel,[u,3.147,z],point(u,z,-.177),.069,.069,6);
    }
  }
  // Stay inside the old footings. All forks start above head height.
  for(const [x,z] of canopyFeet){
    const y=high(x,z)-1.464;
    s.tube(pale,[x,.114,z],[x,y,z],.168,.128,close?8:5);
    if(close)s.tube(steel,[x,.115,z],[x,.591,z],.183,.165,6);
    for(const d of [-1,1]){
      const u=x+1.17*d;
      s.tube(pale,[x,y-.729,z],point(u,3.516,-.28),.144,.109,close?7:5);
    }
    if(close){
      const u=Math.sign(x)*(Math.abs(x)<6?4.7:9.2);
      s.tube(oak,[x,y-1.052,z],point(u,edge(u)-.07,-.288),.149,.114,7);
      s.tube(steel,[x,y-1.333,z],point(u,edge(u)-.07,-.288),.068,.056,5);
    }
  }
}

// A folded V over the platform drains to the row of existing columns.
// The open edge towards the tracks stays above the coach and boarding gap.
export function platformCover(s,close){
  const {start,bays,pitch,sections}=platformEave;
  const deck=(a,b,c,d)=>{
    const point=(x,y,z)=>[x,y,z];
    for(let j=1;j<sections.length;j++){
      const [l,y]=sections[j-1],[r,h]=sections[j];
      const lo=z=>point(a,y+z,l),ro=z=>point(b,y+z,l),
        li=z=>point(a,h+z,r),ri=z=>point(b,h+z,r);
      const tint=c?0x216b70:0x25797b;
      s.face(tint,lo(0),li(0),ri(0),ro(0));
      s.face(d?oak:0xeec890,lo(-.142),ro(-.142),ri(-.142),li(-.142));
      if(j===1)s.face(pale,ro(-.177),lo(-.177),lo(.013),ro(.013));
      else s.face(steel,li(-.142),ri(-.142),ri(0),li(0));
      if(close){
        s.tube(steel,lo(-.173),li(-.173),.057,.057,5);
        s.tube(0x9cc3bc,lo(.008),li(.008),.034,.034,4);
      }
      if(a===start)s.face(pale,lo(-.142),li(-.142),li(0),lo(0));
      if(b===start+bays*pitch)s.face(pale,ri(-.142),ro(-.142),ro(0),ri(0));
    }
  };
  // At street distances all panels have the same finish. Keep both
  // folds and the two end caps without partitioning a flat run.
  const stride=close?1:bays;
  for(let i=0;i<bays;i+=stride)deck(start+i*pitch,start+(i+stride)*pitch,i%2,i%3);
  for(const u of platformPosts){
    s.box(pale,u,1.993,-3.223,.201,3.902,.201);
    if(close){
      s.box(teal,u,.65,-3.223,.226,1.177,.224);
      s.tube(steel,[u,2.721,-3.218],[u,3.706,-4.262],.09,.081,6);
      s.tube(steel,[u,3.706,-4.262],[u,4.12,-6.744],.096,.073,6);
      s.tube(copper,[u,2.831,-3.218],[u,3.92,-5.902],.064,.044,5);
    }else s.tube(steel,[u,3.167,-3.218],[u,4.12,-6.744],.104,.073,4);
  }
  if(close){
    s.box(light,-13.977,3.825,-5.131,45.796,.036,.099);
    s.lit(()=>s.box(0xffd788,-13.977,3.789,-5.131,45.8,.046,.136));
  }
}

// At the arena, keep the boarding side completely open. The same folded
// section spans the full queue, supported only on the existing four pads.
// Daylight enters between the two shaded wings directly above the queue.
export function branchCover(s,site,close){
  const {railX:x,stopZ:z,sportsPlatform:[,,lo,hi]}=site;
  const profile=[[1.624,3.827],[2.453,3.673],[3.638,3.537],[4.774,3.424],[5.219,3.684]];
  function p(i,d,drop=0){const [u,y]=profile[i];return [x+u,y-drop,d];}
  // The entrance and track side share a thin gold flashing over the
  // dark, forked ribs. The glazing has no opaque backing at close range.
  for(let i=0;i<4;i++){
    const a=(d,h)=>p(i,d,h),b=(d,h)=>p(i+1,d,h);
    if(i===1&&close)s.glassFace(0x7ecfd9,a(lo),a(hi),b(hi),b(lo));
    else{
      s.face([0x17566c,0x9ed2d6,0x33777a,0xe2a645][i],a(lo),a(hi),b(hi),b(lo));
      s.face(i===3?0xefa744:0xd38d54,a(lo,.112),b(lo,.112),b(hi,.112),a(hi,.112));
    }
    for(const [u,v] of [[lo,1],[hi,-1]]){
      const [L,R]=v===1?[b,a]:[a,b];
      s.face(pale,L(u,.182),R(u,.182),R(u),L(u));
      if(close)s.tube(steel,a(u,.196),b(u,.196),.039,.039,5);
    }
  }
  for(const i of [0,4]){
    const [a,b]=i===0?[lo,hi]:[hi,lo];
    s.face(teal,p(i,a,.174),p(i,b,.174),p(i,b),p(i,a));
    if(close)s.tube(gold,p(i,lo,.176),p(i,hi,.176),.037,.037,6);
    else s.face(gold,p(i,a,.213),p(i,b,.213),p(i,b,.174),p(i,a,.174));
  }
  for(const i of [1,2,3]){
    if(close){
      s.tube(steel,p(i,lo,.077),p(i,hi,.077),.081,.081,6);
      s.tube(0x97bdbb,p(i,lo,-.014),p(i,hi,-.014),.032,.032,5);
      if(i===2)s.lit(()=>s.tube(light,p(i,lo,.171),p(i,hi,.171),.046,.046,5));
    }
  }
  for(const [u,v] of sportsPillars){
    s.tube(teal,[u,.116,v],[u,3.326,v],.104,.091,close?10:5);
    s.tube(pale,[u,.126,v],[u,.718,v],.127,.114,close?10:5);
    // In the street model, meet the folded soffit directly. Close up
    // the separate ribs carry the same braces just below it.
    s.tube(pale,[u,2.241,v],p(1,v,close ? .155 : .075),.118,.058,6);
    s.tube(pale,[u,2.451,v],p(4,v,close ? .137 : .083),.101,.066,6);
    if(close){
      s.tube(copper,[u,2.127,v],[u,2.238,v],.141,.134,8);
      for(const side of [-1,1]){
        const end=v+side*.936;
        s.tube(pale,[u,2.567,v],p(2,end,.124),.085,.046,5);
      }
      for(let i=0;i<4;i++)s.tube(steel,p(i,v,.153),p(i+1,v,.153),.065,.065,5);
    }else{
      for(let i=0;i<4;i++)s.face(steel,p(i,v-.065,.112),p(i+1,v-.065,.112),
        p(i+1,v+.065,.163),p(i,v+.065,.163));
    }
  }
  if(close){
    for(let i=1;i<14;i++){
      const v=lo+(hi-lo)*i/14;
      s.tube(0x537d88,p(1,v,.022),p(2,v,.022),.031,.031,5);
      for(const k of [0,2])s.tube(0xa96032,p(k,v,.137),p(k+1,v,.137),.039,.039,4);
    }
  }
}

export const clockPoint=[0,6.136,4.33];
export function dial(s,x,y,z,r,detail){
  const arm=(c,d,w,h,t)=>s.tube(c,[x,y,z+d*r],[x,y,z+w*r],h*r,h*r,t);
  const n=detail?32:12;
  arm(steel,-.19,.05,1,n);
  if(detail)arm(gold,.045,.1,.915,n);
  arm(0xfff5d6,detail?.098:.04,.12,.847,n);
  // A distant static dial only gets quarter marks. Movable hands belong
  // to the live station so they cannot show a stale cached minute.
  for(let i=0;i<12;i+=detail?1:3){
    const a=i*Math.PI/6;
    s.box(steel,x+.718*r*Math.sin(a),y+.718*r*Math.cos(a),z+.138*r,
      (i%3?.036:.073)*r,(i%3?.107:.162)*r,.022*r,0,0,-a);
  }
  if(detail)arm(copper,.16,.255,.073,10);
}

export function terminalProfile(builder,site){
  builder.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    stationVault(s,false);platformCover(s,false);branchCover(s,site,false);
    s.box(0xe3d6b6,0,.052,.478,18.49,.104,6.21);
    s.box(0x1e5665,0,1.664,-2.536,18.39,3.243,.138);
    for(const side of [-1,1]){
      s.box(0x396571,5.9*side,1.654,3.533,6.708,3.22,.166);
      s.box(0x23525b,9.096*side,1.652,.49,.184,3.201,6.124);
      for(let i=0;i<7;i+=2)s.box(oak,side*(5.63+i*.522),1.76,3.69,.244,3.427,.226);
      s.box(teal,side*3.659,1.76,3.694,1.915,3.427,.222);
      s.box(steel,side*.543,5.309,4.236,.087,3.321,.14);
    }
    s.box(steel,0,3.985,4.19,6.434,1.498,.179);
    s.box(gold,0,.121,.78,.403,.026,8.85);
    dial(s,...clockPoint,.94,false);
    s.finish();
  });
}
