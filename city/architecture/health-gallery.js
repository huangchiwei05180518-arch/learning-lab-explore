// These are original, schematic models of joints, vision and support.
// No scans or personal data. The visitor stands on the positive Z side.
import {buildExhibitHall} from './teaching-cases.js';
const cream=0xffe4b2,coral=0xc95642,white=0xfdf8df,blue=0x207c9b,
  steel=0x1e4956,jade=0x197965,wood=0xb5773e,grey=0xafc8c4,mint=0x6fc3a5;
const finish={dark:0x184f4c,trim:0x217d73,wall:0xf2edce,metal:0xc59261,glass:0x8fd0cd,ink:'#134f4b'};
function anatomy(s,{model,size:[w,d,h]}){
  const {box,oval,tube,ring}=s;
  const rod=(c,a,b,r,k=r)=>tube(c,a,b,r,k,16);
  box(steel,0,.063,0,w*.974,.113,d*.929);
  box(white,0,.129,0,w*.883,.033,d*.814);
  if(model==='joint'){
    // Pelvic wings around a socket, connected to two femurs.
    rod(steel,[0,.133,-.236],[0,1.221,-.236],.036);
    box(cream,0,1.043,-.102,.584,.236,.222);
    for(const a of [-1,1]){
      oval(cream,a*.317,1.236,-.042,.292,.304,.147,.17,0,a*.534);
      oval(white,a*.332,1.271,.009,.223,.219,.132,.178,0,a*.591);
      ring(cream,a*.166,.938,-.057,.161,.064,.177,0,a*.257);
      oval(cream,a*.315,1.025,.1,.139,.143,.159);
      ring(blue,a*.37,.975,.207,.125,.039,.177,0,a*.18);
      oval(a===1?coral:cream,a*.37,.974,.211,.103,.111,.106);
      rod(cream,[a*.389,.951,.217],[a*.559,.797,.178],.061,.091);
      oval(white,a*.573,.796,.17,.104,.119,.099);
      rod(cream,[a*.564,.807,.177],[a*.422,.216,.116],.066,.079);
      for(const t of [-1,1])oval(white,a*.42+t*.063,.237,.105,.083,.084,.111);
    }
  }else if(model==='column'){
    // Three views of one curved stack. The blue separators are discs.
    for(const [i,yaw] of [0,Math.PI/2,Math.PI].entries()){
      s.group((i-1)*.499,0,0,yaw,()=>{
        const count=13;
        for(let j=0;j<count;j++){
          const p=j/(count-1),y=.213+p*(h-.36),z=Math.sin(p*6.9)*.098;
          const length=.123-.049*p;
          rod(cream,[0,y-.038,z],[0,y+.033,z],length,length*.947);
          if(j<count-1)rod(blue,[0,y+.034,z],[0,y+.062,z],length*.885);
          oval(white,0,y,z-.112,.045,.029,.103,-.111);
          for(const a of [-1,1])oval(cream,a*length*.93,y,z-.035,length*.626,.024,.049,0,.164*a);
        }
      });
    }
  }else if(model==='eye'){
    const r=.553,Y=.787;
    // Left, a full eye. Right, its equatorial section facing the aisle.
    oval(white,-.511,Y,-.018,.457,.464,.462);
    rod(blue,[-.511,Y,.367],[-.511,Y,.449],.236,.198);
    rod(steel,[-.511,Y,.447],[-.511,Y,.478],.114,.118);
    oval(white,-.571,Y+.083,.479,.041,.041,.013);
    const x=.446;
    rod(cream,[x,Y,-.187],[x,Y,.065],r);
    for(const [R,c,z] of [[.51,coral,.072],[.446,0xfab366,.084],[.414,0x86c6c6,.095]])
      rod(c,[x,Y,.06],[x,Y,z],R);
    for(const a of [-1,1]){
      box(blue,x-.324,Y+a*.174,.113,.055,.189,.066,0,0,.264*a);
      rod(white,[x-.176,Y+a*.22,.149],[x-.204,Y+a*.318,.151],.024);
    }
    oval(0xfaffef,x-.211,Y,.126,.087,.205,.086);
    for(const [X,R] of [[-.511,.087],[x,.137]])
      rod(steel,[X,.139,0],[X,.334,0],R);
  }else throw Error('Unknown anatomy model '+model);
}

