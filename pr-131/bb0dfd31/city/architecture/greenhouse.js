// Three rows remain in the original plot. Split fruiting stems by row so
// a walk back out of the lane can cancel the build between planting beds.
import {covers} from './grow-cover.js';
import {farm as site} from './sites.js';
import {centers,frontSign,rowSigns,plants,lensAt,pickAt,tables} from './farm-plan.js';
import {floor} from './finishes.js';
import {paving} from '../ground-finish.js';

const half=Math.PI/2,green=0x205d4b,fern=0x54944b,leaf=0x458039,iron=0x466761,
  cane=0xd2a467,clay=0x9d5736,oak=0xb67c48,cream=0xffedcb,coal=0x303d44;
// Raised fruit and its five leaves remain legible without the name board.
function cropMark(s){
  const {tube,oval,face}=s;
  const h=3.09,z=3.017;
  tube(iron,[0,2.678,2.926],[0,h+.116,2.927],.048,.048,7);
  for(const a of [-1,1]){
    oval(a>0?0xe44828:0xd63725,a*.076,h,z,.193,.224,.129);
    tube(cane,[0,h-.112,z-.08],[a*.278,2.711,2.932],.024,.024,6);
  }
  tube(green,[0,h+.136,z],[.049,h+.346,z-.042],.037,.027,7);
  for(let i=0;i<5;i++){
    const p=i*1.257,cs=Math.cos(p),sn=Math.sin(p);
    const tip=[.265*cs,h+.121+.041*Math.sin(p*2),z+.173*sn];
    const mid=[.11*cs,h+.271,z+.104*sn];
    for(const d of [-1,1]){
      const base=[.006-.074*d*sn,h+.214,z+.061*d*cs];
      face(fern,base,mid,tip);face(green,tip,mid,base);
    }
  }
}

export function shelter(s){
  const {tube,box,pane,soft,sign}=s;
  const [l,r,n,f]=site.footprint;
  box(paving,(l+r)*.5,.042,(n+f)*.5,r-l,.176,f-n);
  floor(s,'garden-deck',site.footprint,.136,'#eadcc3','#d8c7ad',[
    ...centers.map(x=>[x,.141,1.45,3.776]),...tables.map(t=>[...t.position,1.544,.926])
  ],1.183);
  for(const [x,z] of site.trellis){
    tube(iron,[x,.137,z],[x,2.716,z],.042,.042,8);
    tube(0xbac7ad,[x,.136,z],[x,.409,z],.098,.083,8);
    tube(green,[x,.388,z],[x,.463,z],.071);
    tube(iron,[x,2.234,z],[x-Math.sign(x)*.472,2.691,z],.028);
    if(!z)box(green,x,2.725,0,.095,.096,5.927);
  }
  covers(s,true);
  cropMark(s);
  for(const x of centers)box(cane,x,2.573,0,.088,.085,5.236);
  soft(green,0,2.635,3.031,1.475,.369,.094,.082);
  sign('番 茄 田',...frontSign,0,'#185748');
  for(const a of [-1,1])tube(cream,[a*.574,2.711,3.016],[a*.574,2.926,2.907],.023);
  for(const [x,z] of site.canopy){
    tube(green,[x,.136,z],[x,2.689,z],.061);
    tube(oak,[x,.199,z],[x,1.175,z],.071,.061);
  }
  const xs=site.canopy.map(p=>p[0]),left=Math.min(...xs),right=Math.max(...xs);
  const w=right-left+.317;
  for(let i=0;i<26;i++){
    const u=(left+right)/2+w*((i+.5)/26-.5);
    const color=i%2?0xd99242:0xffe8af;
    box(color,u,2.821,-4.186,w/26+.003,.088,1.821,.151);
    soft(color,u,2.59,-3.288,w/26,.253,.093,.062);
  }
  box(green,(left+right)/2,2.477,-3.458,w,.117,.096);
  for(const z of [-4.882,-3.512])box(green,(left+right)/2,2.619,z,w,.141,.119);
}

