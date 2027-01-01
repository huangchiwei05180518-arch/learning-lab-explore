import {galleryEntrance,exhibitionMeshes} from './exhibition-hall.js';
// Three working floors connected by a glazed stair hall. All exhibits
// share the original experiment session and one entrance on the plaza.
import {labRuns,labDevices,labKeys,labPlan,labDevice,labWalk,labFloor,labEdge,labBack,labGates,labWall,jamb,labRise as R,stairHall as H,labs,labPort,labNorth,galleryTours} from './quantum-layout.js';
import {studio} from './studio.js';
import {labDoors,bindLabDoors} from './plaza-forms.js';
import {doors} from '../places.js?v=island-streets-1';

const dark=0x152d3c,ink=0x204452,teal=0x23726f,ice=0x8bded4,oak=0xac693b,gold=0xffcf7c,
  birch=0xe5ba80,brass=0xc89855,copper=0xd77939,chalk=0xe1eee6,glow=0xf9f1ca,rail=0x517481;
const turn=Math.PI/2,sides=[-1,1];
function floor(s,n){
  const b=s.box;
  const left=-labEdge,mid=(labWall+left)/2,w=labWall-left;
  b([0x789092,0xabbdba,0xddba82][n],mid,.005,-5.195,w+.104,.178,10.67);
  for(let i=0;i<9;i++)b(0x60777c,mid,.095,-1.12-i*1.024,w,.003,.016);
  for(let u=Math.ceil(left);u<=5;u++)b(0x60777c,u,.096,-5.195,.012,.004,10.39);
  {
    b(0x526e75,-8.517,.104,-5.165,6.646,.011,10.341);
    for(let i=0;i<=9;i++)b(0x405960,-8.586,.112,-.664-1.037*i,6.5,.009,.017);
    for(const z of labGates){
      b(ink,-5.48,.113,z,5.57,.014,.181);
      b(n?ice:gold,-5.48,.124,z,5.575,.01,.055);
      s.ring(chalk,-8.247,.124,z,.31,.026,turn);
    }
  }
  if(!n){
    b(0x486067,0,.104,-5.2,4.014,.009,2.011);
    for(const d of sides){
      b(dark,d*2.814,.105,-5.209,.198,.01,4.664);
      b(ice,d*2.814,.115,-5.209,.061,.009,4.657);
      b(brass,d*1.311,.106,-1.287,.057,.016,3.264);
    }
    for(const [x,z] of [[-2.813,-5.219],[2.813,-5.219],[0,-7.579],[0,-2.955]])
      s.ring(glow,x,.124,z,.354,.027,turn);
  }
  const dir=n===1?H.backGate:H.frontGate;
  b(dark,3.858,.108,dir,3.016,.018,.257);
  b(n===1?ice:gold,3.858,.12,dir,3.016,.01,.068);
  for(const v of [-1,1])b(glow,4.318,.124,dir+v*.111,.352,.014,.068,0,v*.69);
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
function tunnel(s,side,z,n){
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
    const label=labs[n].side;
    s.sign(label,0,3.191,.204,2.335,.421,0,side<0?'#74422b':'#146064');
    s.sign(labs[n].room,0,3.191,-.204,2.335,.421,Math.PI,'#164959');
  });
}
// Keep ground-floor directions separate from the equipment labels. During
// a bench shot only the latter belong in front of the instrument camera.
function deskDirection(s,n,draw){
  if(n===0)s.part({deskDirection:true},draw);
  else draw();
}
function instrumentHall(s,n){
  const b=s.box,tint=[teal,0x386182,0xad622f][n],accent=[ice,0xc8eaff,gold][n];
  const y=n===2?6.9:R;
  b(n===2?0xe4d6b5:0xbfd9d1,0,y/2,labBack,6.274,y,.223);
  for(const d of sides)b(oak,d*5.098,y/2,labBack,.183,y,.225);
  if(n===2)b(ink,0,5.701,labBack,labWall*2+.151,2.507,.248);
  b(tint,0,2.151,labBack+.154,6.263,4.299,.156);
  if(n!==1){
    const board=(n+1)+'F   '+labs[n].theme;
    b(dark,0,2.249,labBack+.262,5.919,3.187,.106);
    deskDirection(s,n,()=>s.sign(board,0,3.272,labBack+.325,4.073,.68,0,n?'#854624':'#155357'));
    for(let j=-10;j<=10;j++){
      const h=.26+.717*(1+Math.cos(j*.92))*.5;
      b(j%3?teal:accent,j*.244,1.933,labBack+.335,.085,h,.058);
    }
  }
  if(n===0)entrance(s);
  else{
    b(n===1?0x97b6b3:0xd6c9a4,0,y/2,.013,labWall*2+.12,y,.218);
    for(const d of sides)for(let j=0;j<7;j++){
      b(j%2?dark:oak,d*(2.301+j*.416),2.137,-.165,.089,4.206,.214);
    }
    b(tint,0,2.345,-.137,4.809,1.811,.123);
    s.sign((n+1)+'F   '+labs[n].theme,0,2.68,-.209,4.16,.68,Math.PI,n===1?'#203d5a':'#774027');
    s.sign(n===1?'左後方樓梯通往三樓':'←  樓梯下樓',0,1.979,-.209,3.834,.427,Math.PI,'#193c48');
  }
  // The two lower storeys open onto different benches in the same bay.
  {
    for(const [a,c] of [[labBack,labGates[1]-jamb],[labGates[1]+jamb,labGates[0]-jamb],[labGates[0]+jamb,.067]]){
      const z=(a+c)/2,w=c-a;
      b(0xbbd0c5,-labWall,2.281,z,.263,R,w);
      b(dark,-labWall,.334,z,.389,.455,w+.019);
      b(tint,-labWall,2.211,z,.33,2.55,w-.179);
      for(const d of sides)b(oak,-labWall+.165,2.184,z+d*(w-.29)/2,.163,4.269,.108);
    }
    for(const z of labGates){
      tunnel(s,-1,z,n);
      b(0xc9d9c6,-labWall,4.232,z,.263,.604,2*jamb);
    }
    s.sign((n+1)+'F',-labWall+.185,2.12,-5.267,1.24,.868,turn,'#12343f');
  }

  // The upper floors have only one door each, facing a level landing.
  const z=n===1?H.backGate:H.frontGate,w=H.opening;
  for(const [a,c] of [[labBack,z-w],[z+w,.06]]){
    b(0xb9d8d1,labWall,R/2,(a+c)/2,.254,R,c-a);
    b(dark,labWall,.31,(a+c)/2,.32,.403,c-a);
    b(tint,labWall-.137,3.375,(a+c)/2,.058,.219,c-a);
  }
  for(const d of sides)b(dark,labWall,1.603,z+d*w,.414,3.167,.16);
  b(ink,labWall,3.749,z,.426,1.68,2*w+.15);
  b(accent,labWall,2.907,z,.462,.072,2*w+.18);
  for(const d of sides)s.sign(d>0?['1F 波與光','2F 探測','3F 能源'][n]:['↑ 2F 觀測','樓梯間','↓ 2F 觀測'][n],
    labWall+d*.223,3.341,z,1.988,.552,d*turn,'#143442');
  // A projecting direction blade remains readable at eye height from
  // the centre of each storey, on the solid pier beside the opening.
  deskDirection(s,n,()=>s.group(labWall-.167,0,n===1?-6.607:-3.841,-turn,()=>{
    b(dark,0,2.173,0,2.377,1.627,.071);
    for(const [i,label] of ['3F  電磁與能源','2F  粒子與探測','1F  波與光'].entries()){
      s.sign(label,0,2.673-i*.493,.046,2.23,.444,0,n===2-i?'#a55524':'#123d49');
    }
    s.sign(n===1?'←  樓梯':'樓梯  →',0,1.138,.031,2.126,.391,0,'#00645b');
  }));
  if(n<2){
    // A paired beam line hung from the slab, with octagonal magnet packs.
    const cy=3.842;
    b(chalk,0,4.368,-5.231,10.495,.219,10.546);
    for(let k=-3;k<=3;k++)b(ink,k*1.514,4.209,-5.213,.095,.13,10.432);
    if(n===1){
      for(const r of [3.025,3.322])s.ring(r>3.1?brass:ice,0,cy,-5.21,r,.052,turn);
      for(let k=0;k<20;k++){
        const a=k*Math.PI/10,u=3.188*Math.sin(a),v=-5.21+3.188*Math.cos(a);
        b(k%5?teal:copper,u,cy,v,.585,.312,.543,0,a);
        b(glow,u,cy-.16,v,.126,.025,.479,0,a);
        if(k%2===0)b(rail,u,4.093,v,.043,.409,.043);
      }
    }else for(const d of sides){
      b(ink,d*2.011,4.106,-5.268,.486,.186,9.311);
      b(glow,d*2.011,4.004,-5.268,.236,.038,9.299);
    }
  }else dome(s);
}

