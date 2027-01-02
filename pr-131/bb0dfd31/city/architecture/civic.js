import * as T from '../../vendor/three.module.js';
import {civic} from './sites.js';
import {passages,serviceRoom} from './service-room.js';
import {civicCrown} from './street-forms.js';
import {studio} from './studio.js';
import {civicCar} from './civic-car.js';
import {attendant} from './people.js';
import {floor,hangingLight,planter} from './finishes.js';
import {civicRoomById,roomWalls} from '../civic-rooms.js?v=island-streets-1';
import {civicNameplate,civicNumber,civicHallPlate,civicViews,separateRoom,attendantFoot,queueMachine,crossingTable,reception,waiting,servicePost,postX,shelf,
  comms,locker,equipmentBench,civicRoutePoint,dutyAnchors,carHome} from './civic-plan.js';
import {contains} from './mall-plan.js';
import {inSight} from './fixtures.js';

const station=civicRoomById.get('police-station');
const marine=0x234975,blue=0x316da3,ink=0x213549,bronze=0xb87943,wood=0xcb9262;
const white=0xf4efdf,pale=0xd4ded7,brass=0xf1c076,teal=0x316662;
const right=Math.PI/2;
const blueInk='#1f4470';

// A folded, five-point star on the existing shield-shaped bow. Keep the
// relief in the solid shell so it also reads when street labels are hidden.
function stationStar({tube,face}){
  const y=5.21;
  tube(marine,[0,y,4.06],[0,y,4.299],.76,.76,20);
  tube(brass,[0,y,4.298],[0,y,4.332],.732,.7,20);
  tube(ink,[0,y,4.331],[0,y,4.341],.656,.656,20);
  const point=i=>{
    const a=i*Math.PI/5,r=i%2?.296:.612;
    return [-r*Math.sin(a),y+r*Math.cos(a),4.34];
  };
  for(let i=0;i<10;i++)face(i%2?brass:0xffe9a8,point(i),point(i+1),[0,y,4.491]);
}

