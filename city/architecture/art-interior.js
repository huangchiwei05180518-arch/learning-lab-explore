import {galleryEntrance,exhibitionMeshes} from './exhibition-hall.js';
// A folded canopy filters daylight around a dark central theatre.
// No skyline cutouts. Each glazed opening looks into a deep, enclosed
// planting court. Film, ribs and planting are separate physical surfaces.
import {artFloor,artRun,artWork,artWalk,artPlan,opening,stageWall,stageRear,wingEdge,wingAisle,back} from './art-layout.js';
import {studio} from './studio.js';

const turn=Math.PI/2,wood=0x603849,bone=0xf2dfbf,ink=0x273947,brass=0xd7a758,
  glow=0xffedb8,night=0x352638,rose=0x914053,plum=0x472639;
const stains=[0xd5754d,0xf2c169,0xfcdb98,0x69bca9,0x438b98];
const colours=['#73334c','#336666'];
const sides=[-1,1];
const finish=side=>side<0?rose:0x206468;
const passage=0x244357;
function floor(s){
  const b=s.box;
  b(0xbc9273,0,.009,back/2+.542,25.72,.164,-back+1.42);
  b(0x77514a,0,.095,stageRear/2,stageWall*2,.011,-stageRear);
  // Warm cut-paper studio, cool projection room and slate rear gallery.
  // Joint lines and the brass loop sit proud of these three finishes.
  for(const side of sides)
    b(side<0?0xc8876f:0x7eaba2,side*(stageWall+wingEdge)/2,.088,stageRear/2,wingEdge-stageWall,.01,-stageRear);
  b(0x536f7b,0,.088,(stageRear+back)/2,wingEdge*2,.01,stageRear-back);
  // Short slats in the centre, large stonework tiles in the bright wings.
  for(let i=-12;i<=12;i++){
    const x=i*1.024,inside=Math.abs(x)<stageWall;
    b(0x415861,x,.093,(stageRear+back)/2,.019,.007,stageRear-back);
    if(!inside)b(x<0?0xa96058:0x568781,x,.093,stageRear/2,.019,.007,-stageRear);
    if(inside){
      for(const t of [0,.47])b(0x624142,x+t,.102,stageRear/2,.013,.005,-stageRear);
    }
  }
  for(let j=1;j<=13;j++){
    const z=back+j*1.064;
    for(const side of sides){
      const a=z>stageRear?stageWall:0;
      b(!a?0x415861:side<0?0xa96058:0x568781,side*(wingEdge+a)/2,.093,z,wingEdge-a,.006,.014);
    }
  }
  // An uninterrupted pair of brass inlays through both openings.
  for(const side of sides){
    const x=side*wingAisle;
    for(const t of sides){
      const d=.82*t;
      const line=t===1?0xf8d687:0xe0ae5e;
      b(line,x+side*d,.105,-8.01,.047,.009,8.936+2*d);
      b(line,(x+side*d)/2,.106,opening.z+d,wingAisle+d,.009,.047);
      b(line,(x+side*d)/2,.104,-12.48-d,wingAisle+d,.01,.047);
      b(line,side*(1.231+t*.128),.11,-1.354,.038,.008,2.71);
    }
    b(brass,side*3.379,.107,-6.549,.045,.007,5.938);
  }
  for(const [x,z,r] of [[0,-2.457,.891],[0,-11.9,.62],[-8.02,-6.486,.681],[8.02,-6.636,.681]]){
    s.ring(brass,x,.114,z,r,.027,turn);
    s.ring(glow,x,.113,z,r*.86,.014,turn);
  }
}
function portal(s,side){
  const b=s.box,w=opening.half,accent=finish(side);
  for(const [l,r] of [[stageRear,-w+opening.z],[w+opening.z,.159]]){
    const u=side>0?l-opening.z:opening.z-r,v=side>0?r-opening.z:opening.z-l;
    b(0x523144,(u+v)/2,3.342,0,v-u,6.684,.284);
    b(bone,(u+v)/2,2.464,-.156,v-u,4.928,.05);
    b(wood,(u+v)/2,.316,0,v-u,.437,.424);
    b(brass,(u+v)/2,.49,0,v-u,.026,.443);
    for(let t=u+.33;t<v-.1;t+=.521)b(0x733c4b,t,2.578,.162,.064,4.09,.096);
  }
  b(wood,0,5.38,0,2*w,3.056,.33);
  for(const t of sides){
    b(accent,t*w,1.59,0,.213,3.18,.52);
    b(accent,t*(w+.135),1.68,.207,.138,3.36,.107);
    b(brass,t*(w+.224),1.66,.213,.034,3.32,.106);
    b(brass,t*(w-.113),1.54,0,.043,3.08,.562);
    b(brass,t*w,.298,0,.289,.396,.557);
  }
  // A true arch with a shaped soffit and a smaller brass reveal.
  for(let i=0;i<14;i++){
    const pt=(n,z)=>[w*Math.cos(n*Math.PI/14),2.892+1.025*Math.sin(n*Math.PI/14),z];
    const a=pt(i,.193),c=pt(i+1,.193);
    const d=pt(i+1,-.193),e=pt(i,-.193);
    s.face(wood,a,[a[0],4.148,.193],[c[0],4.148,.193],c);
    s.face(wood,d,[d[0],4.148,-.193],[e[0],4.148,-.193],e);
    s.face(accent,a,c,d,e);
    s.tube(brass,a,c,.073,.073,6);
    s.tube(brass,d,e,.05,.05,6);
  }
  // The fanlight carries the colour of the room beyond. Keep all panes
  // above the hanging sign and leave the arched passage open below it.
  for(let i=0;i<10;i++){
    const edge=n=>[1.045*Math.cos(n*Math.PI/10),3.134+.696*Math.sin(n*Math.PI/10),0];
    const a=edge(i),c=edge(i+1);
    const tint=i%2?accent:side<0?0xde7851:0x63bba7;
    s.face(tint,[0,3.134,0],a,c);
    s.face(tint,[0,3.134,0],c,a);
    s.tube(brass,[0,3.134,0],a,.016,.016,5);
    s.tube(brass,a,c,.021,.021,5);
  }
  for(const d of sides)s.tube(brass,[d*.779,3.124,0],[d*.779,3.69,0],.023);
  b(brass,0,2.888,0,2.14,.486,.158);
  for(const t of sides){
    const label=t===1?(side<0?'剪影工坊':'試映室'):'光影展廳';
    s.sign(label,0,2.888,t*.086,2.058,.417,t===1?0:Math.PI,t===1?colours[+(side>0)]:'#593045');
  }
}
function pendant(s,x,z,y,h){
  s.tube(brass,[x,y,z],[x,h,z],.021,.02,6);
  s.tube(0xf8c883,[x,y-.296,z],[x,y+.282,z],.165,.165,12);
  for(const t of sides)s.tube(ink,[x,y+t*.266,z],[x,y+t*.337,z],.189,.174);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    s.box(brass,x+.167*Math.sin(a),y,z+.167*Math.cos(a),.018,.59,.016);
  }
  s.pool(0x39271e,x,.125,z,1.14,1.14);
}
function theatre(s){
  const b=s.box;
  b(plum,0,3.341,stageRear,stageWall*2,6.68,.212);
  b(0x884356,0,2.256,stageRear-.116,stageWall*2,4.522,.057);
  // Keep the back of the stage clear for a walk around the screen.
  for(const d of sides){
    const edge=1.72;
    const mid=d*(edge+stageWall)/2;
    b(plum,mid,3.214,.016,stageWall-edge,6.406,.262);
    b(wood,d*edge,1.76,0,.215,3.562,.51);
    b(brass,d*(edge-.121),1.76,0,.042,3.547,.521);
    b(bone,d*edge,1.73,.623,.307,3.463,1.128);
    s.group(d*stageWall,0,opening.z,-d*turn,()=>portal(s,d));
    for(const z of [-1.09,-6.147,-8.839]){
      const x=d*(stageWall-.322);
      b(brass,x,2.378,z,.031,3.16,.151);
      b(glow,x-d*.022,2.378,z,.044,2.931,.111);
    }
    for(let k=0;k<4;k++){
      const x=d*(4.61-k*.76);
      b(k%2?rose:wood,x,2.552,-.168,.438,4.096,.051);
      b(brass,x,2.552,-.206,.044,3.5,.024);
    }
    for(const z of [-2.041,-5.812,-8.916])pendant(s,d*4.221,z,3.414,5.642);
  }
  b(plum,0,4.936,0,3.506,3.429,.38);
  b(wood,0,3.204,.317,3.817,.551,1.756);
  b(brass,0,3.186,-.263,3.593,.526,.09);
  // Leave the street visible behind the lintel. Park both leaves against
  // the returns so a walker never crosses a pane or decorative backing.
  b(brass,0,2.617,.351,3.201,.522,.189);
  s.exitInlay(2.584,.246,3.093,brass,0x693751,'#562a42');
  for(const d of sides){
    b(ink,d*1.641,1.266,.012,.116,2.371,.092);
    b(brass,d*1.602,1.227,-.092,.041,2.251,.042);
  }
  // Ribs rise behind one another towards the proscenium, like stage flats.
  for(let k=0;k<12;k++){
    const a=(k-6)*Math.PI/19,c=a+Math.PI/19;
    const step=t=>[6.306*Math.sin(t),3.259+2.962*Math.cos(t)];
    const [x,y]=step(a),[u,v]=step(c);
    const slope=Math.atan2(v-y,u-x);
    b(k%2?0x442a40:0x39283e,(u+x)/2,(y+v)/2,-5.174,Math.hypot(u-x,v-y)+.048,.171,10.789,0,0,slope);
    for(const z of [-.74,-3.62,-6.5,-9.38]){
      s.tube(wood,[x,y-.121,z],[u,v-.121,z],.117,.117,6);
      s.tube(brass,[x,y-.241,z],[u,v-.241,z],.027,.027,5);
    }
  }
}
function court(s){
  const b=s.box;
  b(ink,0,.426,0,3.138,.872,.43);
  b(brass,0,.842,0,3.24,.086,.61);
  b(ink,0,5.111,0,3.123,2.224,.373);
  b(0xc3dad3,0,2.816,-2.329,3.23,5.76,.124);
  b(0x9abfb7,0,.265,-1.332,3.177,.266,2.339);
  b(bone,0,4.242,-1.332,3.177,.384,2.454);
  for(const side of sides){
    b(ink,side*1.539,2.361,0,.144,3.266,.38);
    b(0x95b0a4,side*1.606,2.318,-1.262,.174,3.842,2.382);
    b(brass,side*.847,2.401,.105,.053,3.042,.104);
  }
  for(const [x,y,z] of [[-1.127,2.311,-1.616],[.425,3.47,-1.234],[.989,1.818,-.738],[-.653,1.548,-.722]]){
    s.tube(0x5b5850,[x-.216,.317,z],[x,y,z],.042,.018,6);
    for(const t of sides){
      for(let i=0;i<3;i++){
        const a=x+t*(.183+i*.068),h=y-i*.389;
        s.tube(0x475c51,[x-.062,h-.351,z],[a,h,z],.023,.011,5);
        s.oval([0x659883,0x63826d,0x9da665][i],a,h,z,.381,.173,.247,0,0,t*.411);
      }
    }
  }
  b(brass,0,3.383,.067,3.075,.049,.123);
  s.pane(0,2.438,.045,3.087,3.313,0,0xbadae6);
  for(const i of [-1,0,1])s.pane(i*.941,3.698,.025,.92,.584,0,stains[i+1]);
}
// The side rooms open onto the rear gallery. Keep the full sightline
// through the rear windows and seat both jambs on existing wall ends.
function galleryGate(s,side,axis,w){
  const b=s.box,accent=finish(side),z=stageRear,y=2.591,lane=side*wingAisle;
  b(ink,axis,3.002,z,w,.789,.365);
  for(const d of sides){
    const x=axis+d*(w/2-.079);
    b(accent,x,1.646,z,.191,3.13,.342);
    b(brass,x-d*.087,1.381,z,.037,2.546,.388);
    b(brass,x,.297,z,.228,.381,.401);
    b(brass,axis,2.637,z+d*.202,w,.049,.072);
    b(d>0?passage:accent,axis,3.003,z+d*.195,w-.177,.655,.063);
    for(const t of sides){
      const u=axis+t*(w/2-.17);
      s.tube(brass,[u,2.207,z+d*.145],[u-t*.641,2.626,z+d*.145],.057,.057,6);
      for(let i=0;i<4;i++){
        const q=axis+t*(1.623+i*.47);
        b(i%2?brass:glow,q,2.984,z+d*.247,.166,.166,.035,0,0,Math.PI/4);
      }
    }
    b(brass,lane,y,z+d*.241,2.081,.514,.066);
  }
  b(glow,axis,2.593,z,w-.488,.037,.094);
  b(ink,lane,y,z,2.062,.493,.441);
  s.sign('倍率長廊',lane,y,z+.284,1.992,.461,0,'#244357');
  s.sign(side<0?'剪影工坊':'試映室',lane,y,z-.284,1.992,.461,Math.PI,colours[+(side>0)]);
}
function wing(s,side){
  const b=s.box,axis=side*(wingEdge+stageWall)/2,w=wingEdge-stageWall;
  b(bone,axis,2.941,.015,w,6.026,.259);
  // Openings through the outer wall, dimensioned to the plan's plant courts.
  for(const [a,c] of [[back,-12.654],[-9.536,-4.071],[-.953,.15]]){
    b(bone,side*wingEdge,3.02,(a+c)/2,.309,6.177,c-a);
    b(ink,side*(wingEdge-.14),.355,(a+c)/2,.14,.519,c-a);
  }
  for(const z of [-11.095,-2.512]){
    s.group(side*wingEdge,0,z,-side*turn,()=>court(s));
    s.pool(0x34463b,side*(wingEdge-1.38),.112,z,1.652,1.413);
  }
  const accent=finish(side);
  b(accent,axis,4.438,-.159,w,.361,.168);
  for(let i=-4;i<=4;i++){
    const x=axis+i*.721;
    b(i%2?0xe7cca8:0xf4e5cb,x,2.393,-.138,.639,3.682,.128);
    b(stains[(i+4)%5],x,2.444,-.217,.391,2.71-Math.cos(i)*.87,.031);
    s.ring(brass,x,2.517,-.266,.282,.031);
  }
  // Staggered sail sections and thin glazing have continuous opaque backing.
  b(0xd6ece4,axis,5.879,back/2,w+.04,.21,-back+.364);
  for(let j=0;j<5;j++){
    const z=-1.538-j*2.947;
    s.tube(ink,[axis-w/2,4.523,z+1.323],[axis+w/2,4.523,z+1.323],.067,.067,6);
    for(let i=0;i<7;i++){
      const a=i/7,c=(i+1)/7;
      const x=axis+w*(a-.5),u=x+w/7;
      const h=t=>4.691+.661*Math.sin(Math.PI*t)+.25*t;
      const low=(x,t)=>[x,h(t),z+1.471];
      const high=(x,t)=>[x,h(t)+.336,z-1.486];
      const color=(j+i)%4===0?stains[(j+i*2)%5]:i%2?0xbfd6cf:0xe3eee4;
      s.glassFace(color,low(x,a),high(x,a),high(u,c),low(u,c));
      s.tube(ink,low(x,a),low(u,c),.058,.058,6);
      s.tube(brass,low(x,a),high(x,a),.027,.027,5);
      if((i+j)%3===1){
        s.face(color,low(x,a),high(x,a),high(u,c),low(u,c));
      }
    }
    if(j===1||j===3)pendant(s,axis,z,3.792,5.461);
  }
  for(const z of [-.591,-4.36,-9.053,-13.713]){
    b(accent,side*(wingEdge-.188),2.185,z,.134,4.232,.28);
    s.tube(ink,[side*(wingEdge-.186),3.67,z],[side*(wingEdge-1.29),4.761,z],.061);
  }
  galleryGate(s,side,axis,w);
}
function rear(s){
  const b=s.box,mid=(back+stageRear)/2,w=stageRear-back;
  if(artRun.active)galleryEntrance(s,artRun,-12.868,12.868,6.21,0x24505b);
  else b(0x24505b,0,3.104,back,25.736,6.235,.22);
  b(bone,0,4.61,mid,stageWall*2+.097,.186,w+.137);
  if(!artRun.active)b(wood,0,.314,back+.123,25.423,.405,.198);
  for(const side of sides){
    b(ink,side*stageWall,5.331,mid,.286,2.412,w+.112);
    b(ink,side*stageWall,3.921,mid,.382,.473,w);
    b(glow,side*stageWall,3.656,mid,.255,.062,w-.19);
    for(let k=0;k<4;k++){
      const x=side*(4.84+2.031*k);
      if(artRun.active&&Math.abs(x-artRun.x)<artRun.gate+1.46)continue;
      b(brass,x,2.232,back+.143,.049,3.249,.061);
      b(0x3b6c71,x+.391*side,2.232,back+.131,.58,2.918,.036);
      s.ring(0xe4bc79,x+.85*side,2.27,back+.197,.54,.033);
    }
    s.sign(side<0?'剪影工坊  →':'←  試映室',side*3.288,2.292,stageRear-.159,2.792,.47,Math.PI,colours[+(side>0)]);
  }
  if(artRun.active){
    const {x}=artRun;
    b(ink,x,3.618,stageRear,3.124,.601,.138);
    for(const d of sides){
      b(brass,x+1.367*d,4.898,stageRear,.05,2.585,.056);
      s.sign(d>0?'↑ '+artRun.items[0].record.title:'回試映室 ↑',x,3.616,stageRear+.075*d,3.016,.511,d>0?0:Math.PI,'#5f2640');
    }
  }
  for(let i=-6;i<=6;i++){
    b(ink,i*.79,4.385,mid,.105,.302,w);
    if(i%2)b(glow,i*.79,4.217,mid,.072,.047,w-.38);
  }
  for(let i=0;i<5;i++)s.ring(stains[i],(i-2)*.393,2.39,stageRear-.167,1.01-i*.123,.039);
}
export async function create(shadow){
  const draw=await artPlan.renderer();
  return {
    walks:[...artRun.tours(artFloor),artWalk()],
    fixtureAt(p){
      const item=artWork(p);
      return item?.[0]==='city-museum-shadow'?null:item;
    },
    *build(list){
      yield* exhibitionMeshes(list,artFloor,[artRun]);
      const house=studio(list,0,0,0,48);
      floor(house);theatre(house);rear(house);
      house.finish();
      yield;
      for(const side of sides){
        const daylight=studio(list,0,0,0,48);
        wing(daylight,side);
        daylight.finish();
        yield;
      }
      const art=studio(list,0,0,0,56);
      art.shadow=shadow;
      draw(art);
      art.finish();
      yield;
    },
    present(group,d=3){
      shadow.project(group,d);
      for(const mesh of group.children)if(mesh.userData.artDistance)mesh.visible=mesh.userData.artDistance===d;
    }
  };
}