export function plot(s){
  const {box,tube,sign,part}=s;
  const line=-2.877;
  tube(coal,[centers[0],.168,line],[centers.at(-1),.168,line],.026);
  for(const [i,[l,r,n,f]] of site.beds.entries()){
    const x=centers[i],d=f-n,w=r-l;
    box(0x714131,x,.304,(n+f)/2,w-.081,.337,d-.083);
    for(const a of [-1,1]){
      const side=a<0?l:r,end=a<0?n:f;
      for(let j=0;j<3;j++){
        box(j%2?clay:oak,side,.212+j*.121,0,.069,.112,d);
        box(j%2?clay:oak,x,.212+j*.121,end,w+.029,.112,.066);
      }
      box(cane,side,.546,0,.108,.059,d+.106);
      box(cane,x,.546,end,w-.092,.059,.112);
      for(const z of [n+.081,-.857,.857,f-.081])box(iron,side,.333,z,.079,.383,.077);
      // Low delivery pipes meet the header at the back of the rows.
      const u=x+.354*a;
      tube(coal,[u,.506,n],[u,.506,f-.109],.025,.025,7);
      tube(coal,[u,.506,n],[u,.161,line],.024);
      for(let j=-2;j<=2;j++){
        tube(iron,[u,.51,j],[u-.064*a,.514,j],.036);
        tube(0xabcd9e,[u-.064*a,.514,j],[u-.175*a,.549,j],.012,.012,6);
      }
    }
    part({channel:'drip',active:true},()=>{
      for(let j=-2;j<=2;j++){
        for(const a of [-1,1])tube(0x4cc7db,[x+a*.178,.549,j],[x+a*.161,.47,j],.012,.016,6);
        s.oval(0x4e3227,x,.476,j,.36,.018,.227);
      }
    });
    // Hang the row marker from the existing cane rail. Two outward
    // faces share a texture so the name reads correctly on the way out.
    const [name,sx,y,z,span,h,yaw]=rowSigns[i];
    for(const a of [-1,1]){
      const dx=a*span*.35;
      tube(iron,[x+a*.021,2.565,z-.03],
        [sx+dx*Math.cos(yaw),y+h/2,z-.03-dx*Math.sin(yaw)],.014,.014,6);
    }
    s.group(sx,y,z,yaw,()=>{
      box(cane,0,0,-.03,span+.044,h+.044,.054);
      sign(name,0,0,0,span,h,0,'#225848');
      sign(name,0,0,-.06,span,h,Math.PI,'#225848');
    });
    if(i===1){
      s.group(x,.477,1.112,half,()=>{
        tube(coal,[-.481,.023,.373],[-.481,.481,.373],.034);
        tube(coal,[-.481,.481,.373],[.219,.481,.573],.031);
        tube(0xe39842,[.171,.482,.564],[.171,.397,.564],.051,.033);
        for(const active of [false,true])part({channel:'drip',active},()=>{
          sign(active?'出水中':'已關閉',-.294,.307,.454,.439,.153,0,'#224f45');
          if(!active)return;
          for(let j=0;j<3;j++)s.oval(0x61d4eb,.171,.075+j*.114,.564,.022,.04,.022);
          s.ring(0x87c4be,.171,.009,.564,.092,.008,half);
        });
        box(green,-.294,.29,.431,.486,.196,.038);
      });
    }
  }
}

// A tapered, folded blade. Unlike a sphere canopy each leaflet can be
// inspected at eye level. Both sides are visible from the two aisles.
function blade(s,c,p,q,w,tilt=0){
  const dx=q[0]-p[0],dz=q[2]-p[2],k=w/Math.max(.001,Math.hypot(dx,dz));
  const m=p.map((v,i)=>v+(q[i]-v)*.49);
  const a=[m[0]+dz*k,m[1]+tilt,m[2]-dx*k],b=[m[0]-dz*k,m[1]-tilt,m[2]+dx*k];
  m[1]+=.036;
  for(const [u,v] of [[p,a],[a,q],[q,b],[b,p]]){
    s.face(c,u,m,v);s.face(c,v,m,u);
  }
}
function frond(s,p,t,k,color){
  const ux=Math.cos(t),uz=Math.sin(t);
  const point=(u,v,h)=>[p[0]+(u*ux-v*uz)*k,p[1]+h*k,p[2]+(u*uz+v*ux)*k];
  const joint=point(.36,0,.087);
  s.tube(fern,p,joint,.011,.007,5);
  blade(s,color,joint,point(.625,0,.018),.082*k,.034);
  for(const j of [0,1])for(const a of [-1,1]){
    const x=.123+j*.145;
    blade(s,j?color:fern,point(x,0,x*.244),point(x+.139,a*(.17+j*.034),.015+j*.067),.065*k,a*.028);
  }
}

export function tomato(s,x,y,z,r=.088,color=0xd64b2f){
  s.oval(color,x,y,z,r,r*.951,r);
  for(let i=0;i<3;i++){
    const t=i*2.094;
    s.face(leaf,[x-.025*Math.sin(t),y+r,z+.025*Math.cos(t)],
      [x+r*.684*Math.cos(t),y+.72*r,z+r*.684*Math.sin(t)],
      [x+.025*Math.sin(t),y+r,z-.025*Math.cos(t)]);
  }
}