function envelope(s){
  const {box,pane,soft,tube,group,sign}=s;
  const {w,d}=station;
  const level=.088;
  box(0x9c9e8e,0,.009,.048,w+.17,.148,d+.25);
  floor(s,'civic floor',[-3.139,3.14,-2.776,2.84],level,'#d6d6c4','#bdbeae',
    [[reception[0],reception[1],1.68,.721],[2.32,.26,.631,1.69],
      [queueMachine[0],queueMachine[1],.766,.668],[crossingTable[0]-.299,crossingTable[1],1.345,.693]],.754);
  // Wall and glazing both use the same openings as the pedestrian collision shell.
  for(const [i,[x,z,width,depth]] of roomWalls(station).entries()){
    if(i===6)continue; // civicCrown builds the rear wall around the high window
    if(i>=4){
      box(pale,x,1.805,z,width,3.59,depth);
      box(0xb4c4c0,x,.207,z+.136,width,.207,.051);
      continue;
    }
    const front=i>=2;
    group(x,0,z,front?0:i===0?-right:right,()=>{
      const len=front?width:depth, sill=front?.423:.932;
      const count=front?2:5;
      box(white,0,sill/2,0,len,sill,.24);
      box(white,0,3.279,0,len,.653,.24);
      for(const y of [sill,2.967])box(ink,0,y,0,len,.092,.254);
      for(let j=0;j<=count;j++)box(marine,(j/count-.5)*len,(3+sill)/2,0,.073,3-sill,.219);
      box(marine,0,2.404,0,len,.068,.144);
      pane(0,(2.96+sill)/2,.024,len,2.96-sill);
      // Paired visibility marks on the inside of each pane. At arm's
      // length the sill and jambs can both be outside the field of view.
      const bay=len/count;
      for(let j=0;j<count;j++){
        const mid=((j+.5)/count-.5)*len;
        // Thin film, visible from both sides without a solid rail.
        const mark=(color,u,y,w,h)=>{
          const a=[u-w/2,y,.021],b=[u+w/2,y,.021],c=[b[0],y+h,.021],d=[a[0],y+h,.021];
          s.face(color,a,b,c,d);
          s.face(color,d,c,b,a);
        };
        mark(white,mid,1.626,bay-.075,.009);
        for(let k=-3;k<=3;k++)mark(marine,mid+k*bay/8,1.641,.047,.019);
      }
      if(!front){
        for(let j=0;j<8;j++)box(wood,(j-3.5)*.68,2.738,.146,.068,.543,.167,0,.488);
        // The east window faces the close firehouse wall. Turn the fins
        // towards the street, within the existing exterior frame clearance.
        if(i===1){
          for(const y of [.958,2.4])box(marine,0,y,.151,len,.061,.135);
          for(let j=0;j<count*5;j++)
            box(wood,((j+.5)/(count*5)-.5)*len,1.679,.153,.031,1.421,.145,0,-.573);
        }
      }else{
        box(blue,0,.347,.138,len,.083,.129);
        box(white,0,.434,.148,len,.102,.16);
      }
    });
  }
  passages(s);
  // Clear, full height central doorway. Side lights and timber soffit face the street.
  for(const signX of [-1,1]){
    box(ink,signX*.919,1.367,2.733,.082,2.629,.262);
    tube(brass,[signX*1.061,1.21,2.908],[signX*1.061,1.589,2.908],.03);
    for(let k=0;k<3;k++)box(marine,signX*(2.737-.093*k),1.466,2.895,.044,2.181,.132);
  }
  box(marine,0,3.048,2.693,1.84,1.151,.262);
  soft(marine,0,2.753,2.877,6.634,.274,1.464,.137);
  for(let k=0;k<8;k++)box(k%2?wood:bronze,0,2.586,2.845+k*.091,6.452,.057,.079);
  for(const x of [-2.23,0,2.23])tube(0xfff9e3,[x,2.565,3.251],[x,2.539,3.251],.097);
  stationStar(s);
  for(const side of [-1,1]){
    const x=side*2.768,lens=side<0?0x227de2:0xd4373f;
    box(ink,x,2.884,3.526,.835,.344,.186);
    box(lens,x,2.9,3.631,.748,.201,.06);
    box(white,x,2.952,3.666,.674,.022,.014);
    s.lit(()=>box(lens,x,2.877,3.665,.704,.112,.014));
  }
  s.part({streetSign:true},()=>{
    soft(marine,0,2.935,3.569,4.732,.735,.162,.132);
    sign('警 察 局',...civicNameplate,0,blueInk);
    sign('110',...civicNumber,0,'#f5cd80','#102f53');
    const [dx,y,z,w,h]=civicHallPlate,top=y+h/2,soffit=2.565;
    for(const side of [-1,1]){
      box(brass,dx+side*w*.37,(soffit+top)/2,z-.02,.019,soffit-top,.019);
    }
    box(ink,dx,y,z-.02,w,h,.034);
    sign('市民資訊廳',...civicHallPlate,0,blueInk);
  });
  sign('出口  ↓',0,2.38,2.477,1.321,.281,Math.PI,'#245d57');
  box(0x47656a,0,.102,2.128,1.534,.023,1.047);
  for(let i=-3;i<4;i++)box(0xaebbb0,0,.117,2.118+i*.12,1.484,.014,.02);
  box(white,0,3.616,0,6.632,.212,5.996);
  for(const x of [-1.71,1.74]){
    hangingLight(s,x,3.498,-.947,.397);
    hangingLight(s,x,3.498,1.011,.422);
  }
  soft(marine,0,3.779,0,6.739,.242,6.01,.102);
  box(0x87999d,0,3.937,-.048,6.304,.089,5.658);
  for(let i=2;i<7;i++){
    box(0x253d53,(i-3)*.753,4.155,-.751,.713,.064,2.99,.102);
    for(let j=0;j<4;j++)box(0x7f98a0,(i-3)*.753,4.193+(1.5-j)*.076,-.751+(j-1.5)*.748,.712,.011,.034,.102);
  }
  for(const x of [-1.881,1.881]){
    box(white,x,4.224,1.77,1.184,.563,.936);
    tube(ink,[x,4.499,1.77],[x,4.568,1.77],.318,.339,14);
    for(let i=-3;i<=3;i++)box(0x8d9a9c,x+i*.067,4.58,1.77,.038,.02,.46);
  }
}