// Only the far face of the portal is drawn inside the opening. Park
// the near face behind the jamb so handles cannot appear twice.
function slide(leaves,door,p){
  if(!Number.isFinite(p?.x)||!Number.isFinite(p.z))return;
  const inside=p.room===door.id;
  const [u,v]=inside?[p.x-door.hall.x,p.z]:door.site.local(p.x,p.z);
  const distance=Math.hypot(Math.max(0,Math.abs(u)-door.half),v,p.elevation??0);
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
    b(0xbbd7ce,x,2.235,.023,labWall-edge,4.47,.314);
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
  b(ink,0,3.692,0,3.527,1.52,.448);
  b(dark,0,2.832,.446,3.625,.694,1.398);
  b(oak,0,2.861,-.292,3.361,.586,.142);
  s.sign('出口  ·  中央廣場',0,2.842,-.374,3.162,.496,Math.PI,'#075352');
  // Reprise the five mounts along the inside header. These are inlaid
  // shapes, not text on the back of the street sign. Clear of both leaves.
  for(const t of sides){
    b(teal,t*1.791,1.763,-.329,.243,3.326,.08);
    b(gold,t*1.752,1.763,-.374,.054,3.222,.021);
    b(brass,t*1.585,3.223,-.365,.514,.088,.076,0,0,-t*.522);
  }
  b(brass,0,3.348,-.272,2.997,.445,.114);
  b(dark,0,3.348,-.349,2.921,.36,.06);
  const stripe=(c,x,h=.181,w=.043,y=3.347)=>b(c,x,y,-.393,w,h,.023);
  for(const t of sides){
    stripe(gold,.854+.051*t);
    s.ring(ice,-.027+.088*t,3.347,-.39,.067,.019);
  }
  s.ring(ice,.429,3.347,-.39,.112,.025);
  for(let j=0;j<4;j++)stripe(0xe3aaf8,-.36-.058*j,[.104,.216,.138,.077][j]);
  stripe(0xffb189,-.884,.198,.241);stripe(ink,-.884,.023,.18,3.395);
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
function wing(s,d,n){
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
  for(const z of n===1?[-.203]:[-.203,labBack+.187]){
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
    s.sign(labs[n].side,mid*d,2.194,z+dir*.193,2.98,.538,z< -1?0:Math.PI,'#123a49');
  }
}
// A separate stair hall keeps the detector and the other
// experiment footprints outside the up and down routes.
function stairs(s){
  const {front,back,width,flights,steps,frontGate,backGate}=H;
  const b=s.box,mid=(labWall+labEdge)/2,w=labEdge-labWall;
  const rise=R/steps,run=(front-back)/steps;
  const line=(a,p,q,r=.047)=>s.tube(a,p,q,r,r,6);
  for(const [n,z0,z1] of [[0,front,0],[1,labBack,back],[2,front,0]]){
    const y=n*R;
    b(rail,mid,y-.053,(z0+z1)/2,w,.294,z1-z0);
    b(birch,mid,y+.076,(z0+z1)/2,w,.036,z1-z0);
    b(n===1?ice:gold,mid,y+.098,n===1?backGate:frontGate,w,.012,.094);
    const z=n===1?labBack+.185:-.179;
    s.sign((n+1)+'F   '+labs[n].theme,mid,y+2.367,z,4.886,.856,n===1?0:Math.PI,'#0b4b52');
    const note=n===1?'← 一樓    三樓 →':n===2?'← 往二樓':'往二樓 →';
    s.sign(note,mid,y+1.468,z,3.753,.665,n===1?0:Math.PI,'#813f20');
    if(n!==1){
      const x=flights[n===0?1:0];
      for(const d of sides)b(ink,x+d*1.23,y+.644,front+.052,.079,1.114,.095);
      for(const lift of [.219,.524,1.117])b(lift>1?oak:teal,x,y+lift,front+.059,2.773,.086,.093);
    }
  }
  for(const [n,x] of flights.entries()){
    const dir=n?1:-1,start=n?back:front,base=n*R+.094;
    for(let j=0;j<steps;j++){
      const edge=start+dir*run*j,h=base+(j+1)*rise;
      b(ink,x,h-.154,edge+dir*run/2,width,.254,run);
      b(j%4?birch:0xffda92,x,h-.026,edge+dir*run/2,width,.052,run);
      b(n?ice:gold,x,h-.058,edge-dir*.002,width,.049,.012);
      for(const d of sides)if(j%4===0||j===steps-1)b(ink,x+d*(width/2-.061),h+.482,edge+dir*run/2,.065,1.024,.065);
    }
    for(const d of sides)for(const height of [-.194,.491,1.048]){
      const u=x+d*(width/2-.06),y=base+height;
      line(height>1?gold:ink,[u,y,start],[u,y+R,start+dir*(front-back)],height<0?.114:.054);
    }
    // Route arrows are on the wall, not on the glass across the stairs.
    s.sign(n?'3F  電磁與能源':'2F  粒子與探測',x,base+3.14,start-dir*.022,2.562,.527,n?Math.PI:0,'#064859');
    for(const d of sides)line(dark,[x+d*.989,base+3.377,start],[x+d*.989,base+4.243,start],.024);
    s.sign(n?'2F  粒子與探測':'1F  波與光',x,base+R+2.994,start+dir*(front-back),2.553,.493,n?0:Math.PI,'#813d25');
  }
  // A full-height service court, visible behind the mullions from
  // both landings. The instrument casings remain outside the walk.
  for(const z of [labBack,.012])b(0xbad8cf,mid,1.5*R,z,w+.12,3*R,.231);
  b(0xe5efe2,mid,3*R,-5.177,w+.106,.217,10.718);
  b(0x80aeb4,labEdge+1.985,1.5*R,-5.205,.192,3*R,10.64);
  for(const z of [labBack,0])b(rail,labEdge+.919,1.5*R,z,2.223,3*R,.246);
  b(rail,labEdge+1.012,3*R,-5.207,2.235,.22,10.711);
  b(rail,mid,-.025,-5.18,w+4.26,.185,10.638);
  for(const z of [-8.77,-6.225,-4.222,-1.664]){
    line(teal,[labEdge+.969,.17,z],[labEdge+.969,3*R,z],.338);
    for(let i=0;i<7;i++)line(copper,[labEdge+.969,1.91*i+.777,z],[labEdge+.969,1.91*i+.866,z],.383);
  }
  for(let k=0;k<=7;k++)b(ink,labEdge,1.5*R,-.126-k*1.453,.124,3*R,.098);
  for(let i=0;i<3;i++){
    const y=R*i;
    b(ink,labEdge,y+.333,-5.192,.233,.662,10.45);
    b(0xbddcd4,labEdge,y+4.26,-5.192,.195,.599,10.45);
    s.pane(labEdge,y+2.308,-5.195,10.42,3.376,turn,0x9cccd6);
    b(0xf3fce1,labEdge-.147,y+3.963,-5.217,.07,.085,10.409);
  }
}

// A two-door pass-through prevents blind ends behind the instrument wall.
function workrooms(s,n){
  const b=s.box,mid=(labWall-labEdge)/2,w=labWall+labEdge,
    length=labBack-labNorth,cz=(labBack+labNorth)/2;
  const {theme,cases}=labs[n],tint=[teal,0x386182,0xb96e2f][n];
  b([0xa0afa2,0x66818a,0xcead82][n],mid,.006,cz,w,.176,length);
  b(chalk,mid,4.393,cz,w,.223,length);
  const run=labRuns[n];
  if(run.active)galleryEntrance(s,run,-labEdge,labWall,4.46,0xceded5);
  else b(0xceded5,mid,2.232,labNorth,w,.22+4.237,.214);
  for(const x of [-labEdge,labWall])b(teal,x,2.244,cz,.225,4.493,length);
  for(let k=0;k<12;k++){
    const u=labWall-.617-k*1.444;
    b(rail,u,.096,cz,.014,.004,length);
    b(ink,u,4.213,cz,.088,.142,length);
    if(!run.active||Math.abs(u-run.x)>run.gate+.22)b(k%2?rail:oak,u,2.137,labNorth+.156,.098,4.272,.166);
    if(k%2===0)b(glow,u,4.102,cz,.176,.065,length-.673);
  }
  for(const d of sides){
    const x=d*labPort;
    const film=d>0?cases.at(-1)[0]:cases[0][0];
    b(ink,x,3.752,labBack,2.084,1.628,.273);
    b(gold,x,2.94,labBack,.956*2,.068,.382);
    for(const t of sides)b(ink,x+t*.936,1.525,labBack,.133,3.025,.347);
    deskDirection(s,n,()=>s.sign('↑ '+film,x,3.349,labBack+.149,1.989,.509,0,'#173c4b'));
    s.sign('↑ 回主廳',x,3.349,labBack-.149,1.985,.509,Math.PI,'#0b5557');
    b(tint,x,.106,labBack-.206,.131,.015,2.942);
  }
  b(tint,0,2.147,labBack-.141,6.257,4.294,.106);
  s.sign((n+1)+'F    '+theme,0,2.28,labBack-.205,4.367,.814,Math.PI,'#173947');
  if(run.active){
    b(ink,run.x,3.611,labBack-2.404,2.635,.651,.143);
    for(const d of sides){
      b(rail,run.x+d*1.105,4.064,labBack-2.404,.057,.611,.061);
      s.sign(d>0?'↑ '+run.items[0].record.title:'回主廳 ↑',run.x,3.611,labBack-2.404+d*.076,2.573,.504,d>0?0:Math.PI,'#134554');
    }
  }
  for(const [name,x,z,a,d,,kind] of cases){
    b(dark,x,.204,z,2*a,.212,2*d);
    b(tint,x,.361,z,2*a-.07,.103,2*d-.063);
    b(birch,x,.442,z,2*a-.136,.079,2*d-.118);
    b(dark,x,2.191,labNorth+.249,run.active?5.53:6.823,3.728,.142);
    for(const t of sides)b(tint,x+t*(run.active?2.438:3.116),2.196,labNorth+.338,.119,3.163,.072);
    // Keep labels above the silhouette, including the taller cutaway.
    const labelZ=kind==='detector'?z+1.151:labNorth+.336;
    if(kind==='detector'){
      b(dark,x,3.759,labelZ-.062,3.38,.625,.112);
      for(const k of sides)b(rail,x+k*1.534,4.127,labelZ-.052,.068,.399,.072);
    }
    s.sign(name,x,3.757,labelZ,3.298,.565,0,'#143644');
    b(tint,x,1.289,labNorth+.336,run.active?4.92:5.455,.079,.061);
    s.group(x,.49,z,0,()=>({wave,prism,ringLab,detector,generator,solar})[kind](s));
  }
}
function wave(s){
  // A physical wave machine. All the rods are equal in length, with
  // different angles about the same shaft at this frozen instant.
  const b=s.box;
  for(const x of [-2.553,2.553])b(ink,x,.546,0,.109,1.086,.511);
  s.tube(brass,[-2.601,1,0],[2.601,1,0],.094,.094,9);
  for(let i=-12;i<=12;i++){
    const u=i*.203,a=.81*Math.cos(i*Math.PI/6),y=.92*Math.sin(a),z=.92*Math.cos(a);
    s.tube(rail,[u,1-y,-z],[u,1+y,z],.027,.027,5);
    s.oval(i%6?ice:gold,u,1+y,z,.082,.082,.082);
    s.oval(teal,u,1-y,-z,.054,.054,.054);
    b(i%6?dark:teal,u,.008,1.015,.022,.025,i%6?.126:.224);
  }
}
function prism(s){
  const b=s.box;
  b(ink,0,.201,0,5.289,.333,1.615);
  b(rail,0,.408,0,5.28,.101,1.488);
  b(dark,-2.102,.916,0,.746,.828,.73);
  s.tube(brass,[-1.764,.937,0],[-1.53,.937,0],.243,.204,9);
  for(const dz of [-.375,.375]){
    const P=[[-1.027,.492,dz],[.442,.492,dz],[-.29,1.824,dz]];
    s.glassFace(0x92f4f7,...P);
    P.forEach((a,i)=>s.tube(ice,a,P[(i+1)%3],.037,.037,6));
    if(dz>0)for(const [a,h] of P)s.tube(teal,[a,h,-dz],[a,h,dz],.036,.036,6);
  }
  s.tube(glow,[-1.548,.937,.01],[-.778,.937,.01],.055,.055,6);
  s.tube(glow,[-.778,.937,.01],[.183,.888,.01],.042,.042,6);
  b(dark,2.269,.988,0,.141,1.259,.964);
  const colors=[0xfa7455,0xffb447,0xffee63,0x50d986,0x69ceff,0x6394fb,0xb477f2];
  colors.forEach((c,i)=>{
    const y=.854-i*.065;
    s.tube(c,[.184,.888,.01],[2.189,y,.01],.02,.031,5);
    b(c,2.188,y,.039,.114,.061,.522);
  });
}
function ringLab(s){
  // Incline the cutaway towards visitors. The magnet axes follow the
  // two beam pipes and each pair is braced down to the plinth.
  const tilt=.452,sy=Math.sin(tilt),cz=Math.cos(tilt),h=1.366;
  for(const r of [1.873,2.124])s.ring(r<2?gold:ice,0,h,0,r,.076,turn+tilt);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10,u=Math.sin(a),v=Math.cos(a);
    const x=2.018*u,y=h-2.018*sy*v,z=2.018*cz*v;
    const angles=[Math.asin(sy*v),Math.atan2(u,cz*v),Math.atan2(sy*u,cz)];
    s.box(i%5?teal:copper,x,y,z,.384,.389,.568,...angles);
    s.box(ink,x,y-.263*cz,z-.263*sy,.372,.152,.672,...angles);
    s.box(i%5?ice:gold,x,y+.217*cz,z+.217*sy,.088,.053,.557,...angles);
    const tall=y-.287;
    if(i%2===0)s.box(rail,x,tall/2,z-.119,.206,tall,.273);
  }
  s.tube(rail,[-2.426,1.988,-1.325],[-.587,2.205,-1.717],.062);
  s.box(teal,-2.311,2.002,-1.346,.434,.335,.474);
  s.box(dark,-2.31,.93,-1.346,.214,1.86,.24);
}
function detector(s){
  const b=s.box;
  for(const d of sides)b(rail,d*1.299,.863,-.059,.271,1.691,1.174);
  for(const [j,tint] of [0x85dbd4,gold,0x497d9f,0xd2794a].entries()){
    const r=.324+j*.323;
    s.ring(tint,0,1.59,j*-.141+.591,r,.083);
    const n=6+j*4;
    for(let k=0;k<n;k++){
      const a=k*2*Math.PI/n;
      b(k%2?tint:teal,r*Math.sin(a),1.59+r*Math.cos(a),-.17,.615+.003*k,.215,1.06,0,0,-a);
    }
  }
  s.tube(ink,[0,1.59,-.754],[0,1.59,.714],.199,.188,12);
  s.oval(gold,0,1.59,.738,.085,.086,.055);
}
function generator(s){
  const b=s.box;
  s.tube(rail,[-2.55,1.23,0],[2.59,1.23,0],.144,.144,10);
  for(const x of [-1.286,-.172,.726,2.121])b(ink,x,.47,0,.199,.938,.778);
  s.group(-1.296,1.234,0,-turn,()=>{
    s.ring(teal,0,0,0,1.102,.069);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      b(i%2?ice:rail,.651*Math.sin(a),.651*Math.cos(a),0,.271,.849,.186,.38,0,-a);
    }
    s.tube(brass,[0,0,-.487],[0,0,.495],.336,.314,12);
  });
  for(const d of sides){
    const x=1.357+d*.772;
    s.tube(ink,[x-.077,1.232,0],[x+.077,1.232,0],.803,.803,14);
  }
  for(let i=0;i<7;i++)s.tube(i%2?gold:copper,[.668+i*.201,1.23,0],[.843+i*.201,1.23,0],.581,.581,12);
  b(teal,1.399,1.918,-.218,1.844,.246,.848);
}
function solar(s){
  const b=s.box;
  for(let i=-1;i<=1;i++){
    const x=i*1.609;
    b(ink,x,.562,0,.157,1.105,.327);
    b(rail,x,.081,0,.79,.129,1.331);
    b(ink,x,1.271,0,1.544,2.107,.128,-.416);
    for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
      const y=j*.401;
      b((i+j+k)%2?0x30639d:0x274978,x+k*.489,1.27+y*.915+.028,-y*.404+.081,.458,.36,.032,-.416);
    }
    if(i<1)s.tube(copper,[x,.422,.116],[x+1.608,.422,.116],.049,.049,7);
  }
}
function coils(s){
  const b=s.box;
  s.group(-10.542,0,-5.199,turn,()=>{
    b(dark,0,.403,0,4.659,.609,2.293);
    b(rail,0,1.002,0,4.421,.477,1.882);
    for(const h of [1.291,2.981])b(ink,0,h,0,3.018,.332,.708);
    for(const d of sides){
      const x=1.114*d;
      b(ink,x,2.133,0,.523,1.774,.615);
      const turns=d<0?6:12;
      for(let i=0;i<turns;i++){
        const h=1.443+1.355*i/turns;
        s.tube(d<0?copper:gold,[x,h,0],[x,h+1.112/turns,0],.541,.541,10);
      }
      s.tube(brass,[x,2.871,.429],[x,3.646,.429],.054);
      for(let i=0;i<4;i++)s.tube(chalk,[x,3.253+.098*i,.427],[x,3.303+.098*i,.427],.172,.161,9);
    }
    s.sign('變壓器    線圈與鐵芯',0,.885,.959,3.092,.461,0,'#193b43');
  });
}