function lens(s){
  const {group,ring,tube,oval,soft,sign}=s;
  group(lensAt.x,0,lensAt.z,-half,()=>{
    tube(iron,[.268,.503,.617],[.268,1.147,.617],.024);
    tube(green,[.268,1.101,.617],[.126,1.381,.617],.041);
    ring(cream,0,1.594,.602,.277,.027);
    ring(green,0,1.594,.603,.313,.025);
    // A ladybird silhouette on the near leaf behind the open hand lens.
    oval(fern,.028,1.596,.486,.232,.128,.031,0,0,.399);
    oval(coal,.063,1.656,.524,.047,.047,.033);
    oval(0xc83821,.014,1.58,.541,.073,.084,.052,0,0,.55);
    tube(coal,[-.029,1.516,.593],[.057,1.645,.593],.006);
    for(const [x,y] of [[.021,1.551],[-.017,1.591],[.053,1.588],[.011,1.619]])oval(coal,x,y,.588,.012,.014,.008);
    soft(iron,0,1.084,.622,.651,.217,.062,.048);
    sign('田間觀察',0,1.094,.661,.613,.171,0,'#245138');
  });
}
function harvest(s){
  const {group,box,part,tube,sign}=s;
  group(pickAt.x,0,pickAt.z,-half,()=>{
    box(oak,0,.652,.561,.733,.061,.346);
    for(const a of [-1,1]){
      box(cane,0,.739,.561+a*.139,.734,.188,.03);
      box(cane,a*.353,.739,.561,.034,.181,.276);
    }
    tomato(s,.193,.774,.561);
    tomato(s,-.192,.774,.561);
    tube(leaf,[0,1.367,0],[.041,1.469,.315],.013);
    for(const active of [false,true])part({channel:'harvest',active},()=>{
      if(active)tomato(s,0,.801,.571,.109);else tomato(s,.042,1.352,.325,.113);
      sign(active?'3 顆':'2 顆',0,.728,.579+.147,.391,.166,0,'#794427');
    });
  });
}
export function fruiting(s,row){
  const {tube,oval}=s;
  for(const plant of plants.filter(p=>p.i===row)){
    const {x,z,i,j}=plant;
    const phase=.718*i+j*2.411;
    const top=1.74+Math.sin(phase)*.143+.149*i;
    const stem=t=>[x+.088*Math.sin(phase+t*7),.476+(top-.476)*t,z+.07*Math.cos(t*13+phase)];
    tube(cane,[x+.139,.499,z],[x+.147,2.132,z],.019,.014,6);
    tube(cream,stem(1),[x,2.56,z],.007,.006,5);
    for(let k=0;k<6;k++){
      const p=stem(k/6),q=stem((k+1)/6),t=phase+2.4*k;
      tube(0x45723b,p,q,.021-k*.0016,.02-k*.0016,6);
      if(k===2||k===4)tube(cream,[x+.147,q[1],z],q,.01,.01,6);
      frond(s,q,t,.936+.162*Math.sin(t*3),[0x4d8837,0x508e59,0x39794c,0x75a244][(i+j+k)%4]);
      if(k===4||k===5)frond(s,q,t+2.08,.833,k===5?0x649438:0x447642);
      if(k!==1&&k!==3)continue;
      const a=k===1?1:-1;
      if(a===-1&&(plant===pickAt||plant===lensAt))continue;
      const side=x+a*.31,h=q[1]+.058;
      tube(leaf,q,[side,h,z],.014,.01,6);
      for(const b of [-1,1]){
        const u=side+b*.045;
        tube(leaf,[side,h,z],[u,h-.038,z+b*.098],.008,.008,6);
        tomato(s,u,h-.118,z+b*.098,.083+.014*Math.cos(b+t),
          [0xa0b341,0xd4b648,0xf18f38,0xe6532a,0xbd3924][Math.min(4,i*2+(j+k+(b+1)/2)%3)]);
      }
    }
    tube(fern,stem(1),[x+.118,top,z+.132],.011,.007,6);
    for(let k=0;k<5;k++){
      const t=k*1.2566;
      oval(0xf6bf3f,x+.118+.038*Math.cos(t),top+.039*Math.sin(t),z+.132,.02,.036,.016,0,0,t);
    }
  }
  if(row===1){lens(s);harvest(s);}
}
