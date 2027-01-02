import {galleryEntrance,exhibitionMeshes} from './exhibition-hall.js';
// Island museum. The wing openings are the same apertures as the walk
// graph. Frosted, backlit vaults are opaque from above, even at grazing angles.
import {doors} from '../places.js?v=island-streets-1';
import {studio} from './studio.js';
import {displayCase} from './museum-collections.js';
import {westRear,museumRuns,collections,rotunda,rampHeight,galleryRise as R,exhibits,galleryWidth,doorways,columnStations,museumFloor,museumWalk,galleryDevice} from './museum-layout.js';

const half=galleryWidth/2,turn=Math.PI/2,gold=0xd2aa68,dark=0x423834,
  bone=0xf2e6cd,iron=0x224747,light=0xffefc6;
function column(s,x,z,color){
  s.tube(color,[x,.135,z],[x,4.474,z],.143,.112,12);
  for(const [y,h,r,c] of [[.174,.173,.214,dark],[.292,.081,.19,gold],[3.4,.084,.149,gold],[3.58,.244,.181,color],[3.772,.17,.217,dark]]){
    s.tube(c,[x,y-h/2,z],[x,y+h/2,z],r,r,12);
  }
}
function floor(s,zone){
  const b=s.box,art=zone.centre===0,theatre=zone.id==='shadow';
  const tile=art?0xdac9ac:theatre?0x704d49:0x8c9b8a;
  b(tile,0,.012,-5.19,galleryWidth,.164,10.722);
  // Inlays let the eye follow the path across the three different finishes.
  const line=art?0xbdab95:theatre?0x573639:0x789080;
  for(let i=-4;i<=4;i++)b(line,i*1.138,.096,-5.119,.012,.0036,10.36);
  for(let i=1;i<9;i++)b(line,0,.0961,-i*1.139,10.28,.0038,.012);
  for(const side of [-1,1]){
    const u=side*3.131;
    b(zone.accent,u,.098,-5.105,.054,.005,9.566);
    b(gold,u+side*.067,.098,-5.105,.024,.005,9.566);
    for(const {z,half:w} of doorways(zone.centre||side)){
      if(!art&&side===Math.sign(zone.centre))continue;
      for(const t of [-1,1]){
        b(zone.accent,4.184*side,.099,z+t*(w-.21),2.092,.006,.072);
        b(gold,4.184*side,.099,z+t*(w-.112),2.092,.005,.027);
      }
    }
  }
}
function flatCeiling(s,zone){
  const b=s.box;
  // The theatre drapery and roller guides stay clear of the next slab.
  b(zone.id==='shadow'?0x583448:0xe6d7bd,0,R-.281,-5.135,galleryWidth,.345,10.834);
  for(const d of [-1,1]){
    b(zone.accent,d*4.969,4.682,-5.117,.554,.407,10.744);
    b(dark,d*3.338,4.678,-5.123,.223,.282,10.472);
    b(light,d*3.336,4.533,-5.168,.123,.036,9.669);
  }
  for(let i=0;i<5;i++){
    const z=-.545-i*2.367;
    b(zone.accent,0,4.784,z,10.389,.243,.164);
    if(i<4)b(zone.id==='shadow'?0x775050:light,0,4.726,z-1.182,5.915,.096,1.406);
  }
}
function vault(s,zone){
  const b=s.box,art=zone.centre===0,theatre=zone.id==='shadow';
  const frame=art?0x98714b:theatre?0x582339:iron;
  const side=art?0xe8d6ae:theatre?0x472136:0x47706b;
  // Ribbed barrel roof, with narrow clerestories and two opaque layers
  // behind the highlights. No cutout reveals the disconnected exterior.
  const curve=i=>{
    const a=(i-5)*Math.PI/16;
    return [5.03*Math.sin(a),1.93+4.77*Math.cos(a)];
  };
  for(const d of [-1,1]){
    b(side,d*4.67,4.604,-5.17,1.332,.25,10.794);
    b(frame,d*4.147,4.364,-5.176,.257,.301,10.8);
    b(light,d*4.16,4.194,-5.163,.107,.052,10.356);
    // Brace the mill wall at its columns, clear of both roller housings.
    const mill=(art&&d<0)||(zone.id==='industry'&&d>0);
    for(const z of mill?columnStations(-1):[-2.012,-5.376,-8.99]){
      s.tube(frame,[d*4.93,3.505,z],[d*4.104,4.301,z],.068);
      s.tube(gold,[d*4.936,3.79,z],[d*4.455,4.404,z],.028);
    }
  }
  for(let i=0;i<10;i++){
    const [u,y]=curve(i),[v,h]=curve(i+1);
    const a=Math.atan2(h-y,v-u);
    const tint=theatre?(i%2?0x483342:0x503346):art?(i%2?0x7eafb2:0x90b8ba):(i%2?0xd7e5da:0xc7ddda);
    b(tint,(u+v)/2,(y+h)/2,-5.153,Math.hypot(v-u,h-y)+.035,.121,10.987,0,0,a);
    b(frame,u,y-.071,-5.12,.052,.131,10.684);
    for(const z of [-.42,-2.757,-5.148,-7.538,-9.899]){
      s.tube(frame,[u,y-.169,z],[v,h-.169,z],.067,.067,6);
      if(art&&z> -9.83&&i>0&&i<9){
        const l=[u,y-.127,z],r=[v,h-.127,z-2.369];
        s.tube(0xb67f50,l,r,.021,.021,5);
        s.tube(0xb67f50,[u,y-.127,r[2]],[v,h-.127,z],.021,.021,5);
      }
    }
  }
  for(const dir of [-1,1])for(const z of [-2.745,-7.538]){
    const u=dir*2.701;
    s.tube(dark,[u,5.68,z],[u,4.16,z],.02);
    s.tube(frame,[u,4.309,z],[u,4.051,z],.081,.231,12);
    s.tube(light,[u,4.061,z],[u,4.015,z],.196,.196,12);
    s.pool(0x372f1d,u,.104,z,1.012,1.236);
  }
}
// Both mill shutters park above the real openings. Only the guides
// reach the floor, inside the jambs already used by galleryWalkable.
function millDoor(s,x,z,w){
  const {box:b,tube}=s,bronze=0xaa673e,steel=0x335d57;
  const span=2*w,y=3.927;
  tube(steel,[x,y,z-w-.12],[x,y,z+w+.12],.277,.277,16);
  for(let i=0;i<3;i++)b(i===2?bronze:steel,x,3.078-i*.076,z,.244,.067,span-.056);
  for(const d of [-1,1]){
    const edge=z+d*(w+.086);
    b(iron,x,1.519,edge,.42,2.824,.165);
    b(bronze,x,.338,edge,.438,.476,.196);
    b(gold,x,.589,edge,.441,.038,.195);
    for(const f of [-1,1]){
      const face=x+f*.218;
      b(bronze,face,1.927,edge,.032,2.632,.073);
      for(const h of [.768,1.883,2.974])
        tube(gold,[face,h,edge],[face+f*.03,h,edge],.034,.034,8);
      b(gold,face,3.372,z+d*(w-.315),.024,.044,.346);
    }
    for(const [u,metal] of [[w-.323,gold],[w-.075,bronze]])
      tube(metal,[x,y,z+d*u],[x,y,z+d*(u+.069)],.303,.303,12);
    b(iron,x,3.812,edge,.49,.706,.126);
    b(steel,x+d*.187,.104,z,.116,.009,span-.081);
    b(gold,x+d*.187,.111,z,.024,.007,span-.081);
  }
}
function passage(s,zone,other,d){
  const b=s.box,x=half*d,frame=other.accent;
  let last=-10.469;
  for(const {z,half:w} of [...doorways(d)].reverse()){
    const a=z-w,h=z+w;
    b(zone.wall,x,2.331,(last+a)/2,.207,4.702,a-last);
    b(dark,x, .204,(last+a)/2,.246,.232,a-last);
    b(zone.wall,x,4.031,z,.213,1.377,2*w+.006);
    for(const t of [-1,1]){
      const u=z+t*(w+.087);
      b(frame,x,1.871,u,.398,3.578,.174);
      b(gold,x,1.875,u-t*.083,.415,3.58,.036);
    }
    // Continue the brass threshold through both reveals. A lit soffit
    // separates the aperture from the adjacent solid wall at eye height.
    b(frame,x,3.38,z,.399,.487,w*2+.472);
    b(light,x,3.122,z,.305,.024,2*w-.147);
    b(gold,x,.105,z,.098,.008,2*w-.057);
    for(const n of [-1,1]){
      const target=n===-d?other:zone;
      s.sign(target.name,x+.211*n,3.365,z,2.057,.397,turn*n,target.ink);
    }
    if(other.id==='industry')millDoor(s,x,z,w);
    last=h;
  }
  b(zone.wall,x,2.331,(.179+last)/2,.206,4.702,.179-last);
  b(dark,x,.204,(.179+last)/2,.25,.238,.179-last);
}
function facade(s,door){
  const b=s.box;
  b(0xe9dbc3,0,5.212,.181,10.59,4.308,.345);
  const width=door.half+.252;
  for(const d of [-1,1]){
    b(0xe9dbc3,(half+width)*d/2,1.611,.181,half-width,3.219,.342);
    b(0x8c573d,d*width,1.669,.123,.231,3.339,.452);
    b(gold,d*(width-.099),1.669,-.113,.032,3.338,.047);
  }
  // The lettering sits on the lower bronze return, clear of the ceiling
  // and in the line of sight when turning around at the entrance.
  b(0x8c573d,0,2.936,.157,width*2+.46,.637,.299);
  b(0x694129,0,2.617,.131,width*2+.27,.522,.306);
  s.exitInlay(2.617,-.035,3.597,gold,0x70432b,'#5c3522');
  // The centre stays open to the plaza. Side windows remain diffused.
}
function frosted(s,x,y,z,w,h,yaw,tint){
  // A diffusing backing, mullions and a separate reflected band. It is
  // impossible to put the near plane behind the backing from the walkway.
  s.group(x,y,z,yaw,()=>{
    s.box(tint,0,0,-.053,w,h,.121);
    s.box(0xb5c6ba,0,-h*.343,.02,w,h*.314,.021);
    const p=w/2;
    s.face(0xe4ebe3,[-p*.91,-h*.261,.043],[-p*.739,-h*.261,.043],[p*.05,h*.434,.043],[-p*.121,h*.434,.043]);
    s.pane(0,0,.066,w,h,0,0xb8dedc);
    for(const d of [-1,0,1])s.box(0x46615e,d*(p-.027),0,.086,.08,h,.067);
    for(const d of [-1,1])s.box(iron,0,d*(h/2-.033),.082,w,.067,.099);
  });
}