function forecourt(s){
  const {box,tube,sign,soft}=s;
  box(0x9ea59e,-42.977,.038,34.717,3.429,.113,5.731);
  for(const x of [-44.227,-41.74])box(0xffe6af,x,.101,35.026,.046,.011,4.914);
  for(const z of servicePost.slice(2)){
    tube(marine,[postX,1.796,z],[postX+1.159,2.559,z],.048);
  }
  soft(marine,-42.969,2.66,34.536,3.541,.182,4.93,.091);
  for(let i=0;i<5;i++)box(0x405668,-44.258+i*.642,2.821,34.552,.629,.072,4.427);
  s.part({streetSign:true},()=>{
    box(marine,-43.066,2.514,37.138,2.406,.393,.124);
    sign('社區服務車',-43.066,2.514,37.216,2.304,.346,0,blueInk);
  });
  // Public visitors take the blue line. Staff leave the duty room
  // directly on the gold line, keeping the walk-in counter clear.
  const [l,r,n,f]=separateRoom;
  const x=(l+r)/2,side=station.x-3.713;
  // A short board faces the side door at the bend in the gold path.
  const turnZ=station.z-4.313;
  box(ink,r+.037,1.699,turnZ,.078,.344,1.179);
  sign('← 巡邏車棚',r+.081,1.699,turnZ,1.084,.235,right,'#174659');
  box(marine,x,2.261,n-.14,1.348,.398,.06);
  sign('戒護專用',x,2.261,n-.177,1.26,.284,Math.PI,blueInk);
  box(ink,side,2.746,(n+f)/2,1.168,.173,f-n);
  for(const v of [29.391,30.725,31.617])box(0xffedba,side,2.647,v,.849,.042,.169);
  for(let i=0;i<8;i++){
    const z=30.641+i*.844;
    box(brass,side,.104,z,.052,.012,.661);
    for(const a of [-1,1])box(brass,side+a*.059,.105,z+.269,.046,.012,.185,0,-a*.698);
  }
  for(const d of [-1,1])box(marine,station.x+d*.702,.137,37.357,.069,.011,2.511);
  // The forecourt joins the lookout pavement, outside both buildings.
  box(0xd1d6c6,-41.44,.058,37.29,6.768,.06,.37);
}