export async function create(){
  const [draw,{countColumns,updateReadout,showNeedle,lineBench}]=await Promise.all([labPlan.renderer(),labDevices()]);
  const [x,z]=labFloor.position;
  const door=doors.find(d=>d.id===labFloor.id);
  let leaves;
  let lastSession,lastNote,lastEqual,lastCounts,lastMode,lastDisplay,lastLine;
  return {
    walks:[...labRuns.flatMap(run=>run.tours(labFloor)),...galleryTours(),labWalk()],
    fixtureAt(p){
      const action=labDevice(p);
      return action?.[0]==='labBench'?null:action;
    },
    *build(list){
      yield* exhibitionMeshes(list,labFloor,labRuns);
      const main=studio(list,0,0,0,46);
      main.group(x,0,z,0,()=>{
        floor(main,0);instrumentHall(main,0);wing(main,-1,0);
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
      const hall=studio(list,0,0,0,48);
      hall.group(x,0,z,0,()=>stairs(hall));
      hall.finish();
      yield;
      for(const n of labs.keys()){
        const deck=studio(list,0,0,0,46);
        deck.group(x,n*R,z,0,()=>{
          if(n){
            floor(deck,n);instrumentHall(deck,n);wing(deck,-1,n);
            if(n===2)coils(deck);
          }
          workrooms(deck,n);
        });
        deck.finish();
        yield;
      }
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
      const display=!visitor||visitor.elevation===R;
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