function backdrop(s,zone){
  const {box:b,sign}=s,theatre=zone.id==='shadow',height=zone.level===2?7.081:R;
  const run=zone.centre<0&&museumRuns[zone.level];
  if(run?.active)s.group(-zone.centre,0,0,0,()=>
    galleryEntrance(s,run,zone.centre-half,zone.centre+half,height,zone.wall));
  else b(zone.wall,0,height/2,westRear,galleryWidth,height+.019,.172);
  const outer=Math.sign(zone.centre);
  b(zone.wall,0,height/2,.121,galleryWidth,height+.019,.17);
  b(zone.wall,outer*half,2.609,-5.166,.18,5.235,10.789);
  for(const x of [-3.723,0,3.723]){
    frosted(s,x,2.663,-.142,2.786,2.817,Math.PI,theatre?0xcfa999:0xcee0d7);
    b(theatre?0x471b2d:iron,x,1.197,-.171,2.971,.113,.411);
  }
  for(const z of [-.78,-4.632,-7.84,-9.824]){
    b(theatre?0x461529:iron,outer*4.994,2.243,z,.297,4.492,.202);
    b(gold,outer*4.828,2.544,z,.046,2.376,.082);
  }
  if(theatre){
    b(0x441833,0,4.379,-9.123,9.987,.556,.447);
    b(gold,0,4.053,-8.962,9.859,.06,.097);
    for(let i=-5;i<=5;i++)
      s.oval(i%2?0x762442:0x8b314c,i*.858,4.07,-9.056,.542,.314,.15);
  }else if(zone.id==='industry'){
    // Exposed lintels, masonry end wall and sawtooth side lights.
    const gap=run.active?run.gate+.125:0;
    for(const d of [-1,1]){
      const span=5.124-gap,x=d*(gap+span/2);
      b(0x97553b,x,2.228,-10.317,span,4.444,.073);
      for(let i=0;i<10;i++){
        const y=.426+i*.364;
        b(0xc08461,x,y,-10.269,span,.033,.033);
        for(let k=.38;k<span;k+=1.024)
          b(0xc08461,d*(gap+k+(i%2?.512:0)),y+.178,-10.262,.024,.331,.027);
      }
    }
    for(const x of [-4.669,-2.494,2.494,4.669]){
      b(iron,x,2.217,-10.107,.137,4.448,.232);
      s.tube(iron,[x,3.004,-10.034],[x-Math.sign(x)*1.405,4.41,-10.034],.079);
    }
    b(iron,0,4.421,-10.084,10.36,.184,.208);
    frosted(s,outer*5.042,2.666,-6.382,2.494,2.797,-outer*turn,0xc9d7c9);
    const board=run.active?-3.407:0;
    sign('製糖工藝',board,3.449,-10.003,4.151,.895,0,'#194640');
    sign('壓榨教具 · 非原機重建',board,2.723,-10.003,4.132,.512,0,'#eedbb5','#304137');
    for(const d of [-1,1]){
      b(iron,d*2.918,.156,-5.071,.089,.103,9.966);
      b(0xc78746,d*2.918,.222,-5.15,.056,.035,9.92);
    }
  }else{
    for(const d of [-1,1]){
      for(let i=0;i<4;i++){
        b(zone.accent,d*(3.426+.445*i),2.241,-10.24,.178,4.533,.213);
      }
    }
    if(!run?.active)b(zone.accent,0,2.738,-10.251,6.312,3.997,.203);
    // A visitor should not have to peer over a boiler or a mineral
    // sample to read the label on the far wall. Suspend it over the case.
    const z=zone.casework[0]+.802,y=zone.id==='rail'?4.046:3.808;
    b(dark,0,y,z,3.624,.628,.088);
    for(const d of [-1,1]){
      const top=zone.level===2?6.521:4.817;
      b(iron,d*1.47,(top+y)/2,z,.032,top-y,.032);
      sign(zone.name,0,y,z+d*.051,3.491,.547,d>0?0:Math.PI,zone.ink);
      if(run?.active){
        // The central case hides the rear opening from the main route.
        const u=3.925*d;
        b(dark,u,2.994,z,2.349,.477,.079);
        b(iron,u,(top+3)/2,z,.047,top-3,.038);
        sign('↑ '+run.items[0].record.title,u,2.994,z+.046,2.27,.423,0,zone.ink);
        sign('回主廳 ↑',u,2.994,z-.046,2.27,.423,Math.PI,zone.ink);
      }
    }
    if(!run?.active)b(gold,0,3.232,-10.124,5.473,.051,.052);
  }
}
function shell(s,zone){
  floor(s,zone);
  if(zone.level===2)vault(s,zone);
  else flatCeiling(s,zone);
  if(zone.centre)backdrop(s,zone);
  else connection(s,zone.level);
  for(const d of [-1,1]){
    if(!zone.centre){
      const other=collections[zone.level].halls[1+d];
      passage(s,zone,other,d);
      const hang=()=>baffle(s,other,3.507*d,-8.984,-.357*d);
      if(!zone.level)s.part({galleryDirections:true},hang);
      else hang();
    }
    for(const z of columnStations(zone.centre||d))
      column(s,d*4.966,z,zone.centre?zone.accent:bone);
  }
  if(zone.casework)displayCase(s,zone);
}
function baffle(s,zone,x,z,yaw){
  s.group(x,1.249,z,yaw,()=>{
    const d=Math.sign(x);
    s.box(zone.accent,0,2.418,0,1.496,2.749,.066);
    for(const t of [-1,1]){
      s.box(gold,0,2.416+1.368*t,0,1.55,.051,.085);
      s.tube(gold,[t*.582,3.77,0],[t*.582,4.614,0],.013);
    }
    s.sign(zone.name,0,2.633,.042,1.432,.414,0,zone.ink);
    s.tube(light,[-.416,2.084,.044],[.416,2.084,.044],.032);
    for(const y of [-1,1])s.tube(light,[.394*d,2.084,.044],[.158*d,2.084+.193*y,.044],.031);
    s.sign(collections[zone.level].halls[1].name,0,2.448,-.043,1.387,.419,Math.PI,'#6a4023');
  });
}