function ticketKiosk(s){
  const {group,box,soft,sign,part,tube}=s;
  const [x,z]=queueMachine;
  group(x,.098,z,right,()=>{
    box(0x536970,0,.061,0,.454,.095,.626);
    soft(white,0,.671,0,.471,1.227,.474,.061);
    soft(marine,0,1.447,-.051,.51,.667,.498,.052);
    for(const active of [true,false]){
      part({channel:'queue',active},()=>{
        sign(active?'你的號碼':'目前叫號',0,1.884,.054,.927,.258,0,blueInk);
        sign(active?'A09':'A08',0,1.546,.208,.437,.278,0,'#163546','#9fe3d5');
        if(active){
          box(white,0,1.045,.284,.263,.126,.054);
          sign('A09',0,1.061,.315,.241,.108,0,'#f9efdc','#13354b');
        }
      });
    }
    tube(brass,[0,1.294,.201],[0,1.294,.226],.067);
    box(ink,0,1.134,.253,.348,.045,.049);
    box(marine,0,.948,.284,.422,.039,.123);
  });
}
function desk(s){
  const {box,soft,tube,sign,group,part,ring}=s;
  const [x,z,w,d]=reception;
  soft(marine,x,.599,z,w,.964,d,.053);
  soft(wood,x,1.109,z,w+.041,.102,d+.079,.029);
  for(let i=0;i<24;i++)box(blue,x+(i-11.5)*.101,.617,z+.281,.044,.866,.031);
  sign('詢問台',x-.508,.734,z+.315,1.145,.289,0,blueInk);
  sign('市民資訊廳',-1.356,2.719,-2.582,2.419,.35,0,blueInk);
  sign('失物登記',x+1.266,1.604,z+.1,.74,.181,0,'#1e605e');
  tube(ink,[x+1.266,1.135,z+.052],[x+1.266,1.611,z+.052],.016);
  for(const active of [false,true])part({channel:'queue',active},()=>{
    sign(active?'叫號  A09':'叫號  A08',-1.67,2.223,-2.582,1.669,.391,0,'#132d47','#ffe195');
  });
  attendant(s,attendantFoot[0],.096,attendantFoot[1],.104,
    {coat:0x34557d,trim:0xd6bc79,bun:true,hands:[[-.209,1.119,.375],[.287,1.111,.358]]});
  // Reception terminal, document tray and a visible numbered pigeonhole.
  box(0x283e52,x-.943,1.197,z,.319,.061,.17);
  box(0x353f4d,x-.943,1.294,z,.055,.217,.061);
  soft(0x233448,x-.943,1.478,z,.57,.326,.072,.028);
  box(0x344c5f,x-.496,1.18,z-.124,.534,.031,.2);
  box(0xfcf1d9,x-.052,1.179,z,.237,.034,.333);
  const [sx,sz]=shelf;
  for(const a of [-1,1])box(wood,sx+a*.416,1.113,sz-.011,.038,2.011,.324);
  for(const h of [.199,.694,1.112,1.574,2.113])box(bronze,sx,h,sz-.011,.862,.044,.337);
  for(const [j,color] of [0x8ba794,0xe4ac67].entries()){
    soft(color,sx,.414+j*.462,sz,.674,.265,.285,.037);
    box(0xe8e0c7,sx,.426+j*.462,sz+.153,.264,.079,.009);
  }
  sign('C03',sx,1.552,sz+.176,.418,.113);
  for(const active of [false,true])part({channel:'parcel',active},()=>{
    // The same folded umbrella moves off the counter into its assigned cubby.
    group(active?sx-.021:x+.594,active?1.338:1.262,active?sz+.019:z+.06,0,()=>{
      tube(0xd7723f,[-.232,0,0],[.185,0,0],.088,.022);
      tube(ink,[-.139,0,0],[-.102,0,0],.085);
      tube(ink,[.177,0,0],[.253,0,0],.015);
      ring(0xffbb62,-.281,0,0,.048,.012);
    });
    sign(active?'已收存  C03':'雨傘  待登記',x+.686,.822,z+.338,.961,.223,0,active?'#27695e':'#874221');
  });
  planter(s,-2.514,.103,-2.243,.872);
}

