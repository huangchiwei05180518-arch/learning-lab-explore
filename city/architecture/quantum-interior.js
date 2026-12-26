// Island laboratory. A timber dome encloses the complete instrument.
// Its two side galleries open at both ends of the bench.
import {labDevices,labKeys,labPlan,labDevice,labWalk,labFloor,labEdge,labBack,labGates,labWall,jamb} from './quantum-layout.js';
import {studio} from './studio.js';
import {labDoors,bindLabDoors} from './plaza-forms.js';
import {doors} from '../places.js?v=island-streets-1';

const dark=0x152d3c,ink=0x204452,teal=0x23726f,ice=0x8bded4,oak=0xac693b,gold=0xffcf7c,
  birch=0xe5ba80,brass=0xc89855,chalk=0xe1eee6,glow=0xf9f1ca,rail=0x517481;
const turn=Math.PI/2,sides=[-1,1];
function floor(s){
  const b=s.box;
  b(0x739093,0,.013,-4.713,2*labEdge+.211,.16,11.641);
  for(const d of sides){
    b(0x5b767e,d*3.189,.099,-5.216,.018,.013,10.747);
    b(0x4f6871,d*8.587,.094,-5.192,6.664,.011,10.42);
    for(let i=0;i<=9;i++)b(0x405960,d*8.604,.101,-.664-1.037*i,6.511,.009,.018);
    b(dark,d*2.814,.104,-5.209,.198,.01,4.664);
    b(ice,d*2.814,.115,-5.209,.061,.009,4.657);
    for(const z of labGates){
      b(ink,d*5.47,.109,z,5.524,.015,.197);
      b(d<0?gold:ice,d*5.47,.122,z,5.527,.009,.056);
      s.ring(chalk,d*8.247,.12,z,.299,.026,turn);
    }
    b(dark,0,.111,labGates[+(d>0)],5.544,.016,.193);
    b(ice,0,.121,labGates[+(d>0)],5.502,.008,.051);
    b(brass,d*1.311,.106,-1.287,.057,.016,3.264);
  }
  // Soft floor shadow and a directional inlay, never a drawn flight path.
  b(0x486067,0,.099,-5.2,4.014,.009,2.011);
  for(let i=-6;i<=6;i++){
    b(0x506d71,i*.771,.101,-5.222,.012,.006,10.215);
    b(0x506d71,0,.099,-5.213+i*.792,10.385,.005,.012);
  }
  for(const [x,z] of [[-2.813,-5.219],[2.813,-5.219],[0,-7.579],[0,-2.955]]){
    s.ring(glow,x,.124,z,.354,.027,turn);
    s.ring(ink,x,.121,z,.471,.037,turn);
  }
}
function dome(s){
  const b=s.box,depth=-labBack/2,r=5.242;
  b(0x9fc5bf,0,6.893,-depth,r*2,.231,depth*2);
  // The entrance and rear wall close the corners around the cupola.
  for(const d of sides)b(ink,d*r,5.144,-depth,.152,3.872,depth*2+.04);
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11,v=(i+1)*Math.PI/11;
    function point(angle,k){
      const t=k*.318,rr=k===4?1.427:r*Math.cos(t);
      return [rr*Math.cos(angle),3.506+3.061*Math.sin(t),rr*Math.sin(angle)-depth];
    }
    for(let k=0;k<4;k++){
      const m=point(a,k),u=point(v,k),p=point(v,k+1),q=point(a,k+1);
      const up=([x,y,z])=>[x,y+.108,z];
      s.face(i%2?0xc1dfd6:0x95c9c5,up(m),up(u),up(p),up(q));
      s.glassFace(k%2?0x74c8ca:0xa7dce4,m,u,p,q);
      s.tube(k===2?oak:birch,m,q,.087,.077,7);
      s.tube(k===3?brass:ink,m,u,.036,.036,6);
      if(k===1&&i%2)s.tube(oak,m,p,.029,.029,5);
    }
    const m=point(a,0),p=point(v,0);
    s.tube(teal,m,p,.166,.166,8);
    if(i%2){
      const [x,y,z]=point(a,3);
      s.tube(ink,[x,y,z],[x,4.139,z],.018,.019,5);
    }
  }
  // The clerestory is backed. The luminaires are visible at eye level.
  s.tube(chalk,[0,6.398,-depth],[0,6.643,-depth],1.65,1.62,24);
  for(const [y,radius,rim,tint] of [[6.377,1.451,.082,oak],[4.186,3.041,.117,dark],
    [4.092,3.016,.052,glow],[4.078,2.869,.026,ice]])s.ring(tint,0,y,-depth,radius,rim,turn);
}
function tunnel(s,side,z){
  s.group(side*labWall,0,z,-side*turn,()=>{
    const b=s.box,half=jamb-.018,tint=side<0?gold:ice;
    // A clipped-corner door, open across its full waist-height span.
    b(ink,0,3.48,0,jamb*2+.072,1.043,.246);
    b(dark,0,2.948,0,half*2,.204,.5);
    b(brass,0,2.936,0,half*1.92,.105,.536);
    for(const d of sides){
      const x=half*d;
      b(ink,x,1.52,0,.218,2.967,.517);
      b(tint,x-d*.116,1.32,0,.047,2.422,.529);
      b(birch,x,1.245,.282,.134,2.163,.133);
      b(rail,x,1.228,-.286,.134,2.142,.127);
      for(const f of sides){
        const p=[x,2.279,.274*f],q=[.524*d,2.936,.274*f];
        s.tube(ink,p,q,.105,.105,6);
        s.tube(tint,[p[0],p[1],p[2]*1.393],[q[0],q[1],q[2]*1.393],.033);
      }
    }
    b(dark,0,3.192,0,2.396,.458,.383);
    const label=side<0?'狹縫準備室':'落點觀測室';
    s.sign(label,0,3.191,.204,2.335,.421,0,side<0?'#74422b':'#146064');
    s.sign(z===labGates[0]?'量子實驗室':'實驗紀錄牆',0,3.191,-.204,2.335,.421,Math.PI,'#164959');
  });
}
function theatreWalls(s){
  const b=s.box;
  b(0xa2c5c2,0,3.484,labBack,labWall*2+.217,6.991,.223);
  b(dark,0,5.417,labBack+.142,labWall*2,2.871,.137);
  b(teal,0,2.307,labBack+.157,6.288,4.378,.164);
  for(const t of sides){
    const x=labWall*t;
    for(const [a,c] of [[labBack,labGates[1]-jamb],[labGates[1]+jamb,labGates[0]-jamb],[labGates[0]+jamb,.07]]){
      const u=(a+c)/2,w=c-a;
      b(0xbbd0c5,x,1.944,u,.263,3.88,w);
      b(dark,x,.335,u,.389,.457,w+.019);
      b(rail,x,1.36,u,.318,.113,w-.137);
      b(ice,x,3.366,u,.335,.093,w-.234);
      for(const d of sides){
        b(oak,x-t*.172,1.962,u+d*(w-.29)/2,.163,3.791,.108);
        b(rail,x+t*.183,1.956,u+d*(w-.29)/2,.106,3.739,.166);
      }
    }
    for(const z of labGates)tunnel(s,t,z);
    for(let i=0;i<6;i++){
      const u=t*(3.256+i*.304);
      b(i%2?birch:oak,u,2.157,labBack+.138,.149,4.203,.203);
      b(teal,u,2.161,labBack+.268,.037,3.294,.093);
    }
    // A pair of shallow cabinets on each inner pier stays inside the
    // solid wall envelope even at collisions along the bent cross aisle.
    s.group(t*(labWall-.213),0,-5.27,-turn*t,()=>{
      b(ink,0,1.981,0,1.572,2.392,.126);
      b(rail,0,1.99,.068,1.423,2.204,.056);
      b(dark,0,2.36,.099,1.237,1.123,.039);
      for(let k=0;k<7;k++){
        const x=-.48+.16*k;
        b(k%3?ice:gold,x,2.378,.13,.063,.844,.042);
        b(ink,x,2.378,.158,.014,.816,.015);
        s.oval(k%3?dark:gold,x,1.406,.121,.053,.054,.059);
      }
    });
  }
}
// Only the far face of the portal is drawn inside the opening. Park
// the near face behind the jamb so handles cannot appear twice.
function slide(leaves,door,p){
  if(!Number.isFinite(p?.x)||!Number.isFinite(p.z))return;
  const inside=p.room===door.id;
  const [u,v]=inside?[p.x-door.hall.x,p.z]:door.site.local(p.x,p.z);
  const distance=Math.hypot(Math.max(0,Math.abs(u)-door.half),v);
  // Fully open by 1.28, before a visitor can reach the threshold.
  const t=Math.min(1,Math.max(0,(3.74-distance)/2.46));
  const travel=leaves.park*t*t*(3-2*t);
  for(const move of leaves.room)move(inside?leaves.park:travel);
  for(const move of leaves.street)move(inside?travel:leaves.park);
}
function entrance(s){
  const b=s.box;
  for(const d of sides){
    const edge=1.724,x=(edge+labWall)*d/2;
    b(0xbbd7ce,x,3.403,.023,labWall-edge,6.951,.314);
    b(dark,x,.352,-.15,labWall-edge,.483,.129);
    b(oak,d*edge,1.647,-.081,.187,3.382,.441);
    b(ice,d*(edge-.112),1.625,-.174,.048,3.25,.286);
    b(ink,d*edge,1.592,.592,.188,3.415,1.235);
    b(teal,d*edge,.398,.408,.318,.661,1.086);
    for(let i=0;i<6;i++){
      const u=d*(2.192+i*.464);
      b(i%2?oak:birch,u,2.176,-.19,.145,3.337,.183);
    }
    b(ink,d*1.618,1.266,-.014,.112,2.401,.145);
  }
  b(rail,0,2.508,-.219,6.642,.129,.171);
  b(ice,0,2.486,-.309,6.491,.021,.015);
  b(rail,0,.113,-.199,6.633,.027,.123);
  b(ink,0,5.012,0,3.527,4.009,.448);
  b(dark,0,2.832,.446,3.625,.694,1.398);
  b(oak,0,2.861,-.292,3.361,.586,.142);
  s.sign('出口  ·  中央廣場',0,2.842,-.374,3.162,.496,Math.PI,'#075352');
  b(glow,0,2.464,.139,3.145,.051,.182);
}
// Enclosed service courts beyond the glazing. Real tanks, conduits and
// louvres shift against the mullions when viewed from the aisle.
function court(s,d){
  const b=s.box,accent=d<0?gold:ice;
  b(ink,0,.433,-.019,2.405,.876,.427);
  b(brass,0,.893,.03,2.484,.113,.47);
  b(ink,0,4.126,-.04,2.405,1.137,.372);
  b(0x92b2b1,0,2.25,-2.139,2.754,4.498,.187);
  b(rail,0,.337,-1.041,2.695,.701,2.237);
  b(chalk,0,3.841,-1.041,2.614,.183,2.237);
  for(const t of sides){
    b(teal,t*1.279,2.337,-1.023,.198,3.348,2.173);
    b(ink,t*1.136,2.16,.012,.104,2.696,.326);
    const u=t*.516;
    const z=t<0?-.931:-1.401;
    s.tube(t<0?rail:teal,[u,.674,z],[u,2.526,z],.351,.352,14);
    s.oval(dark,u,2.541,z,.349,.282,.351);
    for(const y of [1.163,1.478,2.37])s.tube(accent,[u,y,z],[u,y+.052,z],.368,.368,14);
    s.tube(oak,[u,2.737,z],[u,3.174,z],.06);
    s.tube(brass,[u,3.16,z],[u+t*.493,3.164,z],.061);
    s.tube(ink,[u+t*.481,3.166,z],[u+t*.481,3.781,z],.072);
    s.ring(ink,u,2.138,z+.339,.142,.026);
    s.oval(chalk,u,2.138,z+.342,.119,.119,.014);
    s.tube(dark,[u,2.138,z+.366],[u+.052*t,2.211,z+.365],.012);
  }
  for(let i=0;i<3;i++)b(0xa4bdb7,0,1.21+i*.821,-1.975,2.491,.299,.072);
  b(brass,-.117,2.237,.043,.046,2.632,.143);
  b(dark,0,2.938,.069,2.239,.08,.104);
  for(let i=0;i<3;i++)b(chalk,0,3.041+i*.192,-.139,2.358,.069,.213,.21);
  s.pane(0,2.225,.025,2.282,2.765,0,0xabc8cf);
}
function wing(s,d){
  const b=s.box,mid=(labEdge+labWall)/2,w=labEdge-labWall;
  const tint=d<0?gold:ice;
  for(const z of [labBack,.02]){
    b(chalk,mid*d,2.353,z,w+.204,4.769,.214);
    b(dark,mid*d,.342,z,w,.47,.367);
    b(rail,mid*d,4.073,z,w,.446,.331);
  }
  // Two full-height openings per wing. Opaque piers only between them.
  for(const [a,c] of [[labBack,-9.786],[-7.386,-3.151],[-.751,.107]]){
    b(chalk,d*labEdge,2.346,(a+c)/2,.261,4.766,c-a);
    b(teal,d*(labEdge-.091),.346,(a+c)/2,.189,.49,c-a);
  }
  for(const z of [-8.586,-1.951])s.group(d*labEdge,0,z,-turn*d,()=>court(s,d));
  b(0xb8d5cf,mid*d,4.52,-5.196,w+.023,.213,-labBack+.274);
  for(let i=0;i<9;i++){
    const z=-.45-i*1.177;
    b(dark,d*mid,4.237,z,w,.312,.136);
    b(birch,d*mid,4.022,z,w,.131,.108);
    for(const t of sides){
      const x=d*mid+t*w/2;
      s.tube(rail,[x,3.242,z],[x-.891*t,4.191,z],.057,.073,6);
    }
  }
  for(const t of sides){
    const u=mid*d+t*1.801;
    b(ink,u,4.031,-5.286,.243,.165,9.928);
    b(glow,u,3.916,-5.257,.158,.071,9.742);
    b(rail,u,3.518,-.542,.084,1.118,.14);
    b(teal,u,3.438,-.559,.166,.641,.181);
    s.pool(0x18342d,u,.132,-4.737,.972,3.22);
  }
  // Inlaid panel at the turning point, under the ceiling beam.
  for(const z of d<0?[-.203,labBack+.187]:[-.203]){
    const dir=z< -1?1:-1;
    const color=d<0?0x9c5e3c:0x227977;
    b(ink,d*mid,2.223,z,4.58,2.82,.123);
    for(let i=0;i<13;i++){
      const x=d*mid+(i-6)*.318;
      const y=.947+.048*Math.abs(6-i);
      b(i%2?color:rail,x,2.069,z+dir*.087,.213,2*y,.045);
      for(const h of sides)b(tint,x,2.03+h*y,z+dir*.123,.218,.037,.022);
    }
    b(ink,mid*d,2.194,z+dir*.151,3.66,.659,.074);
    s.sign('量子實驗室',mid*d,2.194,z+dir*.193,2.98,.538,z< -1?0:Math.PI,'#123a49');
  }
}
export async function create(){
  const [draw,{countColumns,updateReadout,showNeedle,lineBench}]=await Promise.all([labPlan.renderer(),labDevices()]);
  const [x,z]=labFloor.position;
  const door=doors.find(d=>d.id===labFloor.id);
  let leaves;
  let lastSession,lastNote,lastEqual,lastCounts,lastMode,lastDisplay,lastLine;
  return {
    walks:[labWalk()],
    fixtureAt(p){
      const action=labDevice(p);
      return action?.[0]==='labBench'?null:action;
    },
    *build(list){
      const main=studio(list,0,0,0,55);
      main.group(x,0,z,0,()=>{
        floor(main);dome(main);theatreWalls(main);entrance(main);
      });
      const spec=labDoors(main,door,x,-.05);
      const first=list.length;
      main.finish();
      leaves={room:[],street:[],park:spec.park};
      for(const mesh of list.slice(first)){
        bindLabDoors(mesh,spec);
        if(mesh.userData.slideLabDoor)leaves.room.push(mesh.userData.slideLabDoor);
      }
      yield;
      const side=studio(list,0,0,0,44);
      side.group(x,0,z,0,()=>{for(const t of sides)wing(side,t);});
      side.finish();
      yield;
      const tools=studio(list,0,0,0,60);
      tools.group(x,0,z,0,()=>draw(tools));
      tools.finish();
      lastCounts=null;lastLine=null;
      yield;
    },
    present(group,{session,note,equal=false,visitor}={}){
      // Bind only the matching plaza in this scene, once per visit.
      if(!leaves.street.length&&group.parent){
        group.parent.traverse(m=>{
          if(m.userData.slideLabDoor&&!leaves.room.includes(m.userData.slideLabDoor))
            leaves.street.push(m.userData.slideLabDoor);
        });
      }
      slide(leaves,door,visitor);
      const display=!visitor||visitor.z< -5.94;
      const mode=session?.mode??'double';
      if(lastLine!==lineBench.now){
        lastLine=lineBench.now;
        for(const mesh of group.children)if(mesh.userData.lineNeedle)showNeedle(mesh,lastLine);
      }
      if(lastCounts&&session===lastSession&&note===lastNote&&lastEqual===equal&&lastMode===mode&&lastDisplay===display&&
        lastCounts.every((n,i)=>n===(session?.experiments[labKeys[i]].hits.length??0)))return;
      const {counts,data,peak}=countColumns(session,equal);
      for(const mesh of group.children){
        const {plate,readout,livePanel}=mesh.userData;
        if(livePanel!==undefined)mesh.visible=livePanel===display;
        if(readout&&mesh.userData.wall)mesh.visible=display;
        if(plate)mesh.visible=plate===mode;
        if(readout)updateReadout(mesh,readout==='plot'?data:readout==='memory'?note:counts,peak);
      }
      lastDisplay=display;lastCounts=counts;lastEqual=equal;lastMode=mode;lastSession=session;lastNote=note;
    }
  };
}
