import {studio} from './studio.js';
import {diningWing,foodGate,kitchens,table,stools} from './annex-plan.js';

const cream=0xffefcf,honey=0xeaae54,walnut=0x643524,oak=0xb76a39,coal=0x252f34,
  green=0x27564b,leaf=0x5b983c,salmon=0xf2774c,red=0xc73727,clay=0xbc5329,
  lapis=0x264669,indigo=0x3b3156,copper=0xc8793c,saffron=0xffc942,teal=0x207f79;
const half=Math.PI/2,ends=[-1,1],palette={jp:lapis,it:clay,mx:teal,in:indigo};
function disk(s,c,x,y,z,r,h=.02,sides=10){
  s.tube(c,[x,y,z],[x,y+h,z],r,r,sides);
}
function sushi(s){
  const {box:b,tube}=s;
  // Wooden slats, a noren with a split hem, a long board of nigiri and maki.
  for(let j=-7;j<=7;j++)b(oak,.165*j,1.656,-.971,.103,1.473,.076);
  for(const d of ends){
    const u=d*.844;
    b(lapis,u,1.979,-.627,.498,.788,.062);
    b(cream,u,1.641,-.591,.469,.038,.017);
    tube(clay,[u,1.962,-.581],[u,1.962,-.563],.133,.133,16);
  }
  for(let j=-2;j<=2;j++)b(j%2?lapis:0x365f75,j*.223,2.123,-.627,.214,.481,.049);
  b(oak,0,1.122,-.299,1.951,.064,.424);
  for(let j=-3;j<=1;j++){
    const x=j*.259-.031;
    b(cream,x,1.209,-.245,.171,.118,.224);
    b(j%2?salmon:red,x,1.292,-.245,.206,.065,.273);
    b(0xffd1a0,x,1.328,-.245,.032,.007,.25,0,-.292);
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=.508+i*.221,z=-.173-j*.204;
    disk(s,coal,x,1.155,z,.091,.135);
    disk(s,cream,x,1.289,z,.076,.01);
    disk(s,j===i?leaf:salmon,x,1.3,z,.036,.012,7);
  }
  for(let j=0;j<4;j++){
    b(lapis,(j-1.5)*.271,1.502,-.803,.232,.044,.163);
    b(cream,(j-1.5)*.271,1.532,-.807,.171,.036,.127);
    b(salmon,(j-1.5)*.271,1.558,-.802,.176,.025,.143);
  }
  b(coal,0,1.462,-.813,1.193,.052,.242);
}
function oven(s){
  const {box:b}=s;
  // An arched brick oven with an open black throat and a lit grate.
  b(walnut,0,1.241,-.823,2.168,.338,.338);
  b(0x251d22,0,1.626,-.78,1.442,.547,.13);
  for(let i=0;i<11;i++){
    const angle=(i+.5)*Math.PI/11;
    b(i%2?clay:0xd07543,.917*Math.cos(angle),1.409+.674*Math.sin(angle),-.634,
      .205,.241,.242,0,0,angle);
  }
  for(let i=-3;i<=3;i++){
    b(red,i*.175,1.447,-.677,.16,.18,.077,0,0,.361);
    s.tube(saffron,[i*.175,1.395,-.614],[i*.175+.044,1.615+.083*(i%2),-.613],.083,.007,6);
  }
  for(const x of [-.464,.464]){
    disk(s,walnut,x,1.105,-.442,.397,.047,16);
    disk(s,0xd28433,x,1.151,-.442,.368,.071,16);
    disk(s,red,x,1.22,-.442,.313,.012,16);
    disk(s,x<0?saffron:cream,x,1.233,-.442,.284,.014,16);
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      disk(s,i%2&&x>0?leaf:red,x+.196*Math.cos(t),1.248,-.442+.196*Math.sin(t),.061,.015,8);
    }
    for(const a of [0,1,2])b(walnut,x,1.263,-.442,.736,.016,.012,0,Math.PI*a/3);
  }
}
function tortilla(s){
  const {box:b,tube}=s;
  for(let i=-4;i<=4;i++){
    const x=.269*i;
    const p=[x-.132,2.137,-.598],q=[x+.132,2.137,-.598],r=[x,1.88,-.598];
    s.face([red,honey,teal][(i+4)%3],p,r,q);
    b(cream,x,2.068,-.578,.053,.053,.016,0,0,.785);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.422;
    disk(s,i%2?clay:teal,x,1.105,-.287,.204,.037,12);
    // Two halves of a folded corn shell with a visible filling between them.
    for(const a of ends){
      const z=-.287+a*.067;
      tube(saffron,[x,1.193,z],[x,1.193,z+a*.029],.163,.165,12);
      b(honey,x,1.156,z,.293,.071,.026);
    }
    for(let k=0;k<5;k++)b([leaf,red,cream,leaf,clay][k],x+(k-2)*.057,1.319+(k%2)*.044,-.287,
      .073,.113,.105,0,0,.336*(k-2));
  }
  b(oak,0,1.461,-.786,2.071,.063,.41);
  for(let i=-2;i<=2;i++){
    const x=.402*i;
    tube(cream,[x,1.493,-.78],[x,1.644,-.78],.104,.177,9);
    disk(s,[green,red,leaf,honey,clay][i+2],x,1.641,-.78,.155,.021,10);
  }
}
function curry(s){
  const {box:b,tube}=s;
  for(const i of [-1,0,1]){
    const x=i*.569;
    b(walnut,x,1.913,-.845,.532,.06,.265);
    for(const a of ends){
      disk(s,i===0?honey:a>0?clay:leaf,x+.114*a,1.943,-.834,.091,.197);
      disk(s,brass,x+.114*a,2.136,-.834,.096,.034);
    }
  }
  for(let i=-1;i<=1;i++){
    const x=i*.692;
    tube(copper,[x,1.116,-.369],[x,1.361,-.369],.168,.25,14);
    disk(s,brass,x,1.351,-.369,.262,.026,14);
    disk(s,[clay,saffron,green][i+1],x,1.377,-.369,.229,.016,14);
    for(const a of ends){
      b(copper,x+.263*a,1.318,-.369,.132,.062,.08);
      for(const z of [-.458,-.319])b(a>0?cream:leaf,x+a*.096,1.399,z,.068,.047,.058,0,.61);
    }
  }
}
const brass=0xf4bd68,chef={jp:sushi,it:oven,mx:tortilla,in:curry};
function stall(s,k){
  const {box:b,sign}=s,colour=palette[k.code];
  s.group(k.x,0,k.z,k.side*half,()=>{
    b(colour,0,.567,-.521,2.631,.987,1.037);
    b(cream,0,1.06,-.526,2.604,.091,1.047);
    b(k.code==='jp'?walnut:colour,0,1.725,-1.01,2.626,1.279,.091);
    b(colour,0,2.334,-.143,2.637,.439,.295);
    b(honey,0,2.57,-.153,2.654,.061,.336);
    for(const a of ends){
      b(oak,a*1.276,1.692,-.255,.071,1.241,.432);
      b(brass,a*1.209,.579,-.009,.057,.819,.057);
    }
    for(let i=-3;i<=3;i++){
      b(i%2?cream:honey,i*.282,.617,.003,.168,.168,.022,0,0,.785);
    }
    sign(k.name,0,2.337,.013,1.412,.265,0,'#'+colour.toString(16).padStart(6,'0'));
    b(cream,0,2.11,-.132,2.284,.031,.146);
    chef[k.code](s);
  });
}
export function foodStreet(list){
  const first=list.length,s=studio(list,0,0,0,46),{box:b}=s;
  const [l,r,n,f]=diningWing,[a,c]=foodGate;
  b(0xd8bb8c,(l+r)/2,.043,(n+f)/2,r-l,.114,f-n);
  for(let i=0;i<11;i++)for(let j=0;j<4;j++){
    const x=a+(j+.5)*(c-a)/4,z=n+(i+.5)*(f-n)/11;
    b((i+j)%2?0xa36142:cream,x,.099,z,(c-a)/4-.014,.012,(f-n)/11-.014);
  }
  for(const k of kitchens)stall(s,k);
  for(const x of [a,c]){
    const e=x===a?-1:1;
    b(0xd98f66,x+e*.064,4.113,26.977,.128,3.346,5.35);
    for(let i=0;i<8;i++)b(cream,x,4.114,n+.437+i*.669,.067,3.416,.088);
    for(const h of [2.714,3.154,5.53])b(walnut,x,h,26.971,.101,.109,5.354);
  }
  const [x,u,y,v]=table;
  b(oak,(x+u)/2,.992,(y+v)/2,u-x,.104,v-y);
  b(green,10.991,.527,(y+v)/2,.111,.923,v-y);
  for(const [a,b,n,f] of stools){
    const x=(a+b)/2,z=(n+f)/2;
    disk(s,coal,x,.102,z,.211,.051);
    disk(s,brass,x,.147,z,.047,.418);
    disk(s,clay,x,.555,z,.246,.132,14);
    disk(s,cream,10.85,1.043,z,.118,.198);
    disk(s,walnut,10.85,1.239,z,.104,.013);
  }
  s.finish();
  for(const mesh of list.slice(first))if(mesh.userData.architecture==='signs')mesh.userData.streetSign=true;
}