function roadModel(s){
  const {group,box,soft,tube,sign,part}=s;
  const [x,z,w,d]=crossingTable;
  group(x,.091,z,0,()=>{
    for(const a of [-1,1])box(marine,a*.739,.466,0,.082,.903,.711);
    box(wood,0,.918,0,w,.081,d);
    soft(0x435762,0,.989,0,1.782,.054,.722,.026);
    for(const a of [-1,1])box(pale,0,1.041,a*.324,1.766,.067,.128);
    for(let i=-2;i<=2;i++)box(white,0,1.026,i*.112,.315,.018,.059);
    for(const a of [-1,1])box(white,a*.336,1.021,a*.126,.038,.015,.262);
    for(const a of [-1,1]){
      tube(ink,[a*.342,1.041,a*.353],[a*.342,1.616,a*.353],.021);
      soft(ink,a*.342,1.553,a*.357,.154,.247,.093,.023);
    }
    for(const active of [false,true])part({channel:'crossing',active},()=>{
      for(const a of [-1,1]){
        const u=a*.342,v=a*.356;
        tube(active?0x713335:0xff5832,[u,1.601,v+.047],[u,1.601,v+.067],.046);
        tube(active?0x40ee95:0x225c51,[u,1.496,v+.047],[u,1.496,v+.067],.046);
      }
      const u=active?-.586:.347;
      const v=active?.073:.328;
      for(const a of [-1,1])tube(ink,[a*.019,1.069,v+.024*a],[a*.018,1.15,v],.014);
      tube(0xf3b44e,[0,1.14,v],[0,1.221,v],.041,.038);
      s.oval(0xd08a5b,0,1.251,v,.031,.039,.031);
      soft(0xd15733,u,1.088,-.133,.373,.122,.166,.045);
      soft(0xf3e1bc,u,1.177,-.133,.173,.066,.147,.026);
      sign(active?'行人  通行':'行人  等候',0,1.768,-.714,1.213,.293,0,active?'#12584a':'#8f3e28');
    });
    sign('路口模型',0,2.242,-.703,1.752,.384,0,blueInk);
    sign('行人穿越道',.265,.829,.451,1.12,.203,0,blueInk);
    // A second station at the same table. Keep its pieces just inside
    // the table edge so the original working signal remains visible.
    soft(marine,-.649,1.094,.318,.476,.036,.191,.015);
    for(const [i,tint] of [0x63ddd5,0xffb959,0xc6adfa].entries()){
      const u=-.798+i*.147;
      tube(tint,[u,1.112,.316],[u,1.132,.316],.062);
      if(i===2){
        tube(white,[u,1.132,.316],[u,1.204,.316],.028,.018);
        s.oval(white,u,1.224,.316,.025,.025,.025);
      }else{
        soft(ink,u,1.148,.316,.099,.036,.051,.011);
        soft(white,u,1.171,.316,.052,.023,.041,.008);
      }
    }
    sign('路口棋盤',-.603,.829,.451,.569,.202,0,blueInk);
  });
  for(const [cx,cz,,d] of waiting){
    const count=d>1?2:1;
    for(let i=0;i<count;i++){
      const p=cz+(i-(count-1)/2)*.6;
      soft(0x3875a2,cx,.545,p,.593,.124,.546,.052);
      soft(0x44799d,cx+.253,.816,p,.104,.532,.548,.049,0,0,-.119);
      for(const a of [-1,1])tube(ink,[cx,.087,p+a*.198],[cx,.514,p+a*.198],.026);
    }
  }
  group(2.824,0,.262,-right,()=>{
    soft(marine,0,1.98,.017,2.092,1.037,.076,.064);
    sign('等候區',0,2.246,.063,1.702,.333,0,blueInk);
    for(const active of [false,true])part({channel:'queue',active},()=>{
      sign(active?'A09    請至詢問台':'A08    請至詢問台',0,1.829,.065,1.918,.358,0,'#143e50','#c9ffe2');
    });
    box(wood,0,1.417,.027,2.152,.067,.126);
  });
  // Make the flow readable from both the entrance and the ticket kiosk.
  for(let j=0;j<3;j++){
    const x=-1.516+j*.584;
    box(0xe4af5c,x,.093,1.881,.334,.009,.051);
    for(const a of [-1,1])box(0xe4af5c,x+.137,.094,1.88+a*.044,.121,.009,.041,0,a*.684);
  }
}

export function* build(list){
  const outside=studio(list);
  forecourt(outside);civicCrown(outside,true);outside.finish();
  const s=studio(list,station.x,0,station.z);
  envelope(s);s.finish();
  yield;
  const room=studio(list,station.x,0,station.z);
  room.detail(()=>{
    ticketKiosk(room);desk(room);roadModel(room);
  });
  room.finish();
  yield;
  const annex=studio(list,station.x,0,station.z);
  annex.detail(()=>serviceRoom(annex));annex.finish();
  const anchors=new T.Group();
  anchors.name='community-duty';anchors.userData.architecture='anchors';
  for(const [name,x,y,z] of dutyAnchors){
    const mount=new T.Group();mount.name=name;mount.position.set(x,y,z);anchors.add(mount);
  }
  list.push(anchors);
  yield;
  const rig=civicCar();
  rig.root.traverse(m=>{
    if(m.userData.architecture==='signs')m.userData.streetSign=true;
  });
  Object.assign(rig.beacon.userData,{channel:'communityLight',active:true});
  list.push(rig.root);
}