function connection(s,n){
  const {box:b,sign}=s,{theme,halls}=collections[n];
  const {port}=rotunda,zone=halls[1],h=n===2?7.16:R;
  const z=-10.452;
  for(const d of [-1,1]){
    b(zone.wall,d*(half+port)/2,h/2,z,half-port,h+.057,.226);
    b(dark,d*port,1.819,z,.197,3.648,.492);
    b(gold,d*(port-.061),1.843,z+.226,.052,3.652,.086);
    for(let j=0;j<7;j++){
      const x=d*(2.121+j*.427);
      b(j%2?zone.accent:0xbb875c,x,2.246,z+.183,.163,4.5,.208);
    }
    const x=d*2.974;
    const directions=()=>{
      b(zone.accent,x,2.112,z+.303,2.179,1.127,.122);
      sign((d<0?'← ':'')+halls[1+d].name+(d>0?' →':''),x,2.136,z+.373,2.126,.577,0,halls[1+d].ink);
    };
    if(!n)s.part({galleryDirections:true},directions);
    else directions();
    b(gold,d*1.216,.108,z, .047,.006,2.897);
  }
  b(zone.wall,0,(3.213+h)/2,z,port*2+.036,h-3.186,.256);
  b(zone.accent,0,3.744,z,port*2+.442,1.149,.479);
  b(light,0,3.186,z,port*2,.046,.523);
  sign((n+1)+'F  '+theme,0,3.941,z+.244,3.617,.521,0,zone.ink);
  sign(['螺旋坡道  ↑ 2F','1F ← 迴廊 → 3F','螺旋坡道  ↓ 2F'][n],0,3.443,z+.244,3.443,.45,0,'#253f46');
  sign((n+1)+'F  '+theme,0,3.717,z-.259,3.465,.709,Math.PI,zone.ink);
  if(!n)facade(s,doors.find(d=>d.id===museumFloor.id));
  else{
    b(zone.wall,0,h/2,.067,galleryWidth,h+.057,.205);
    for(let j=-4;j<=4;j++){
      b(zone.accent,j*1.152,2.465,-.086,.167,4.913,.199);
      b(gold,j*1.152,1.117,-.191,.078,1.667,.036);
    }
    b(dark,0,2.236,-.193,5.57,1.836,.168);
    sign((n+1)+'F   '+theme,0,2.536,-.284,4.928,.769,Math.PI,zone.ink);
    sign('沿銅線繞到後方坡道',0,1.825,-.291,4.581,.525,Math.PI,'#3d3228');
  }
}

