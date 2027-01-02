// Shared garden staff walk, planted roof and visible water circuit. No
// textures to download. Disposing the power block releases the entire set.
import {studio} from './studio.js';
import {gardenHeight} from './rain-plan.js';
import {streetMarks,rainOptions,bedRoom} from './rain-scale.js';
const dark=0x143d41,iron=0x35585a,stone=0xd7d9bf,silt=0x856043,film=0x153d4a;
const tile=0xc68650,cedar=0xe4b475,brass=0xf2b459,orange=0xcd6836,ivory=0xffefc2;
const moss=0x456443,reed=0x6b934e,fern=0x306c52,lime=0xa9ba57,pond=0x269db5,foam=0xadf4ef;
const pi=Math.PI,green='#194843',blue='#164553';
const rand=i=>(.5+.5*Math.sin(i*241.47+92.83));
const part=(s,rain,draw,n=0)=>s.part({rain,n},draw);

function tuft(s,x,y,z,h,i,bloom=false){
  // Two-sided, tapered leaf blades. A clump costs only 24 vertices.
  for(let j=0;j<4;j++){
    const t=i+1.571*j,v=h*(.62+.38*rand(j+13*i));
    const a=Math.cos(t),c=Math.sin(t),w=h*.153;
    const A=[x+w*c,y,z-w*a],B=[x-w*c,y,z+w*a],C=[x+v*a*.58,y+v,z+v*c*.58];
    const color=[reed,lime,fern,0x92ad4e][j];
    s.face(color,A,B,C);s.face(color,A,C,B);
  }
  if(bloom){
    s.tube(fern,[x,y,z],[x,y+h,z],.017,.013,5);
    s.oval(i%2?brass:ivory,x,y+h,z,.066,.085,.061);
  }
}

function path(s,a){
  const {box,tube}=s,{foot:l,crown:k,end:r,rise:h}=a;
  const height=u=>gardenHeight(a,a.x+u);
  const walk=(c,u,v,y,t,z,w)=>{
    const delta=height(v)-height(u);
    box(c,(u+v)/2,(height(u)+height(v))/2+y,z,Math.hypot(v-u,delta)+.007,t,w,0,0,Math.atan2(delta,v-u));
  };
  // The low landing continues west through the new door and north along
  // the existing rest terrace. The coloured line follows the water.
  const n=a.yard[2]-a.z;
  box(0xb9b89e,l/2,.023,(n+1.29)/2,l,.163,1.29-n);
  box(0xc8ccb8,l/2,.025,1.897,l,.16,1.28);
  const count=Math.floor((1.29-n)/.57);
  for(let i=0;i<count;i++){
    const pitch=(1.29-n)/count;
    box(i%2?0xf2dbb1:0xebd8b2,l/2,.108,n+(i+.5)*pitch,l-.064,.017,pitch-.012);
  }
  box(dark,l/2,.12,-.726,l,.014,.069);
  box(dark,l/2,.12,.726,l,.014,.069);
  box(pond,.89,.12,(n+.58)/2,.065,.014,.58-n);
  for(let i=0;i<5;i++)for(const u of [-1,1])
    box(dark,.89+u*.108,.134,-.509-i*1.402,.055,.012,.277,0,u*.7);
  for(const [u,v]of [[l,k],[k,r]]){
    // The tank is closed. Its planted half faces the public footway.
    const len=v-u,cols=Math.ceil(len/.377);
    walk(iron,u,v,-.109,.36,-1.491,5.814);
    walk(orange,u,v,-.083,.174,1.371,.214);
    walk(moss,u,v,.072,.113,-2.786,3.296);
    walk(iron,u,v,.159,.318,-1.111,.163);
    walk(iron,u,v,.159,.318,1.111,.163);
    for(let i=0;i<cols;i++){
      const q=u+len*(i+.5)/cols,t=height(q);
      walk(i%5===3?0xd8a667:cedar,q-len/(2*cols)+.009,q+len/(2*cols)-.009,.082,.083,0,2.07);
      for(const f of [1.323,-4.293]){
        box(i%4===0?dark:iron,q,t/2-.074,f,len/cols+.003,t+.327,.182);
        box(tile,q,t/2-.072,f+.107*Math.sign(f),.087,t+.292,.088);
      }
    }
    for(const d of [-1,1]){
      walk(ivory,u,v,.128,.017,d*.874,.074);
      walk(iron,u,v,.518,.037,d*1.099,.048);
      walk(dark,u,v,.997,.047,d*1.099,.057);
      walk(tile,u,v,1.049,.066,d*1.099,.087);
      const spans=Math.ceil(len/1.47);
      for(let i=0;i<spans;i++){
        const q=u+len*i/spans;
        box(dark,q,height(q)+.56,d*1.099,.056,1,.059);
      }
    }
  }
  for(const v of [.31,.668,.998])box(dark,r-.1,h+v,0,.107,.066,2.283);
  box(cedar,r-.1,h+1.052,0,.121,.061,2.29);
  for(const z of [-1.1,0,1.1])box(iron,r-.1,h+.575,z,.087,.96,.087);
  box(iron,r-.088,h*.5,-1.48,.164,h+.21,5.87);
  for(let i=0;i<5;i++){
    const u=l+.722+i*1.466;
    for(const d of [-1,1])box(dark,u,height(u)+.148,d*.107,.32,.015,.059,0,d*.548,.219);
  }
  for(let i=0;i<88;i++){
    const x=l+rand(i+121)*(k-l-.92)+.51;
    const z=-1.798-rand(i*2)*2.385;
    if(x<l+1.834)continue;
    tuft(s,x,height(x)+.12,z,.17+.437*rand(i+8),i,i%8===0);
  }
  // A narrow flume between the grass and the handrail.
  walk(dark,l,k,.191,.147,-1.482,.353);
  for(const z of [-1.309,-1.655])walk(stone,l,k,.24,.197,z,.037);
  part(s,'flume',()=>walk(pond,l,k,.269,.023,-1.482,.304));
  part(s,'foam',()=>{
    for(let i=0;i<9;i++){
      const x=l+.616+i*.831;
      walk(foam,x,x+.152,.287,.013,-1.482,.11);
    }
  });
  tube(dark,[k,h+.254,-1.482],[k+1.34,h+.254,-1.482],.097);
  tube(dark,[11.435,h+.254,-1.482],[11.435,h+.254,-2.18],.065);
  for(const d of [-1,1])box(brass,11.76,h+.138,d*.312,.924,.022,.033);
}

