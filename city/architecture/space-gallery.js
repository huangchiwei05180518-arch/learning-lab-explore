// Indoor displays only. The pad, launch vehicle and flight rig have
// separate builders and do not depend on the size of the collection.
import {buildExhibitHall} from './teaching-cases.js';
import {passage} from './space-wing-forms.js';

const ink=0x142e44,slate=0x415765,silver=0xb5c2c3,snow=0xf5efdc,
  gold=0xe99b32,amber=0xf66b28,blue=0x1a588f,sky=0x6fc4d6,graphite=0x202735;
const paint={dark:ink,trim:0x116576,wall:snow,metal:gold,glass:0x82c5d1,ink:'#153451'};
const pi=Math.PI,tau=pi*2;
// A shallow relief fixed to the solid side of the case. The glazing and
// the view back across the island stay on the opposite side of the aisle.
function backing({box,face,tube},work){
  const [w,d,h]=work.size,z=-d/2+.009;
  const surface=work.model==='lunar-cart',color=surface?0x071929:0x102342;
  box(color,0,h/2,z,w-.033,h,.016);
  for(let i=0;i<34;i++){
    const x=(w-.098)*(.5-((i+.612)*.618034%1));
    const y=.094+(h-.186)*((i*.8731+i*i*.419)%1);
    const r=i%7?.009:.016;
    box(i%4?0xb3cdce:0xffe1a3,x,y,z+.012,r,r,.006,0,0,.78);
  }
  const disc=(c,x,y,r,dist)=>tube(c,[x,y,z+.016],[x,y,z+dist],r,r,24);
  if(surface){
    disc(0x67c5d9,-.628,1.136,.204,.021);
    disc(0x2681b3,-.628,1.136,.193,.024);
    disc(0x1a385c,-.557,1.128,.149,.025);
    for(const [x,y,w,a] of [[-.747,1.21,.118,-.43],[-.683,1.031,.104,.36],[-.649,1.294,.094,.21]])
      box(snow,x,y,z+.027,w,.026,.007,0,0,a);
    const n=17,L=w-.047;
    for(let i=0;i<n;i++){
      const a=-L/2+i*L/n,b=a+L/n;
      const y=j=>.207+.213*Math.sin(2.31*j)**2+.084*Math.sin(j*.62);
      const v=z+.018;
      face(i%2?0x64594e:0x817366,[a,.038,v],[b,.038,v],[b,y(i+1),v],[a,y(i),v]);
    }
  }else{
    // A rim of reflected light beneath the orbiting telescope.
    for(let i=0;i<22;i++){
      const a=(w-.045)*(i/22-.5),b=a+(w-.045)/22,v=z+.017;
      const y=x=>.241-.119*x*x;
      face(0x27618c,[a,.002,v],[b,.002,v],[b,y(b),v],[a,y(a),v]);
      face(0x84d3f3,[a,y(a),v],[b,y(b),v],[b,y(b)+.046,v],[a,y(a)+.046,v]);
    }
  }
}
function buggy({box,tube,face,soft}){
  box(0x958c80,0,.019,0,2.15,.038,1.187);
  for(const [x,z,r] of [[-.436,.437,.067],[.476,-.372,.083],[.219,.497,.054],[-.954,-.094,.066]])
    tube(0x6f675e,[x,.036,z],[x,.036+r*.652,z],r,r*.54,6);
  box(silver,0,.318,0,1.706,.113,.617);
  box(ink,0,.246,0,1.171,.076,.507);
  for(const d of [-1,1]){
    const x=d*.735;
    tube(slate,[x,.232,-.479],[x,.232,.479],.061);
    for(const side of [-1,1]){
      const z=side*.458,y=.244;
      const rim=(a,r,h)=>[x+r*Math.cos(a),y+r*Math.sin(a),z+side*h];
      tube(graphite,rim(0,0,-.086),rim(0,0,.086),.206,.206,16);
      tube(slate,rim(0,0,.086),rim(0,0,.092),.134,.134,16);
      for(let i=0;i<16;i++){
        const a=i*tau/16;
        tube(silver,rim(a,.204,-.076),rim(a+.179,.204,.076),.008,.008,4);
        tube(0x77868a,rim(a+.179,.204,-.076),rim(a,.204,.076),.008,.008,4);
        if(i%2)tube(silver,rim(a,.038,.099),rim(a,.127,.098),.012,.012,5);
      }
      tube(gold,rim(0,0,.095),rim(0,0,.114),.054,.054,9);
      for(let j=-2;j<=2;j++){
        const l=pi/2+(j-.5)*.327,r=l+.327;
        for(const a of [-1,1]){
          const p=rim(l,.239,-.112*a),q=rim(r,.239,-.112*a);
          face(amber,p,q,rim(r,.239,.112*a),rim(l,.239,.112*a));
        }
      }
      tube(silver,[x-d*.37,.318,side*.285],rim(0,0,-.066),.036);
      tube(silver,[x,.369,side*.284],rim(pi/2,.234,-.103),.016);
    }
    const z=d*.219;
    soft(ink,.042,.419,z,.476,.086,.357,.035);
    box(snow,.052,.471,z,.412,.026,.334);
    soft(ink,-.192,.644,z,.082,.451,.364,.028,0,0,.124);
    box(snow,-.144,.643,z,.041,.414,.328,0,0,.124);
    box(gold,-.114,.637,z,.022,.387,.04,0,0,.124);
    for(const a of [-1,1]){
      tube(ink,[-.143,.423,z+a*.149],[-.213,.934,z+a*.149],.019);
      tube(silver,[-.145,.433,z+a*.168],[.151,.594,z+a*.168],.014);
    }
    tube(ink,[-.213,.934,z-.149],[-.213,.934,z+.149],.019);
    box(ink,.369,.398,z,.188,.034,.261,0,0,.312);
  }
  box(gold,-.632,.531,0,.427,.364,.692);
  for(let i=0;i<4;i++)box(snow,-.815+i*.124,.72,0,.081,.042,.644);
  for(const d of [-1,1])box(slate,-.631,.531,d*.352,.438,.056,.03);
  box(gold,.648,.519,0,.334,.341,.584);
  for(const side of [-1,1]){
    box(slate,.648,.51,side*.295,.347,.156,.017);
    box(snow,.637,.504,side*.304,.211,.101,.011);
  }
  box(ink,.642,.724,0,.311,.056,.526);
  tube(ink,[.207,.379,0],[.394,.736,0],.026);
  box(gold,.383,.752,0,.076,.063,.198);
  tube(slate,[.576,.708,-.069],[.563,1.178,-.069],.025);
  tube(ink,[.81,.568,.146],[.806,1.064,.146],.021);
  box(ink,.786,1.07,.146,.192,.136,.127);
  tube(blue,[.874,1.076,.146],[.941,1.076,.146],.059);
  // The dish is concave on the feed side. The far rim is above the seats.
  const dish=(a,r)=>[.563+r*.776*Math.sin(a)+.893*r*r,
    1.177+r*.961*Math.cos(a)+.312*r*r,-.069-r*.586*Math.sin(a)-r*.146*Math.cos(a)+1.169*r*r];
  for(let i=0;i<20;i++){
    const a=tau*i/20,b=tau*(i+1)/20;
    const p=dish(a,.283),q=dish(b,.283);
    tube(ink,p,q,.009,.009,5);
    for(const [l,h] of [[.001,.148],[.148,.283]]){
      const u=dish(a,l),v=dish(b,l),m=dish(b,h),n=dish(a,h);
      face(snow,u,v,m,n);face(gold,n,m,v,u);
    }
    if(i%2===0)tube(slate,dish(a,.031),p,.006,.006,4);
    if(i%5===1)tube(slate,p,[.764,1.241,.191],.009,.009,4);
  }
  tube(ink,[.726,1.242,.139],[.774,1.254,.201],.027);
}
function telescope(s){
  const {tube,box,group}=s,h=.731;
  group(0,0,0,-.293,()=>{
    const body=(c,a,b,r,t=r)=>tube(c,[a,h,0],[b,h,0],r,t,24);
    for(const d of [-1,1]){
      const x=d*.596;
      box(ink,x,.038,0,.374,.076,.573);
      for(const a of [-1,1])tube(slate,[x,.06,a*.223],[x,h-.119,a*.091],.029);
    }
    body(ink,-1.067,-.838,.176,.286);
    body(silver,-.951,-.277,.325);
    body(snow,-.276,.122,.301);
    body(silver,.118,.933,.212);
    for(const x of [-.902,-.613,-.304])body(gold,x,x+.057,.339);
    for(const x of [.107,.417,.853])body(slate,x,x+.057,.231);
    body(ink,.931,1.018,.201);
    body(sky,1.018,1.033,.166);
    body(blue,1.034,1.038,.135);
    tube(silver,[.981,h+.194,0],[1.191,h+.427,0],.026);
    tube(snow,[1.128,h+.373,0],[1.166,h+.339,0],.179,.179,16);
    for(const d of [-1,1]){
      const y=h+d*.526;
      tube(slate,[-.103,h,0],[-.103,y,0],.049);
      box(ink,-.102,y,0,1.062,.367,.045);
      for(let j=0;j<8;j++)for(let k=0;k<3;k++)
        box((j+k)%2?blue:0x32799d,-.552+.128*j,y+(k-1)*.111,.029,.114,.101,.019);
      for(const side of [-1,1]){
        box(gold,-.102,y+side*.178,0,1.063,.019,.062);
        box(silver,-.102+.522*side,y,0,.021,.359,.062);
      }
    }
    for(const x of [-.822,.565]){
      tube(ink,[x,h,.199],[x-.079,h+.169,.339],.017);
      tube(gold,[x-.096,h+.142,.32],[x-.111,h+.196,.377],.119,.119,14);
    }
  });
}
export function spaceSpecimen(s,work){
  backing(s,work);
  if(work.model==='lunar-cart')buggy(s);
  else if(work.model==='solar-telescope')telescope(s);
  else throw Error('Missing space exhibit model '+work.id);
}
export function* crewGallery(list,e){
  if(!e)return;
  // The hall name is on the first lintel. Use the narrow bridge sign at
  // the inner end for a direction mark instead of a second cropped title.
  const entry={...e,flags:'↑',title:[e.x,2.71,e.front-.116],bridgeBoard:[.708,.247]};
  yield* buildExhibitHall(list,entry,paint,spaceSpecimen,passage,pi);
}