function atrium(s){
  const {face:f,box:b,tube,sign}=s,{centre:z,outer,inner,flat,port}=rotunda;
  const tau=Math.PI*2,span=tau-2*flat,mouth=Math.asin(port/outer);
  const point=(a,r,y)=>[r*Math.sin(a),y,z+r*Math.cos(a)];
  const cap=3*R+.066,base=.094;
  const rod=(t,a,b,r)=>tube(t,a,b,r,r,6);
  // Include the exact ends of each level landing among the vertices.
  // A pair of radial rails closes the two ends rather than a blind drop.
  const level=(turn,a)=>base+turn*R+rampHeight(a);
  const piece=(turn,a,c,post)=>{
    const ya=level(turn,a),yc=level(turn,c),tint=turn?0xc78a58:0x8cbdb0;
    const A=(r,h=0)=>point(a,r,ya+h),C=(r,h=0)=>point(c,r,yc+h);
    const plate=(t,l,r,h)=>f(t,A(l,h),A(r,h),C(r,h),C(l,h));
    plate(turn?0xe8c999:0xe8ddc3,inner,outer,0);
    for(const r of [inner+.267,outer-.363])plate(tint,r,r+.099,.006);
    f(0xc99661,A(inner,-.226),C(inner,-.226),C(outer,-.226),A(outer,-.226));
    f(0x80563a,A(inner,-.226),A(inner),C(inner),C(inner,-.226));
    for(const r of [inner+.077,outer-.076]){
      if(r>5&&(a+c<2*mouth||a+c>2*(tau-mouth)))continue;
      if(post)rod(dark,A(r),A(r,1.101),.046);
      for(const h of [.144,.621,1.083])rod(h>1?gold:iron,A(r,h),C(r,h),h>1?.065:.035);
    }
  };
  for(let t=0;t<2;t++){
    const cuts=[0,mouth,flat];
    for(let i=1;i<42;i++)cuts.push(flat+i*span/42);
    cuts.push(tau-flat,tau-mouth,tau);
    for(let i=0;i<cuts.length-1;i++)piece(t,cuts[i],cuts[i+1],i%2===0||i===1||i===cuts.length-2);
  }
  for(const d of [-1,1]){
    const start=d<0;
    if(start){
      piece(-1,tau-flat,tau-mouth,true);piece(-1,tau-mouth,tau,true);
    }else{
      piece(2,0,mouth,true);piece(2,mouth,flat,true);
    }
    const y=start?base:2*R+base;
    for(const h of [.16,.64,1.085])rod(h>1?gold:dark,point(d*flat,inner,y+h),point(d*flat,outer,y+h),.058);
    for(let j=0;j<4;j++){
      const r=inner+.079+j*(outer-inner-.158)/3;
      rod(iron,point(d*flat,r,y),point(d*flat,r,y+1.089),.043);
    }
  }
  // Two inlaid tracks mark the direction of travel on the actual slope.
  for(let t=0;t<2;t++)for(let k=1;k<=9;k++){
    const a=flat+k*span/10;
    for(const d of [-1,1]){
      const r=rotunda.radius-d*.512;
      const at=(offset,dr)=>point(a+offset,r+dr,level(t,a+offset)+.016);
      for(const side of [-1,1])rod(d>0?0x146b66:0x9a4d2f,at(d*.049,0),at(-d*.04,side*.226),.032);
    }
  }
  // A radial lantern with an opaque lining keeps the sky separate
  // from the street model, even when looking up from under a ramp.
  const shell=outer+.026;
  const count=48;
  for(let k=0;k<count;k++){
    const a=mouth+k*(tau-2*mouth)/count,c=mouth+(k+1)*(tau-2*mouth)/count;
    f(k%2?0x758e88:0x849c8c,point(c,shell,-.05),point(a,shell,-.05),point(a,shell,cap),point(c,shell,cap));
    if(k%2===0){
      rod(bone,point(a,outer-.029,.032),point(a,outer-.029,cap),.089);
      rod(gold,point(a,outer-.105,.132),point(a,outer-.105,cap),.031);
    }
    const a0=k*tau/count,a1=(k+1)*tau/count;
    f(k%2?0xe8f2e6:0xc1e6e6,point(a0,outer+.071,cap),point(a0,1.092,cap+1.691),
      point(a1,1.092,cap+1.691),point(a1,outer+.071,cap));
    if(k%2===0)rod(iron,point(a0,outer,cap-.063),point(a0,1.092,cap+1.624),.061);
  }
  tube(light,[0,cap+1.611,z],[0,cap+1.713,z],1.155,1.155,32);
  for(const r of [1.119,2.624,4.682,6.186])s.ring(dark,0,cap+1.641-(r-1.092)*.325,z,r,.066,turn);
  tube(iron,[0,-.184,z],[0,.012,z],outer+.186,outer+.186,48);
  // A suspended brass plumb bob provides a fixed vertical reference
  // as the two turns rise past it.
  rod(dark,[0,cap+1.686,z],[0,2.311,z],.025);
  s.oval(gold,0,1.836,z,.638,.716,.638);
  tube(0xa55437,[0,.573,z],[0,1.494,z],.021,.528,18);
  for(const r of [.96,1.696,2.611,3.112])s.ring(gold,0,.028,z,r,.034,turn);
  for(let i=0;i<24;i++)s.group(0,0,z,i*tau/24,()=>b(i%6?bone:gold,0,.031,2.271,.071,.023,i%6?.467:1.675));
  for(let n=0;n<3;n++){
    const y=base+n*R,h=collections[n];
    b(bone,0,y-.128,-10.796,2*port,.253,.824);
    for(const d of [-1,1])b(dark,d*port,y+1.554,-10.576,.127,3.136,.367);
    // Double-sided signs on the central rail: visible from the gallery
    // before the visitor chooses a direction. No lettering on the glass.
    const msg=['2F  產業與交通 →','← 1F     3F →','← 2F  產業與交通'][n];
    b(iron,0,y+1.356,z+inner+.017,2.813,.676,.137);
    sign(msg,0,y+1.356,z+inner+.092,2.756,.513,0,'#134347');
    for(const d of [-1,1])b(iron,d*1.222,y+.626,z+inner+.017,.074,1.259,.078);
    for(const d of [-1,1]){
      const a=d*1.12;
      const elev=y+(d>0?rampHeight(a):rampHeight(tau+a)-R);
      if(elev<0||elev>2*R)continue;
      s.group(...point(a,outer-.193,elev+2.373),a+Math.PI,()=>{
        b(h.halls[1].accent,0,0,0,3.207,1.28,.135);
        sign((n+1)+'F  '+h.theme,0,.228,.076,3.081,.613,0,h.halls[1].ink);
        sign(d>0?'展廳入口 →':'← 展廳入口',0,-.342,.076,2.856,.442,0,'#413734');
      });
    }
  }
}

