// Outdoor plantings and the public path load with the street. The
// demonstration pieces are constructed only on entering the hospital.
import {studio} from './studio.js';
import {terminalSheet} from './terminal-batches.js';
const cream=0xffe4b2,white=0xfdf8df,steel=0x1e4956,jade=0x197965,
  wood=0xb5773e,grey=0xafc8c4,mint=0x6fc3a5;

function waterGarden(s,e){
  const {box,tube,oval,sign}=s;
  const {rear,back:front,beds,posts}=e,c=(rear+front)/2,d=front-rear;
  box(grey,0,.034,c,2.969,.143,d);
  box(0xefe0c0,0,.109,c,2.499,.028,d);
  for(const a of [-1,1]){
    box(a>0?jade:wood,a*.382,.126,c,.062,.012,d);
    for(let k=0;k<5;k++){
      const z=rear+(k+.6)*d/5;
      for(const t of [-1,1])box(a>0?jade:wood,a*.382+t*.081,.134,z,.056,.011,.239,0,-a*t*.762);
    }
    const span=front-posts[0][1];
    box(jade,a*1.344,3.282,front-span/2,.218,.267,span);
    box(cream,a*1.296,3.167,front-span/2,.116,.11,span);
  }
  for(const [x,z] of posts){
    tube(steel,[x,.113,z],[x,3.314,z],.082,.074);
    for(const t of [-1,1])tube(jade,[x,2.362,z],[x*.779,3.258,Math.min(front,Math.max(posts[0][1],z+.649*t))],.053);
  }
  const cover=front-posts[0][1];
  s.pane(0,3.444,front-cover/2,3.074,cover,0,0xace1d5,Math.PI/2);
  const count=Math.ceil(cover/.39);
  for(let i=0;i<count;i++){
    const z=front-(i+.5)*cover/count;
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
  // Beyond the public crossing the walk is open on both sides.
  // Nothing resembling a door or freestanding showcase remains.
  const z=posts[0][1]+.797;
  box(steel,0,2.892,z,1.955,.469,.111);
  sign('水池花園',0,2.892,z-.062,1.845,.382,Math.PI,'#13514a');
  sign('回醫院 ↑',0,2.892,z+.062,1.845,.382,0,'#13514a');
  for(const t of [-1,1])tube(steel,[t*.72,3.347,z],[t*.72,3.09,z],.021);
  const [l,r,n,f]=e.orchard;
  box(jade,0,.311,(n+f)*.5,r-l,.648,f-n);
  for(const u of [-1.5,0,1.5]){
    const z=(n+f)*.5;
    tube(wood,[u,.571,z],[u,1.641,z],.074,.045,8);
    oval(0x60964b,u,1.962,z,.671,.916,.631);
    oval(0x9dc567,u-.264,2.208,z,.511,.647,.521);
  }
}

export function* gardenWalk(list,site){
  const e=site.gallery;
  if(!e)return;
  const s=studio(list,0,0,0,48);
  s.group(0,0,0,Math.PI,()=>waterGarden(s,e));
  s.finish(terminalSheet);
  yield;
}