// All reaches and camera offsets below are relative to the same floor
// rectangles as the scenery and wall solver. The entrance owns the origin.
function counter([x,z],[l,r,n,f],...action){
  const [u,v]=civicRoutePoint([x,z]);
  return {action,area:[u+l,u+r,v+n,v+f],center:[u,v]};
}
const controls=[
  counter(queueMachine,[.353,2.275,-.567,.61],'queue','領號碼牌','收起號碼牌'),
  counter(reception,[.144,1.627,.495,1.665],'parcel','登記雨傘','領回雨傘'),
  counter(crossingTable,[-1.016,.834,1.076,2.305],'crossing','切換行人燈','切回等候'),
  counter(crossingTable,[-.96,.32,.51,1.076],'studyTraffic','體驗路口棋盤'),
  counter(comms,[-1.039,1.424,.496,1.867],'dispatch','預覽派勤路線','收起路線'),
  counter(equipmentBench,[-1.083,1.297,-1.909,-.367],'kit','確認出勤用品','重新確認')
];
const beside=([x,z],dx,dz,yaw,pitch)=>civicRoutePoint([x+dx,z+dz,yaw,pitch]);
const byCar=[carHome.x-1.28,carHome.x+1.62,carHome.z-1.848,carHome.z+3.714];
const light=['communityLight','開啟車頂燈','關閉車頂燈'];
export function fixtureAt(place){
  const visitor=civic.locate(place),{x,z,elevation}=visitor;
  if(elevation!==0)return null;
  if(contains(x,z,byCar))return light;
  for(const {action,area,center} of controls)if(contains(x,z,area)){
    // A visitor looking at the vest should not operate the kit behind them.
    if(['crossing','studyTraffic','kit'].includes(action[0])&&!inSight(visitor,center))return null;
    return action;
  }
  return null;
}

export const walks=[civic.route({
  id:'police-station',
  near:({x,z})=>contains(x,z,civic.approach),
  via:[[-38.17,37.11],[-38.17,38.246],[-40.314,38.332],[-41.855,38.134],[-43.131,38.256],
    ...[[.443,-.322],[.443,-1.799],[.443,-2.976],[.443,-4.289],[.836,-3.755],
      [-1.414,-4.321],[-2.62,-4.316],[-3.722,-4.313],[-3.656,-2.872],[-3.656,.292],
      [-3.644,2.551],[-3.656,3.509]].map(civicRoutePoint),
    [-38.16,35.312],[-39.427,34.794],[-37.104,34.808],[-37.719,36.418]],
  stops:[
    ['進門取號',...beside(queueMachine,1.96,-.067,right+.014,-.203)],
    ['看等候區',-38.723,35.124,-right-.068,-.068],
    ['到詢問台',...beside(reception,-.254,1.817,-.023,-.061)],
    ['登記失物',...beside(reception,.912,1.43,-.029,-.194)],
    ['看路口模型',...civicViews.crossing],
    ['玩路口棋盤',...beside(crossingTable,-.483,.963,-.072,-.838)],
    ['走進社區服務室',...civicRoutePoint([.459,-3.454,-.751,.144])],
    ['看派勤桌',...civicViews.dispatch],
    ['看反光背心',...beside(locker,.241,1.937,.112,-.086)],
    ['轉身確認用品',...beside(equipmentBench,.173,-1.877,Math.PI-.076,-.176)],
    ['從側門到車旁',...civicViews.exit],
    ['走到服務車駕駛座',carHome.x+1.273,carHome.z+1.703,1.047,-.459],
    ['看社區服務車',...civicViews.bay],
    ['循人行道回正門',-38.17,36.175,0,.011],
    ['從正門回街',-38.17,38.853,1.105,-.112],
    ['走回街口',...civic.entrances['police-station']]
  ]
})];
