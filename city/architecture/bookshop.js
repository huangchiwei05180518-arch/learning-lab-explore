import {natureShelf,natureTable,pictureHouses,armchairs,readingBar,seatTable,bookDeck} from './book-plan.js';
import {priceTag} from './fixtures.js';
import {hangingLight} from './finishes.js';
const oak=0xbd7951,nut=0x663b2d,ink=0x213345,forest=0x186153,honey=0xe9aa54,
  coral=0xe66548,lagoon=0x2e8e9c,cream=0xffebc5,yellow=0xffc644,lilac=0x9268a5;
const half=Math.PI/2,level=2.55;
const centre=([l,r,n,f])=>[(l+r)/2,(n+f)/2];
const ends=[-1,1];
const books=[coral,lagoon,cream,forest,lilac,yellow,ink,honey];

// Spines have real depth and uneven heights. A pair of flat foil stamps
// per book gives oblique views detail without adding another texture.
function row(s,x,y,z,width,count,palette,seed){
  const w=width/count;
  for(let i=0;i<count;i++){
    const k=i+seed,u=x+(i+.5)*w-width/2;
    const h=.261+.028*(k*7%5),d=.198+.021*(k*13%4);
    s.box(palette[(k*5+(k%3===0?1:0))%palette.length],u,y+h/2,z+d/2,w-.009,h,d);
    for(const v of [y+.042,y+h-.081]){
      const a=u-w*.383,b=u+w*.383,t=z+d+.0017;
      s.face(cream,[a,v,t],[b,v,t],[b,v+.026,t],[a,v+.026,t]);
    }
  }
}
// Face-out jackets use simple in-world drawings. The small moon, forest,
// sailboat and volcano are also readable at the height of a child's shelf.
function cover(s,x,y,z,w,h,kind,colour){
  const {box:b,face}=s;
  b(nut,x,y,z,w,h,.074);
  b(cream,x,y,z+.036,w*.956,h*.961,.023);
  b(colour,x,y,z+.054,w,h,.015);
  b(cream,x-w*.422,y,z+.065,w*.033,h,.006);
  b(cream,x,y+h*.365,z+.065,w*.545,h*.046,.006);
  const p=(u,v)=>[x+w*u,y+h*v,z+.071];
  const triangle=(c,a,v,rise,span)=>face(c,p(a-span,v),p(a+span,v),p(a,v+rise));
  if(kind%4===0){
    triangle(forest,-.08,-.337,.46,.32);triangle(honey,.132,-.338,.313,.263);
    triangle(cream,-.08,-.015,.142,.101);
  }else if(kind%4===1){
    b(cream,x,y-h*.13,z+.076,w*.663,h*.059,.012);
    triangle(cream,.009,-.107,.381,.138);
    triangle(yellow,-.166,-.105,.191,.099);
  }else if(kind%4===2){
    s.tube(yellow,p(.076,-.045),[x+w*.076,y-h*.045,z+.082],w*.265,w*.265,12);
    b(cream,x,y-h*.043,z+.09,w*.787,h*.038,.012,0,0,.318);
  }else{
    for(const a of [-.18,.159]){
      b(nut,x+w*a,y-h*.162,z+.072,w*.057,h*.319,.01);
      triangle(a<0?forest:cream,a,-.143,a<0?.421:.309,.184);
    }
  }
}
function subjects(s,bookcase){
  const {group,box:b,sign}=s;
  group(...bookcase.mount(),()=>{
    b(nut,0,1.115,-.13,2.679,2.201,.134);
    for(let i=0;i<5;i++){
      const h=.092+i*.393;
      b(oak,0,h,.013,2.66,.045,.404);
      for(const a of ends)row(s,a*.659,h+.026,-.055,1.235,9,[0x934135,ink,honey,0x8d4434,0xcab5a8,0x594e60],i+3*a+6);
    }
    for(const x of [-1.302,0,1.302])b(oak,x,1.106,.034,.052,2.172,.388);
    // Face the featured copy and its shelf ticket into the open aisle.
    cover(s,.702,1.532,.231,.298,.345,1,lagoon);
    b(forest,.698,1.254,.293,1.212,.233,.053);
    sign(priceTag(0),.698,1.254,.323,1.175,.204,0,'#ffda90','#223936');
    b(nut,0,2.058,.158,2.642,.264,.117);
    sign('文 學 ・ 藝 術',.537,2.059,.224,1.421,.241,0,'#663a32');
  });
  const [x,z]=centre(natureShelf);
  group(x,.107,z,0,()=>{
    b(forest,0,1.103,-.169,2.584,2.206,.267);
    for(let i=0;i<4;i++){
      b(oak,0,.179+i*.449,.059,2.558,.068,.495);
      if(i!==2)row(s,0,.216+i*.449,-.042,2.437,16,[forest,lagoon,ink,cream,honey,0x54785c],i);
      else for(let k=0;k<6;k++)cover(s,(k-2.5)*.395,1.31,.102,.336,.403,k,[lagoon,forest,ink,coral][k%4]);
    }
    for(const a of ends)b(forest,a*1.257,1.097,.038,.076,2.165,.565);
    b(forest,0,2.045,.199,2.543,.322,.189);
    sign('科 學  ・  自 然',0,2.049,.302,2.321,.281,0,'#155346');
  });
  const [u,v]=centre(natureTable);
  group(u,.107,v,0,()=>{
    b(forest,0,.342,0,1.452,.684,.57);
    b(oak,0,.707,0,1.668,.083,.743);
    b(forest,0,.596,.355,1.482,.257,.044);
    sign(priceTag(1),0,.596,.381,1.354,.221,0,'#ffda90','#223936');
    for(let i=0;i<3;i++){
      const x=(i-1)*.483;
      for(let j=0;j<=i+1;j++){
        b(books[i+1],x,.782+j*.057,.133,.347,.056,.438);
        b(cream,x,.781+j*.057,.352,.326,.036,.009);
      }
      cover(s,x,1.09,-.113,.38,.509,i,[coral,lagoon,ink][i]);
    }
  });
}
function children(s){
  const {box:b,sign,group}=s;
  const [x,z]=centre(pictureHouses);
  group(x,level,z,0,()=>{
    b(lagoon,0,.008,.772,4.542,.016,1.922);
    for(let i=0;i<9;i++)b(i%2?yellow:cream,(i-4)*.469,.023,1.515,.151,.014,.151,0,.785);
    for(let i=0;i<3;i++){
      const colour=[coral,lagoon,honey][i];
      s.group((i-1)*1.409,.023,0,0,()=>{
        b(colour,0,.742,-.21,1.352,1.484,.17);
        s.face(colour,[-.67,1.481,-.129],[.67,1.481,-.129],[0,2.035,-.129]);
        for(const a of ends){
          b(colour,.642*a,.74,.02,.085,1.447,.609);
          b(colour,.348*a,1.73,.024,.982,.105,.636,0,0,-a*.657);
        }
        s.tube(cream,[0,1.622,.017],[0,1.622,.129],.116,.116,12);
        for(let j=0;j<3;j++){
          b(cream,0,.146+.414*j,.068,1.25,.06,.56);
          for(let k=0;k<3;k++)cover(s,(k-1)*.393,.36+j*.414,.067,.298,.349,i+2*j+k,books[(i*3+j+k)%8]);
          b(oak,0,.211+.414*j,.322,1.229,.056,.047);
        }
      });
    }
    b(ink,0,2.36,.011,3.507,.444,.127);
    sign('兒童繪本・故事屋',0,2.363,.086,1.653,.286,0,'#20344b');
    for(const x of [-1.427,1.427])b(honey,x,2.73,.011,.034,.408,.035);
  });
}
function mug(s,x,y,z){
  const {tube,ring}=s;
  tube(cream,[x,y,z],[x,y+.122,z],.071,.087,10);
  tube(0x512b1b,[x,y+.122,z],[x,y+.125,z],.075,.075,10);
  ring(cream,x+.087,y+.063,z,.045,.011);
}
function lounge(s){
  const {box:b,group,sign,tube}=s;
  const [l,r,n,f]=bookDeck;
  for(let i=0;i<12;i++)b(i%2?0xb98458:0xc18c62,l+(i+.5)*(r-l)/12,level+.009,(n+f)/2,
    (r-l)/12-.008,.016,f-n);
  const [x,z]=centre(readingBar);
  group(x,level,z,-half,()=>{
    b(oak,0,.859,0,3.168,.083,.554);
    for(const a of ends)b(nut,a*1.449,.44,0,.102,.871,.461);
    for(let i=0;i<3;i++){
      const u=1.246*(i-1);
      mug(s,u+.205,.91,-.079);
      for(const a of ends){
        b(forest,u+a*.088,.924,.063,.181,.035,.252,0,0,.06*a);
        b(cream,u+.087*a,.948,.063,.168,.023,.24,0,0,.06*a);
      }
      b(nut,u,.954,.069,.013,.015,.254);
    }
  });
  for(const [i,chair] of armchairs.entries()){
    const [u,v]=centre(chair),colour=[forest,coral,forest][i];
    group(u,level,v,half,()=>{
      b(nut,0,.213,0,.494,.401,.5);
      b(colour,0,.43,0,.714,.157,.664);
      b(colour,0,.724,-.263,.731,.643,.137);
      for(const a of ends)b(colour,.329*a,.539,.019,.087,.29,.605);
    });
    hangingLight(s,-14.153,5.746,v,1.094);
  }
  const [u,v]=centre(seatTable);
  group(u,level,v,Math.PI,()=>{
    b(forest,0,.44,0,2.212,.877,.786);
    b(oak,0,.921,0,2.324,.096,.877);
    b(nut,0,1.765,-.362,2.284,1.592,.101);
    b(honey,0,1.99,-.267,2.294,.044,.18);
    sign('閱讀咖啡席',0,2.281,-.292,1.884,.342,0,'#563723');
    for(const a of ends)row(s,.548*a,1.567,-.288,1.009,7,books,5+a);
    b(ink,0,1.534,-.189,2.237,.052,.31);
    for(let k=0;k<4;k++)mug(s,-.874+.246*k,.978,.167);
    for(const a of ends){
      tube(ink,[.64+a*.18,.972,.141],[.64+a*.18,1.165,.141],.094,.101,9);
      tube(cream,[.64+a*.18,1.191,.141],[.64+a*.18,1.407,.141],.076,.139,10);
    }
  });
}
export function bookFloors(s,bookcase){
  subjects(s,bookcase);
  children(s);
  lounge(s);
}
