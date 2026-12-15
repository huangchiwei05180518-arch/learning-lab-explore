// The island terminal. All lengths are in stationSite's plan frame.
import {stationSite as site} from './sites.js';
import {studio} from './studio.js';
import {workPoints} from './transport-studio.js';
import {attendant} from './people.js';
import {ticketDesk,ticketMachine,gates,canopyFeet,platformPosts,stationPanels,waitingSeats,outsidePlants,squareLights,sportsPillars} from '../island-station.js';
import {islandPlatforms,railFrame,waitZ,islandBoardingAt} from '../station-line.js';
import {inSight} from './fixtures.js';
import {islandCoach} from './station-coach.js';

const white=0xf9f6e6,sand=0xe8ddbb,stone=0xb5c2b3,teal=0x09686a,sea=0x359d96,
  ink=0x163741,metal=0x465a62,wood=0xa9613a,oak=0xd69559,gold=0xffbf38,glow=0xffecab;
const blue='#113846',warm='#fff5d4',yellow='#ffcb47',half=Math.PI/2;
const slots=[ticketDesk,ticketMachine,...gates];
export const duty=[...slots.flatMap(item=>item.ports),...islandPlatforms.flatMap(({z,id})=>{
  const port=(name,h,d)=>{
    const [u,v]=railFrame(z,d);
    return [id+name,u,h,v];
  };
  return [port('-platform',.11,waitZ-site.track),port('-dispatch',2.7,-3.32-site.track),port('-door',.13,1.16)];
})];
const controls=[
  [ticketDesk,'查月台','看路線圖'],[ticketMachine,'列印車票','收好車票'],[gates[0],'刷票看箭頭','重設驗票口']
];
export function fixtureAt(place){
  const p=site.locate(place);
  if(p.z>5.26&&p.z<=21.64&&p.x>=-7&&p.x<11.16)return ['toShuttle','往接駁站'];
  for(const [item,...copy] of controls){
    if(item.within(p.x,p.z,[-1.32,1.36,.52,2.653])&&inSight(p,item.position,.51))return [item.id,...copy];
  }
}
const stopX=site.railX+waitZ-site.track;
const sportsWalk=site.route({
  id:'island-sports',clearance:.048,
  near:({x,z})=>[site.sportsPlatform,site.northWalk].some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b),
  via:[[stopX,site.stopZ-6],[stopX,site.stopZ-2]],
  stops:[['走到體育館站月台',stopX,site.stopZ,half,.044],['出站去體育館',stopX,site.stopZ-12.315,half,.062]],
  freeStep:(p,i)=>islandBoardingAt(p.x,p.z)?.id==='island-sports'?1:i
});
export const walks=[site.route({
  id:'island-station',clearance:.055,
  near:({x,z})=>site.zones.some(([l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s)&&z>=-6.35,
  via:[[0,5.73],[0,3.53],[0,2.05],[-2.26,2.13],[-5.7,1.824],[2.15,1.68],[4.5,1.61],
    [0,-.83],[0,-2.22],[0,-3.77],[0,waitZ],[-8.64,waitZ],[-29,waitZ]],
  stops:[
    ['進站找服務臺',...ticketDesk.views[0]],['在售票機取票',...ticketMachine.views[0]],
    ['找候車座位',3.428,2.14,-.791,.065],['到驗票口',...gates[0].views[0]],
    ['確認行車方向',4.837,-3.937,1.039,-.058],['走到大廳月台',0,waitZ,.043,.025],['沿通廊回大廳',0,1.22,Math.PI,.126],
    ['回站前看轉乘',3.691,7.115,-1.48,-.095]
  ],
  freeStep:(place,step)=>site.locate(place).z<=-4.06&&step<6?6:step
}),sportsWalk];

// The station symbol repeats on the coach nose, main sign and ticket.
function crest(s,x,y,z,k=1){
  s.group(x,y,z,0,()=>{
    s.tube(gold,[0,.123,0],[0,.123,.073],.318,.318,28);
    for(let j=0;j<2;j++)for(let i=0;i<12;i++){
      const point=n=>[(n-6)*.079,-.126-.151*j+.087*Math.sin((n-6)*.5),.105];
      s.tube(j?sea:white,point(i),point(i+1),.052,.052,6);
    }
  },k);
}
function shell(s){
  const {box,tube,face,pane,soft,sign}=s;
  const height=x=>5.37-.994*Math.sin(.325*x-.394)+.024*x;
  // Thin continuous wave, tapered eaves and a contrasting timber soffit.
  const edge=x=>4.56+.493*Math.cos(.31*x);
  const at=(x,y=0,z=edge(x))=>[x,height(x)+y,z];
  const rear=-3.632;
  for(let i=0;i<44;i++){
    const a=-10.34+.47*i,b=a+.47;
    face(i%4?sea:0x31948d,at(a,.16),at(b,.16),at(b,.16,rear),at(a,.16,rear));
    face(i%2?0xefbc7c:0xe8ab68,at(a,-.12,rear),at(b,-.12,rear),at(b,-.12),at(a,-.12));
    face(white,at(a,-.208),at(b,-.208),at(b,.163),at(a,.163));
    face(ink,at(a,-.275),at(b,-.275),at(b,-.204),at(a,-.204));
    face(stone,at(b,-.16,rear),at(a,-.16,rear),at(a,.16,rear),at(b,.16,rear));
    const mid=(a+b)/2,depth=edge(mid)-rear;
    box(wood,mid,height(mid)-.165,rear+depth/2,.071,.123,depth);
    box(0xb6dfd6,mid,height(mid)+.177,rear+depth/2,.033,.039,depth);
    if(i%4===2)box(glow,mid,height(mid)-.24,.58,.093,.024,5.59);
    if(i%2===0)for(const z of [3.486,-2.534])box(metal,a,(3.21+height(a))*.5,z,.064,height(a)-3.26,.093);
    for(const z of [3.493,-2.56]){
      const h=height(mid)-3.36;
      pane(mid,3.23+h/2,z,.476,h);
    }
  }
  for(const [a,b,n,d] of stationPanels){
    const front=b-a>d-n,len=front?b-a:d-n;
    const x=(a+b)*.5,z=(n+d)*.5;
    s.group(x,0,z,front?0:half,()=>{
      box(stone,0,.37,0,len,.586,.181);
      box(ink,0,3.236,0,len,.239,.197);
      box(metal,0,1.094,0,len,.052,.154);
      const count=Math.ceil(len/1.303);
      for(let i=0;i<=count;i++)box(metal,-len/2+i*len/count,1.872,0,.068,2.557,.15);
      pane(0,1.864,0,len,2.544);
    });
  }
  for(const dir of [-1,1]){
    const u=9.17*dir,h=height(u)-.24;
    box(0x4c807f,u,(h+3.36)/2,.474,.129,h-3.36,6.21);
    for(let i=0;i<10;i++){
      const x=dir*(5.584+i*.385);
      box(i%2?wood:oak,x,1.843,3.655,.138,3.492,.371,0,-dir*.431);
    }
    for(const x of [2.56,4.716,9.124]){
      box(white,x*dir,1.743,3.543,.164,3.324,.32);
    }
    box(teal,dir*3.625,1.827,3.607,1.998,2.736,.168);
    for(let i=0;i<3;i++)box(0x6ebdb5,dir*3.625,.819+i*.235,3.698,1.998,.061,.019);
    sign(dir>0?'候車':'售票',dir*3.62,2.316,3.712,1.454,.672,0,'#096468',warm);
    box(metal,dir*2.501,1.66,3.66,.114,3.171,.44);
    box(glow,dir*2.501,1.664,3.886,.054,3.06,.026);
  }
  for(const [x,z] of canopyFeet){
    const h=height(x)-1.704;
    tube(white,[x,.103,z],[x,h,z],.167,.121);
    tube(ink,[x,.108,z],[x,.498,z],.184,.154);
    for(const d of [-1,1]){
      const X=x+1.16*d;
      tube(white,[x,h-.322,z],[X,height(X)-.156,z+.026],.128,.091);
    }
  }
  box(ink,0,3.336,3.555,5.43,.35,.456);
  box(glow,0,3.152,3.598,4.977,.021,.305);
  for(const x of [-2.89,2.68])tube(metal,[x,4.126,4.093],[x,height(x)-.19,4.093],.048);
  soft(ink,0,3.973,4.061,7.039,1.218,.283,.22);
  sign('知識島嶼站',.516,3.97,4.214,5.5,1.093,0,blue,warm);
  crest(s,-2.83,3.951,4.211,1.021);
  // A continuous threshold and one line of tactile paving through the gate.
  box(0xd9d8c9,0,.058,.541,18.562,.101,6.328);
  for(let i=-6;i<=6;i++)box(0xb5bdad,i*1.45,.109,.54,.011,.004,6.326);
  for(let i=-1;i<=2;i++)box(0xb5bdad,0,.109,1.421*i,18.54,.004,.012);
  box(gold,0,.12,.09,.41,.021,8.93);
  for(let i=-2;i<=2;i++)box(0xffdb66,.068*i,.134,.09,.027,.009,8.87);

}

function concourse(s){
  const {box,soft,tube,sign,part}=s;
  s.group(...ticketDesk.mount(),()=>{
    box(0x2d6465,0,1.461,-1.621,3.731,2.902,.11);
    sign('服務臺',0,2.442,-1.553,2.443,.67,0,blue);
    for(const x of [-1.82,1.82])box(oak,x,1.451,-.629,.117,2.875,2.079);
    box(wood,0,.437,.119,3.627,.857,.581);
    for(let i=-14;i<=14;i++)box(oak,i*.122,.452,.417,.068,.818,.034);
    soft(white,0,.938,.13,3.79,.128,.692,.037);
    box(metal,-.654,1.206,.104,.085,.434,.094);
    soft(ink,-.654,1.371,.101,.671,.461,.086,.024);
    soft(metal,.811,1.144,.105,.439,.279,.387,.064);
    box(ink,.816,1.171,.309,.317,.053,.016);
    box(glow,.816,1.166,.374,.248,.011,.136);
    for(const [active,text] of [[false,'島內線'],[true,'大廳月台 ↑']])part({channel:ticketDesk.id,active},()=>{
      sign(text,.88,.538,.449,1.617,.403,0,active?'#116456':blue,yellow);
      if(active)box(gold,.947,1.298,.111,.099,.042,.094);
    });
    attendant(s,-.076,.006,-.536,-.165,{coat:teal,headset:true,hands:[[-.217,1.04,.539],[.35,1.065,.505]]});
  });
  s.group(...ticketMachine.mount(),()=>{
    soft(ink,0,1.01,0,1.21,2.018,.75,.127);
    soft(white,0,1.053,.375,1.109,1.705,.055,.081);
    sign('售票',0,1.796,.416,.921,.257,0,blue);
    box(ink,0,1.367,.417,.923,.528,.046);
    soft(teal,0,.981,.418,.926,.146,.049,.037);
    box(gold,.239,.975,.448,.341,.087,.025);
    soft(ink,0,.674,.406,.825,.231,.077,.04);
    box(metal,0,.567,.477,.905,.045,.184);
    for(const active of [false,true])part({channel:ticketMachine.id,active},()=>{
      sign(active?'請取票 ↓':'體育館站',0,1.36,.447,.832,.381,0,active?'#056854':blue,active?yellow:warm);
      if(active){
        box(white,0,.665,.587,.426,.023,.321,.15);
        box(0x148982,0,.682,.613,.445,.012,.042,.15);
        box(glow,0,.802,.448,.644,.023,.026);
      }
    });
  });
  for(const [i,gate] of gates.entries())s.group(...gate.mount(),()=>{
    soft(0x859ca0,0,.493,0,1.216,.961,.338,.083,0,half);
    soft(ink,0,1.026,0,1.252,.163,.355,.06,0,half);
    soft(white,0,1.121,.362,.258,.029,.297,.012);
    box(teal,0,1.141,.363,.191,.021,.208);
    for(let j=0;j<3;j++)box(glow,0,1.153,.31+j*.048,.04+j*.029,.012,.013);
    box(teal,0,.547,.621,.226,.653,.04);
    if(i===0){
      for(const active of [false,true])part({channel:gate.id,active},()=>{
        box(active?0x40fb8c:gold,0,1.009,.637,.314,.09,.031);
        sign(active?'↑':'票',0,.726,.655,.192,.209,0,active?'#0b965a':blue);
        if(active){
          sign('通過 ↑',.529,1.41,.079,1.18,.38,0,'#076241');
          box(0x37b097,.757,.145,.041,.44,.018,1.853);
        }
      });
    }else box(0x40efab,0,1.009,.637,.314,.09,.031);
  });
  soft(ink,.791,2.683,-2.239,3.702,.695,.158,.106);
  sign('↑ 島內線月台',.791,2.684,-2.15,3.49,.583,0,blue,yellow);
  sign('出口 ↑',.791,2.684,-2.334,3.49,.583,Math.PI,blue);
  for(const x of [-.736,2.278])box(metal,x,3.126,-2.24,.044,.412,.051);
  // Suspension clock and the departure board above the seats.
  tube(metal,[2.677,2.712,.142],[2.677,4.904,.142],.035);
  tube(ink,[2.677,2.692,.04],[2.677,2.692,.276],.44,.44,32);
  tube(white,[2.677,2.692,.025],[2.677,2.692,.294],.382,.382,32);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(ink,2.677+.325*Math.sin(a),2.692+.325*Math.cos(a),.306,.022,.062,.016,0,0,-a);
  }
  for(const [dx,dy] of [[.219,.191],[-.189,.064]])tube(ink,[2.677,2.692,.314],[2.677+dx,2.692+dy,.314],.018);
  const x=5.966;
  soft(ink,x,2.239,-2.232,4.891,1.352,.153,.12);
  sign('島內線   乘車方向',x,2.539,-2.142,3.475,.443,0,blue);
  sign('西側  ←  大廳  →  體育館',x,2.019,-2.142,3.837,.548,0,blue,yellow);
  for(const u of [-1.823,1.823])box(metal,x+u,3.058,-2.264,.066,.452,.076);
  for(const [u,v] of waitingSeats)bench(s,u,v,0);
  sign('← 接駁車   出口',0,2.945,3.473,3.831,.496,Math.PI,blue,yellow);
}
function bench(s,x,z,yaw){
  const {box,soft}=s;
  s.group(x,.106,z,yaw,()=>{
    for(const side of [-1,1]){
      box(metal,side*.849,.24,0,.082,.475,.432);
      box(ink,side*.849,.037,0,.15,.075,.57);
    }
    box(ink,0,.4,0,2.29,.077,.226);
    for(let i=-1;i<=1;i++){
      soft(i?teal:sea,i*.75,.488,0,.712,.117,.578,.055);
      soft(i?teal:sea,i*.75,.762,-.286,.716,.529,.102,.101,-.167);
    }
    for(const u of [-1.114,-.374,.374,1.114]){
      box(metal,u,.544,-.049,.047,.294,.092);
      box(oak,u,.71,.034,.076,.067,.447);
    }
  });
}

function platforms(s){
  const {box,sign,soft,tube}=s;
  const [l,r,,south]=site.platform,z=site.edge;
  const x=(l+r)/2,w=r-l+.318;
  box(0x787b73,x,-.282,(z+south)/2,w,.711,south-z);
  box(0xd9d8c9,x,.092,(z+south)/2,w,.034,south-z);
  box(white,x,.116,z+.129,w,.025,.269);
  box(gold,x,.121,z+.64,w,.026,.227);
  box(ink,x,.126,z+.797,w,.019,.038);
  for(let i=0;i<3;i++)box(glow,x,.138,z+.569+i*.072,w,.012,.031);
  for(let u=l+.09;u<=r;u+=1.564)box(0xacb8ae,u,.111,-4.131,.014,.003,3.041);
  const track=site.track;
  const start=l-.929,span=site.bend-start,middle=start+span/2;
  box(0x7d796d,middle,-.138,track,span,.29,2.46);
  for(let u=l-.213;u<site.bend;u+=.734)box(0x645243,u,.009,track,.253,.042,1.985);
  for(const side of [-1,1]){
    box(metal,middle,.041,track+side*.683,span,.069,.084);
    box(0xd8dee2,middle,.073,track+side*.683,span,.014,.097);
    const u=side<0?l+.186:r-.172;
    for(const v of [-6.259,-3.061])box(metal,u,.743,v,.106,1.284,.109);
    for(const h of [.416,.977,1.324])box(metal,u,h,-4.66,.112,.074,3.237);
    if(side>0)continue;
    box(ink,u,.175,track,.33,.451,1.996);
    for(const k of [-1,1])box(0xe66a38,u-.155*side,.255,track+k*.632,.126,.219,.484);
  }
  box(0x165659,x,4.064,-4.66,w+.64,.17,4.328,.026);
  box(0xf6d492,x,3.981,-4.66,w+.63,.062,4.32,.026);
  box(white,x,4.065,-6.752,w+.713,.212,.192);
  box(glow,x,3.908,-5.131,w,.036,.099);
  for(const u of platformPosts){
    box(white,u,2,-3.223,.201,3.943,.201);
    box(teal,u,.64,-3.223,.226,1.157,.224);
    box(oak,u,3.794,-4.651,.142,.222,4.24);
    tube(metal,[u,2.721,-3.218],[u,3.69,-5.391],.065);
  }
  for(const p of islandPlatforms.slice(0,2)){
    const u=p.z;
    for(const dir of [-1,1]){
      box(white,u+dir*.793,.129,waitZ,.062,.014,1.563);
      box(white,u+dir*.601,.129,waitZ+.748,.428,.013,.071);
    }
    const marker=u+(u<0?2.824:-2.875);
    soft(ink,marker,2.843,-5.887,3.327,.597,.141,.082);
    sign(p.name,marker,2.846,-5.804,3.177,.527,0,blue,yellow);
    sign(p.name,marker,2.846,-5.97,3.177,.527,Math.PI,blue,yellow);
    for(const a of [-1.41,1.41])box(metal,marker+a,3.533,-5.887,.048,.858,.039);
  }
  for(const u of [-15.73,-24.03]){
    soft(ink,u,2.637,-4.512,2.83,.567,.099,.063,0,half);
    sign('大廳月台 ↑',u-.059,2.639,-4.512,2.721,.49,-half,blue);
    sign('西側月台 ↑',u+.059,2.639,-4.512,2.721,.49,half,blue);
    for(const a of [-1.131,1.131])box(metal,u,3.452,-4.512+a,.041,1.062,.041);
  }
  for(const u of [-33.59,-31.251])bench(s,u,-3.332,Math.PI);
  // Patterned rear screen protects the walkway without closing off views.
  for(let i=0;i<58;i++){
    const u=-36.24+i*.452;
    box(i%3?oak:wood,u,1.153,-2.657,.128,2.173,.15,0,.39);
  }
  for(const h of [.481,1.297,2.277])box(teal,-23.353,h,-2.691,26.216,.076,.106);
}
// The track and the coach share arc length, including the curved section.
// Stop the curve beyond the straight boarding pad. Both public ends have
// an unobstructed level way out, independent of ticket-machine activities.
function sportsBranch(s){
  const {box,tube,sign,soft,face}=s;
  const {railX:x,stopZ:z,sportsPlatform:[,east,lo,hi]}=site;
  const end=islandPlatforms[2].z+6.208, inc=.688;
  const at=(u,h,d)=>{const [a,b]=railFrame(u,d);return [a,h,b];};
  for(let u=site.bend;u<end;u+=inc){
    const v=Math.min(end,u+inc);
    face(0x797972,at(u,.007,-1.21),at(u,.007,1.22),at(v,.007,1.22),at(v,.007,-1.21));
    const [a,b,t]=railFrame((u+v)/2);
    box(0x513f36,a,.011,b,.218,.042,1.936,0,t);
    for(const d of [-.683,.683])tube(metal,at(u,.047,d),at(v,.047,d),.045,.045,5);
  }
  for(const side of [-1,1]){
    const u=x+side*1.619;
    const a=side<0?lo-.53:hi,b=site.spur[3]-5.3;
    for(let v=a;v<b;v+=2.5)box(metal,u,.429,v,.066,.904,.076);
    for(const y of [.32,.83])box(metal,u,y,(a+b)/2,.067,.057,b-a);
  }
  const edge=x+1.305,w=east-edge,mid=(edge+east)*.5;
  box(ink,mid,-.088,z,w,.327,hi-lo);
  box(sand,mid,.093,z,w,.039,hi-lo);
  box(white,edge+.094,.115,z,.193,.012,hi-lo);
  box(gold,edge+.479,.127,z,.197,.037,hi-lo);
  for(let i=-5;i<=5;i++)box(0xc0b49b,mid+.381,.114,z+i*1.008,w-.818,.004,.017);
  const base=x+waitZ-site.track;
  for(const d of [-1,1]){
    box(white,base,.126,z+d*.804,1.589,.021,.081);
    box(white,base+.748,.127,z+d*.635,.091,.021,.391);
  }
  box(ink,x,.25,lo-.436,2.377,.521,.157);
  for(let i=-2;i<=2;i++)box(gold,x+i*.447,.307,lo-.35,.193,.292,.074,0,0,-.394);
  for(const [u,v] of sportsPillars){
    box(teal,u,1.724,v,.174,3.324,.178);
    box(white,u,.424,v,.208,.688,.209);
    tube(metal,[u,2.184,v],[u-1.687,3.21,v],.073);
    box(wood,mid,3.264,v,w+.21,.158,.158);
  }
  for(const y of [.412,.942]){
    box(metal,east-.047,y,z,.078,.063,hi-lo);
    box(metal,mid,y,hi-.021,w,.063,.078);
  }
  box(wood,mid,3.377,z,w+.338,.107,hi-lo+.647);
  box(teal,mid,3.483,z,w+.427,.155,hi-lo+.762);
  box(glow,mid-.81,3.21,z,.096,.049,hi-lo+.25);
  for(const dir of [-1,1]){
    const vz=z+dir*5.201;
    soft(teal,mid,2.796,vz,w-.228,.654,.126,.081);
    sign('R2   體育館站',mid,2.783,vz+dir*.079,3.193,.542,dir<0?Math.PI:0,blue,yellow);
    sign(dir<0?'出口  ↑  體育館':'回頭往體育館',mid,2.785,vz-dir*.079,3.209,.493,dir<0?0:Math.PI,blue);
    for(const d of [-1,1])box(ink,mid+d*1.374,3.179,vz,.055,.292,.061);
  }
  box(ink,x+1.755,2.267,z,.152,.362,2.061);
  sign('往 知識島嶼站',x+1.837,2.267,z,1.82,.279,half,blue,yellow);
  for(const d of [-1,1])box(metal,x+1.755,2.846,z+d*.886,.043,.843,.046);
  sign('體育館  →',east-.178,2.458,z,2.734,.454,-half,blue,warm);
  box(ink,east-.087,2.453,z,.141,.541,2.919);
}

function square(s){
  const {box,tube,oval}=s;
  // Large, level paving slabs. Lines are laid once on one material,
  // away from the raised transverse markings and the entry threshold.
  box(0xe8ddc6,0,.071,12.64,22.312,.006,17.942);
  for(let i=-6;i<=6;i++)box(0xc5bfae,1.651*i,.075,12.625,.016,.002,17.839);
  for(let i=0;i<11;i++)box(0xc5bfae,0,.075,4.926+i*1.486,22.251,.002,.016);
  for(const dir of [-1,1]){
    box(0xbbac94,dir*3.992,.079,12.639,.077,.006,17.89);
    box(0x74978d,dir*4.246,.079,12.639,.365,.006,17.89);
    box(0x385f64,dir*4.466,.079,12.639,.054,.006,17.89);
    for(let i=0;i<15;i++)box(white,dir*4.247,.084,4.399+i*1.171,.317,.006,.035);
  }
  box(0xe7a43a,0,.116,12.148,.378,.017,15.639);
  for(let j=-2;j<=2;j++)box(0xffcf48,.066*j,.128,12.147,.025,.012,15.623);
  for(const z of [5.16,7.161,13.491,15.007]){
    box(0xffb637,0,.136,z,.515,.017,.512);
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)box(glow,.091*j,.148,z+.091*k,.042,.018,.042);
  }
  // Orange guide line along the inside of the shared route to the bus.
  box(0xc96b22,5.22,.117,7.737,10.082,.011,.117);
  box(0xc96b22,10.218,.117,2.632,.116,.011,10.244);
  for(const [x,z] of squareLights){
    const d=Math.sign(x);
    oval(0xbaac91,x,.079,z,.254,.008,.251);
    tube(metal,[x,.083,z],[x,.569,z],.127,.094);
    tube(ink,[x,.454,z],[x,3.026,z],.072,.052);
    tube(ink,[x,2.945,z],[x-.447*d,3.432,z],.052);
    tube(ink,[x-.447*d,3.432,z],[x-1.081*d,3.432,z],.061);
    box(glow,x-.759*d,3.39,z,.627,.055,.14);
    box(teal,x-.344*d,2.296,z,.568,.997,.056);
    crest(s,x-.344*d,2.311,z+.047,.423);
    box(gold,x-.344*d,1.83,z,.568,.063,.079);
    for(const h of [1.845,2.748])box(metal,x-.33*d,h,z,.678,.032,.061);
  }
}
function planting(s){
  const {box,tube,oval}=s;
  const [u,v]=site.link[1];
  // Looking east out of the forecourt, the orange marker points north.
  s.group(u,.118,v+1.976,-half,()=>{
    box(metal,0,1.222,0,.138,2.421,.123);
    box(ink,0,.155,0,.396,.291,.431);
    s.soft(ink,0,2.163,0,2.784,.834,.128,.12);
    s.sign('← 接駁車',0,2.173,.071,2.629,.703,0,'#a54315','#fff4d8');
    s.sign('車站 →',0,2.173,-.071,2.629,.703,Math.PI,blue);
  });
  for(const [u,v] of outsidePlants){
    oval(0xc7bda4,u,.079,v,1.464,.008,1.173);
    box(0xaebbae,u,.299,v,2,.45,1.635);
    box(0x634739,u,.524,v,1.884,.044,1.519);
    box(oak,u,.564,v+.694,2.041,.086,.369);
    tube(0x704b36,[u,.462,v],[u+.138,2.541,v],.137,.088);
    for(const side of [-1,1]){
      tube(0x704b36,[u,1.546,v],[u+.534*side,2.537,v+.093],.066,.04);
      oval(side>0?0x548458:0x45705c,u+.581*side,2.726,v-.076*side,.827,.835,.906);
      oval(0x73a466,u+.578*side,.701,v-.285,.434,.257,.388);
    }
    oval(0x75934d,u,3.302,v,.99,.891,.856);
  }
  for(let i=0;i<13;i++){
    const u=-37+3.457*i,d=1.839+1.448*Math.sin(i*1.57);
    oval(i%3?0x5d876f:0x95aa5e,u,.096,-12.592,3.457,d,1.977);
    tube(wood,[u,0,-12.193],[u,2.861,-12.146],.101,.067);
    oval(i%2?0x36705e:0x57825b,u,2.691,-12.146,1.628,1.044+d*.316,1.195);
    oval(i%2?0x69924f:0x6c975e,u-.339,3.143+d*.71,-12.294,1.397,1.468+d*.468,1.198);
  }
}
export function* build(list){
  const main=studio(list,0,0,0,54);
  shell(main);yield;
  concourse(main);main.finish();yield;
  const line=studio(list,0,0,0,46);
  platforms(line);line.finish();yield;
  const branch=studio(list);sportsBranch(branch);branch.finish();yield;
  const garden=studio(list);
  square(garden);planting(garden);garden.finish();yield;
  list.push(islandCoach(crest));
  workPoints(list,'rail-duty',duty);
}
export function present(group,ride){
  group.getObjectByName('island-coach').rig.sync(ride);
}