function trial(s,a){
  const {box,tube,soft,sign,ring}=s;
  const u=a.benches[0][2]-a.x;
  s.group(u,a.rise,-2.864,0,()=>{
    // A deep, shaded baffle provides contrast against the moving spray.
    // Gaps at both ends still frame the real landscape behind the rig.
    box(dark,0,1.276,-.674,1.743,2.282,.099);
    for(let k=0;k<13;k++)
      box(k%3?0x25555a:0x2e6162,(k-6)*.126,1.277,-.616,.092,2.235,.021);
    box(iron,0,2.476,-.31,1.847,.075,.814);
    box(ivory,0,2.404,-.146,1.514,.032,.134);
    // Bench centred at the eye line with a real 1 m x 1 m catchment.
    for(const d of [-1,1]){
      tube(iron,[d*.753,.124,0],[d*.753,2.451,0],.059);
      tube(orange,[d*.753,.465,0],[d*.753,.62,0],.082);
      box(iron,d*.49,.481,0,.079,.742,.865);
    }
    soft(dark,0,2.33,0,1.78,.406,.182,.051);
    sign('屋頂試雨',0,2.331,.095,1.684,.343,0,green);
    box(brass,0,2.071,0,1.521,.071,.131);
    for(let i=0;i<6;i++){
      const x=-.453+i*.182;
      tube(iron,[x,2.11,-.408],[x,2.11,.403],.023,.023,6);
      for(const z of [-.32,0,.32])tube(brass,[x,2.116,z],[x,2.017,z],.033,.048,6);
    }
    const layers=[[iron,.718,.166],[film,.832,.064],[0x81b3ad,.914,.111],
      [ivory,.999,.046],[silt,1.108,.16],[moss,1.209,.064]];
    for(const [c,y,t]of layers)box(c,0,y,0,1,t,1);
    for(let i=0;i<11;i++){
      const x=-.45+.09*i;
      tube(iron,[x,.912,.478],[x,.912,.507],.034,.034,8);
      for(let k=0;k<2;k++)tube(0xc59a66,[x,1.185,.505],[x+(k?.025:-.023),1.045+.06*rand(i+k),.506],.006,.005,5);
    }
    for(let i=0;i<34;i++)tuft(s,.86*rand(i)-.43,1.23,.86*rand(i+5)-.43,.082+.117*rand(i+14),i);
    for(const x of [-.528,.528])box(brass,x,1.003,0,.055,.483,1.061);
    box(iron,0,.562,.535,1.156,.216,.098);
    sign('1 m²',.136,.567,.588,.769,.196,0,blue);
    tube(iron,[-.325,.862,.476],[-.325,.862,.702],.046);
    tube(iron,[-.325,.86,.692],[-.325,.26,.692],.046);
    ring(brass,-.324,.862,.561,.047,.012);
    part(s,'moist',()=>box(0x4f3d2c,0,1.121,.509,1,.141,.008));
    for(let i=0;i<3;i++)part(s,'rain',()=>{
      for(let j=0;j<28;j++){
        const x=.92*rand(j*3+i)-.46,z=.838*rand(j+i*21)-.419;
        const y=1.576+rand(j+i)*.33;
        box(j%2?foam:0x68d0f6,x,y,z,.013,.109,.014,.048,0,.062);
      }
    },i);
  });
  // The roof continues above the tank at either end of the tray.
  for(let i=0;i<24;i++){
    const x=a.crown+.19+rand(i)*2.439;
    tuft(s,x,a.rise+.108,-3.154-rand(i+9)*.968,.22+.395*rand(i+2),i,i%6===0);
  }
}
function valve(s,a){
  const {box,soft,ring,tube,sign}=s;
  const z=a.benches[1][3]-a.z;
  s.group(a.foot+1.739,0,z,-pi/2,()=>{
    // A public selector, coloured branches, inspection plate and sight glass.
    soft(iron,0,1.454,-.12,2.141,2.692,.276,.124);
    soft(dark,0,1.474,.036,1.864,2.447,.058,.061);
    sign('分水閥',0,2.418,.073,1.487,.341,0,green);
    tube(stone,[0,2.191,.193],[0,1.575,.193],.074);
    for(let i=0;i<3;i++)tube(brass,[0,2.164-i*.18,.193],[0,2.113-i*.18,.193],.086);
    for(const d of [-1,1]){
      tube(iron,[0,1.36,.193],[d*.581,1.051,.193],.065);
      tube(stone,[d*.581,1.051,.193],[d*.581,.573,.193],.066);
      ring(brass,d*.581,1.05,.204,.099,.023,0,pi/2);
      box(iron,d*.484,.741,.193,.764,.329,.196);
      sign(d===-1?'花園':'街溝',d*.484,.741,.296,.717,.31,0,blue);
      part(s,'branch',()=>{
        tube(pond,[d*.581,1.031,.193],[d*.581,.768,.193],.079);
        box(foam,d*.474,.937,.294,.503,.047,.024);
        box(brass,d*.137,1.36-.076,.484,.335,.063,.071,0,0,-d*.476);
        box(ivory,d*.291,1.198,.486,.098,.092,.071,0,0,-d*.476);
      },d);
    }
    tube(steelBlue,[0,1.36,.088],[0,1.36,.445],.154);
    for(let i=0;i<5;i++){
      const ang=2*pi*i/5;
      tube(brass,[0,1.36,.394],[.334*Math.sin(ang),1.36+.334*Math.cos(ang),.394],.024);
    }
    ring(orange,0,1.36,.396,.345,.041);
    tube(brass,[0,1.36,.391],[0,1.36,.482],.091);
    for(const d of [-1,1])tube(iron,[d*.875,.12,-.072],[d*.875,1.744,-.072],.064);
  });
  const x=a.foot+1.519;
  tube(iron,[x,.378,z],[x,.378,-4.28],.085);
  for(let j=0;j<3;j++)tube(brass,[x,.378,-3.18-.439*j],[x,.378,-3.268-.439*j],.104);
  tube(iron,[x,.389,-4.28],[x,.69,-4.28],.085);
  tube(iron,[x,.69,-4.28],[x,.69,-5.013],.085);
  tube(iron,[x,.69,-5.013],[x,.584,-5.013],.085);
  part(s,'branch',()=>tube(pond,[x,.56,-5.013],[x,.261,-5.013],.052),-1);
}
const steelBlue=0x53747c;
function garden(s,a){
  const {box,sign,tube,oval}=s;
  const [l,r,n,f]=a.bed.map((v,i)=>v-(i<2?a.x:a.z));
  const u=(l+r)/2,v=(n+f)/2,t=a.aisle-a.z;
  box(0x73827a,u,.075,v,r-l,.342,f-n);
  for(let j=0;j<5;j++){
    const x=l+.16+j*(r-l-.32)/4;
    box(steelBlue,x,.228,n+.172,.131,.326,.12);
  }
  box(silt,u,.258,v,r-l-.224,.055,f-n-.221);
  for(const d of [-1,1]){
    box(stone,u,.363,v+d*((f-n)/2-.066),r-l,.412,.132);
    box(stone,u+d*((r-l)/2-.074),.346,v,.148,.422,f-n);
  }
  for(let j=0;j<18;j++){
    const x=l+.287+rand(13*j)*(r-l-.594);
    const z=j%2?n+.329:f-.354;
    oval(j%3?0x969482:0xb3aca2,x,.429,z,.197,.193,.171);
  }
  // Lowered centre. Stones and variable-height grasses ring the basin.
  for(let i=0;i<49;i++){
    const phase=i*2*pi/49;
    const h=.248+.38*rand(i);
    const x=u+Math.cos(phase)*(r-l-.87)/2,z=v+Math.sin(phase)*(f-n-.66)/2;
    if(x<l+.97&&Math.abs(z-t)<.759)continue;
    tuft(s,x,.342,z,h*1.26,i,i%4===0);
    if(i%3===2)oval(i%2?0x8b8b79:0xb3aca2,x+.13,.32,z+.082,.197,.113,.138);
  }
  s.group(l+1.972,0,t,-pi/2,()=>{
    for(const d of [-1,1]){
      tube(iron,[d*.823,.265,0],[d*.823,2.431,0],.05);
      tube(brass,[d*.823,1.416,0],[d*.823,1.523,0],.057);
    }
    s.soft(dark,0,2.316,0,1.847,.412,.162,.078);
    sign('雨水花園',0,2.316,.083,1.666,.343,0,green);
    // Separate scale on the overflow sampler. Blue numbers are litres.
    box(iron,0,1.711,.057,1.109,.503,.142);
    sign('街溝   L',0,1.714,.132,1.007,.357,0,blue);
    box(film,0,1.214,.095,1.092,.492,.115);
    part(s,'blank',()=>sign('待測',0,1.227,.158,.987,.36,0,blue));
    for(const n of streetMarks())
      part(s,'read',()=>sign(String(n),0,1.221,.158,1,.394,0,blue,'#acf8e0'),n);
    for(let i=0;i<7;i++)box(ivory,-.825,.429+i*.064,.068,i%3===0?.127:.069,.021,.025);
  });
  for(let i=0;i<4;i++){
    const x=r-.39-i*.877;
    tube(iron,[x,.344,n+.138],[x,1.16,n+.138],.05);
    oval(fern,x,1.264,n+.134,.353,.423,.226);
    oval(reed,x-.121,1.498,n+.137,.214,.262,.217);
  }
  part(s,'basin',()=>{
    box(0x298d96,u,.298,v,r-l-.353,.028,f-n-.339);
    for(let i=0;i<7;i++)box(foam,u-.74+rand(i),.316,v+.981*Math.sin(i),.019,.012,.181);
  });
  for(let j=0;j<6;j++){
    const z=v+1.215-.478*j;
    oval(j%2?0x7d827d:0xb3aca2,l+.286,.437,z,.172,.138,.159);
    if(j%2===0)tuft(s,l+.525,.419,z,.351+rand(j)*.127,j);
  }
  tube(iron,[u,.246,v],[u,.527,v],.193);
  tube(stone,[u,.512,v],[u,.558,v],.228);
  for(let j=-2;j<=2;j++)box(iron,u+.063*j,.57,v,.037,.023,.352);
  part(s,'spill',()=>tube(pond,[u,.476,v],[u,.588,v],.209));
}
export function* roofWalk(list,a){
  if(!a)return;
  for(const draw of [path,trial,valve,garden]){
    const s=studio(list,a.x,0,a.z,42);
    draw(s,a);s.finish();yield;
  }
}
export function present(group,state){
  for(const mesh of group.children){
    const {rain:key,n}=mesh.userData;
    if(!key)continue;
    const t=state.t||0;
    switch(key){
      case 'rain':
        mesh.visible=!!state.show&&t<1&&(n!==2||state.rain>rainOptions[0]);
        mesh.position.y=.082-((t*4+n/3)%1)*.225;
        break;
      case 'moist':mesh.visible=!!state.wet||!!state.show&&t>.44;break;
      case 'flume':mesh.visible=!!state.show&&t>.34;break;
      case 'foam':
        mesh.visible=!!state.show&&t>.34;
        mesh.position.x=-((t*4)%1)*.584;
        mesh.position.y=mesh.position.x*.222;
        break;
      case 'branch':mesh.visible=state.route===n;break;
      case 'blank':mesh.visible=state.out==null;break;
      case 'read':mesh.visible=state.out===n;break;
      case 'basin':
        mesh.visible=state.stored>0;
        mesh.position.y=Math.min(1,(state.stored||0)/bedRoom)*.192;
        break;
      case 'spill':mesh.visible=state.overflow>0;break;
    }
  }
}