function waterGarden(s,e){
  const {box,tube,oval,sign}=s;
  const {rear,front,beds,posts,aisle}=e,c=(rear+front)/2,d=front-rear;
  box(grey,0,.034,c,2.969,.143,d);
  box(0xefe0c0,0,.109,c,2.499,.028,d);
  for(const a of [-1,1]){
    box(a>0?jade:wood,a*.382,.126,c,.062,.012,d);
    for(let k=0;k<5;k++){
      const z=rear+(k+.6)*d/5;
      for(const t of [-1,1])box(a>0?jade:wood,a*.382+t*.081,.134,z,.056,.011,.239,0,-a*t*.762);
    }
    box(jade,a*1.344,3.282,c,.218,.267,d);
    box(cream,a*1.296,3.167,c,.116,.11,d);
  }
  for(const [x,z] of posts){
    tube(steel,[x,.113,z],[x,3.314,z],.082,.074);
    for(const t of [-1,1])tube(jade,[x,2.362,z],[x*.779,3.258,Math.min(front,Math.max(rear,z+.649*t))],.053);
  }
  s.pane(0,3.444,c,3.074,d,0,0xace1d5,Math.PI/2);
  const count=Math.ceil(d/.39);
  for(let i=0;i<count;i++){
    const z=rear+(i+.5)*d/count;
    box(i%2?cream:wood,0,3.38,z,3.192,.137,.117);
    if(i%5===1)box(white,0,3.297,z,1.465,.033,.104);
  }
  for(const [l,r,n,f] of beds){
    const m=(l+r)/2,v=(n+f)/2,w=r-l,h=f-n,a=Math.sign(m);
    box(jade,m,.257,v,w,.552,h);
    box(cream,m,.545,v,w+.045,.102,h+.042);
    box(a===1?0x459caa:0x67975a,m,.616,v,w-.292,.065,h-.257);
    for(let k=0;k<6;k++){
      const z=n+.787+k*1.062,u=m+a*(.351+.317*Math.sin(k+1));
      const high=1.039+.42*(k%3);
      tube(wood,[u,.562,z],[u,.633+high*.8,z],.056,.037,8);
      oval(k%2?0x338255:0x60964b,u,.614+high*.749,z,.39,high*.452,.451);
      oval(0x8bb755,u-.242*a,.661+high*.907,z+.209,.41,high*.312,.391);
      oval(0x9bc752,u+.119*a,1.026,z-.412,.32,.42,.398);
      if(a===1){
        for(let j=0;j<3;j++)oval(0xbad468,m-.17-j*.32,.661,z+.15*(j%2),.131,.019,.131);
        oval(0xffcfb9,m-.809,.698,z,.065,.057,.065);
      }else for(let j=0;j<3;j++)oval(j%2?mint:jade,u+.767,.731+.08*j,z+j*.215,.36,.364,.331);
    }
    // Slatted seats are attached to the planted edge, clear of the aisle.
    for(const z of [n+1.82,f-1.398]){
      for(let k=0;k<4;k++)box(wood,a*(1.689+k*.117),.633,z,.095,.07,1.819);
      for(const y of [.846,1.044])box(wood,a*2.093,y,z,.097,.145,1.812);
      for(const k of [-1,1])box(steel,a*2.107,.869,z+k*.792,.084,.579,.073);
    }
  }
  // The cross-street remains level under the last two frames.
  for(const a of [-1,1])s.group(a*1.329,2.741,aisle,a*Math.PI/2,()=>{
    box(steel,0,0,0,1.866,.453,.122);
    sign(a>0?'衛教大廳  →':'←  衛教大廳',0,0,.073,1.807,.371,0,'#164d4a');
  });
  box(jade,0,2.864,aisle-2.42,1.953,.483,.131);
  sign('身體展廊  ↑',0,2.863,aisle-2.496,1.897,.393,Math.PI,'#13514a');
  sign('衛教大廳  ↑',0,2.863,aisle-2.344,1.897,.393,0,'#13514a');
}
export function* gardenWalk(list,site){
  if(site.gallery)yield* buildExhibitHall(list,site.gallery,finish,anatomy,waterGarden,Math.PI);
}