export async function create(shadow){
  const draw=await exhibits.renderer();
  const presenters=[];
  const [x,z]=museumFloor.position;
  return {
    walks:[...museumRuns.flatMap(run=>run.tours(museumFloor)),museumWalk()],
    fixtureAt(p){
      const action=galleryDevice(p);
      return action?.[2]?action:null; // Two-state devices. Readers own their buttons.
    },
    *build(list){
      yield* exhibitionMeshes(list,museumFloor,museumRuns);
      for(const deck of collections){
        const s=studio(list,0,0,0,48);
        for(const zone of deck.halls){
          s.group(x+zone.centre,zone.level*R,z,0,()=>shell(s,zone));
          yield;
        }
        s.finish();
      }
      const ramp=studio(list,0,0,0,49);
      ramp.group(x,0,z,0,()=>atrium(ramp));
      ramp.finish();
      yield;
      const s=studio(list);
      // Local dynamic parts are drawn once in their own coordinates.
      // Retain only the callbacks, never a second copy of their geometry.
      const moving=[];
      presenters.length=0;
      s.shadow=shadow;
      s.actor=(unit,make,update)=>{
        const [u,v]=museumFloor.world(...unit.position);
        moving.push(()=>make(s,list,u,v));
        if(update)presenters.push((g,state)=>update(g,state,u,v));
      };
      s.group(x,0,z,0,()=>draw(s));
      for(const createActor of moving)createActor();
      s.finish();
      yield;
    },
    present(group,state){for(const show of presenters)show(group,state);}
  };
}
