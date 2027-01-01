// Indoor-only. The sideline faces the stands across the playing floor.
// Moving either display does not move the game or change its rules.
import {courtside,teamSeats,rinseBay,screens,waterSwitch} from './arena-kit.js';
import {ink,oak,wood,paper,pi} from './campus-fit.js';

const deep=0x14374d,black=0x102538,foam=0xf6eed7,rim=0xe8a54a;
const hues=[0xd96232,0x127a99],led=['#ffc46b','#78edff'],night='#081f2d';
const center=([a,b])=>(a+b)/2;
function panel(s,c,x,y,z,w,d){
  s.face(c,[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]);
}
// Lit seven-segment digits, from the same switch for all three clocks.
// Character strips are shared across sizes within this local sheet.
function score(s,x,y,z,width,height){
  const {art,box,part,sign}=s;
  box(black,x,y,z,width,height,.105);
  for(let i=0;i<2;i++){
    const xp=x+(i?1:-1)*width*.246;
    const label=i?'客隊':'主隊';
    sign(label,xp,y+height*.31,z+.056,width*.419,height*.31,0,night,led[i]);
    box(hues[i],xp,y+height*.484,z+.058,width*.483,height*.035,.017);
    for(const active of [false,true]){
      part({channel:i?'scoreAway':'scoreHome',active},()=>{
        art('team-'+i+active,xp,y-height*.153,z+.057,width*.423,height*.587,0,128,66,(ctx,w,h)=>{
          ctx.fillStyle=night;ctx.fillRect(-3,-3,w+6,h+6);
          ctx.fillStyle=led[i];
          for(const left of [22,68]){
            const two=active&&left===68;
            ctx.fillRect(left+5,3,27,6);ctx.fillRect(left+5,57,27,6);
            ctx.fillRect(left+31,9,6,22);ctx.fillRect(left,34,6,22);
            if(two)ctx.fillRect(left+5,30,27,6);
            else{ctx.fillRect(left,9,6,22);ctx.fillRect(left+31,34,6,22);}
          }
        },active?hues[i]:ink);
      });
    }
  }
}
export function scoreEnds(s){
  s.group(0,7.72,-23.018,0,()=>{
    s.box(deep,0,0,-.16,7.44,2.32,.24);
    score(s,0,0,0,7.26,2.14);
  });
}

export function sideline(s){
  const {box,group,sign}=s;
  // Maple strips stagger across the hall. Keep original white game lines
  // (including the net, rim and painted key) above this wearing surface.
  const maple=[0xdca570,0xdba371,0xd69b63,0xe2ac7b,0xdda775,0xd7a06b,0xe3ae78];
  for(let i=0;i<48;i++){
    const x=(i-23.5)*.44;
    for(let j=-3;j<=3;j++){
      const z=(i%3-1)*1.63+j*5.26;
      const n=Math.max(-15.4,z-2.63),f=Math.min(15.4,z+2.63);
      if(f>n)panel(s,maple[(i*13+(j+3)*4+i*(j+4))%7],x,.012,(n+f)/2,.44,f-n);
    }
  }
  for(const side of [-1,1]){
    panel(s,deep,side*10.11,.016,0,.94,30.71);
    panel(s,deep,0,.016,side*14.52,19.32,1.62);
    panel(s,0x277889,0,.017,side*11.11,4.86,4.64);
    for(let k=0;k<20;k++){
      const a=k*pi/20,b=(k+1)*pi/20;
      const arc=(t,r)=>[Math.cos(t)*r,.036,(8.7-Math.sin(t)*r)*side];
      const quad=[arc(a,1.79),arc(b,1.79),arc(b,1.87),arc(a,1.87)];
      s.face(foam,...(side>0?quad.reverse():quad));
    }
    for(const x of [-2.73,2.73])for(let j=0;j<4;j++)
      panel(s,foam,x,.04,side*(9.4+j*.9),.34,.068);
  }
  const {desk,board}=courtside;
  // Banks of tilted backs, spare water and individual seat pads.
  teamSeats.forEach((rect,i)=>{
    const [l,r,a,b]=rect,hue=hues[i];
    group(center(rect),0,(a+b)/2,-pi/2,()=>{
      const span=b-a;
      box(deep,0,.28,0,span,.13,.4);
      box(hue,0,.307,.222,span,.086,.059);
      box(deep,0,.13,.066,span-.06,.26,r-l-.22);
      for(const x of [-2.48,0,2.48])box(ink,x,.21,0,.095,.42,r-l-.035);
      for(let j=-3;j<=3;j++){
        const x=j*.814;
        box(deep,x,.435,.11,.756,.113,.66);
        box(hue,x,.751,-.26,.711,.676,.144,-.168);
        box(foam,x,.978,-.149,.372,.047,.022,-.168);
      }
      sign(i?'客隊席':'主隊席',0,.196,.504,1.348,.264,0,night,led[i]);
    });
    // Timber fins, colour wayfinding and a continuous light under the deck.
    const z=(a+b)/2;
    box(deep,17.6,1.813,z,.077,3.603,b-a-1.39);
    for(let j=-8;j<=8;j++)
      box(j%3?wood:oak,17.55,1.81,z+j*.268,.107,3.54,.195);
    box(hue,17.469,1.387,z,.076,2.28,2.007);
    box(black,17.413,1.39,z,.062,.622,1.94);
    sign(i?'客隊':'主隊',17.373,1.39,z,1.89,.602,-pi/2,night,led[i]);
    box(deep,13.27,4.17,z,2.94,.159,.266);
    box(foam,13.27,4.075,z,2.8,.057,.218);
    box(hue,10.808,4.02,z,.111,.507,b-a);
    for(let j=-2;j<=2;j++)box(foam,10.747,4.012,z+j*.342,.022,.425,.081,.36);
  });
  const depth=desk[1]-desk[0],width=desk[3]-desk[2];
  group(center(desk),0,0,-pi/2,()=>{
    box(deep,0,.497,0,width-.14,.974,depth-.1);
    box(oak,0,1.02,0,width,.086,depth);
    for(const side of [-1,1]){
      box(hues[side>0?1:0],side*1.21,.504,depth/2-.026,1.69,.86,.068);
      for(const j of [-1,0,1])box(foam,side*1.52+j*.16,.516,depth/2+.011,.041,.623,.014,0,0,-.26);
      // Paper tally sheets and illuminated press pads.
      box(black,side*1.05,1.128,.061,.533,.126,.64);
      s.tube(hues[side>0?1:0],[side*1.05,1.18,.127],[side*1.05,1.237,.127],.153,.149,10);
      box(paper,side*1.658,1.083,.044,.47,.022,.58,0,.11);
      box(ink,side*1.659,1.111,.05,.033,.023,.42,0,-.2);
    }
    box(black,0,.514,.573,1.748,.592,.056);
    sign('記分臺',0,.514,.606,1.715,.547,0,night);
    box(deep,0,1.145,.001,1.22,.18,.449);
    score(s,0,1.367,.199,1.39,.466);
  });
  const span=board[3]-board[2];
  group(center(board),0,0,-pi/2,()=>{
    box(deep,0,2.079,0,span,4.137,board[1]-board[0]);
    box(wood,0,.746,.167,span,.099,.045);
    box(wood,0,1.236,.167,span,.059,.045);
    score(s,0,2.706,.211,span-.218,2.612);
  });
  for(const side of [-1,1]){
    box(ink,10.78,4.036,side*1.9,.128,.447,3.8);
    box(oak,10.755,3.793,side*1.9,.149,.072,3.8);
  }
  // Lamella soffit, recessed edge lights and seat block bands. The
  // underside stays above the nine risers, clear of the upper track.
  for(const d of [-1,1]){
    for(let i=0;i<11;i++){
      const x=d*(10.98+i*.471);
      const light=i===2||i===9;
      box(light?deep:i%2?wood:oak,x,4.247,0,.381,.061,30.98);
      if(light)for(let z=-12;z<=12;z+=4)
        box(foam,x,4.201,z,.139,.042,3.52);
    }
    for(let z=-14;z<=14;z+=4)box(deep,d*13.38,4.112,z,5.138,.093,.114);
  }
  floorLineToCourt(s);
}
function floorLineToCourt(s){
  const amber=0xe88537,x=courtside.lane;
  panel(s,amber,3.208,.028,17.72,13.264,.149);
  panel(s,amber,x,.028,8.86,.14,17.8);
  panel(s,amber,10.76,.029,17.72,1.9,.141);
  panel(s,amber,(x+10.54)/2,.031,0,x-10.54,.163);
  for(const z of [13.1,6.2]){
    for(const a of [-1,1])s.box(amber,x+a*.148,.037,z,.094,.01,.489,0,a*.722);
  }
}

export function showers(s){
  const {box,tube,group,sign}=s;
  const {start,width,count,front,back,screen}=rinseBay;
  const end=start+width*count,m=(start+end)*.5,mid=(front+back)*.5;
  const teal=0x117881,tile=0xc1ddd9,metal=0x92abb5;
  const middle=Math.floor(count/2);
  // Opaque return shields the dry lockers from the pool and shower spray.
  box(deep,center(screen),1.292,center(screen.slice(2)),screen[1]-screen[0],2.584,screen[3]-screen[2]);
  box(oak,screen[0]-.048,2.473,center(screen.slice(2)),.108,.139,screen[3]-screen[2]);
  for(const side of [1,-1])for(let j=0;j<4;j++){
    const z=side===1?20.04:14.99;
    box(j%2?wood:oak,screen[0]-.083,.944,z+.135*j,.154,1.873,.114);
  }
  // A side aisle, not a door in the exterior wall. All stalls open onto the
  // changing room. No court or pool traffic enters through the wet area.
  const [l,r,a,b]=rinseBay.returnWall;
  box(teal,m,1.558,(a+b)/2,r-l,3.116,b-a);
  box(foam,m,2.831,back-.157,r-l,.18,.43);
  box(deep,m,2.73,front,r-l+.14,.503,.134);
  sign('淋浴間',m,2.735,front-.073,1.866,.461,pi,night);
  box(wood,m,2.457,front,r-l+.14,.052,.139);
  for(const rect of screens){
    const x=center(rect);
    box(0xe3e7d8,x,1.255,mid,rect[1]-rect[0],2.497,back-front);
    box(0x227885,x,1.266,front,.138,2.534,.127);
    box(metal,x,2.503,mid,.132,.056,back-front);
    box(0x44878a,x,.173,mid,.132,.311,back-front-.08);
  }
  for(let i=0;i<count;i++){
    const x=start+width*(i+.5),live=i===middle;
    panel(s,0x7db5b8,x,.021,mid,width,back-front);
    // Tiled grid and contrasting recessed linear drain.
    for(let k=0;k<5;k++)for(let j=0;j<7;j++)
      panel(s,(k+j)%3?tile:0xbad7d6,x+(k-2)*.459,.026,mid+(j-3)*.50,.446,.483);
    group(x,0,back,pi,()=>{
      box(0x175869,0,1.203,.016,width-.156,2.4,.038);
      for(let j=0;j<9;j++)box(j<2?deep:j===6?0x45b0ac:0x89c4c8,0,.144+j*.27,.055,width-.161,.254,.043);
      box(live?rim:teal,0,1.432,.078,.71,2.66,.04);
      box(deep,-.709,1.967,.113,.535,.327,.05);
      sign('0'+(i+1),-.709,1.966,.14,.51,.303,0,night);
      tube(metal,[0,1.011,.189],[0,2.172,.189],.039,.039,8);
      tube(metal,[0,2.169,.184],[0,2.169,.799],.037,.037,8);
      tube(ink,[0,2.065,.779],[0,2.172,.779],.222,.078,12);
      tube(foam,[0,2.051,.779],[0,2.067,.779],.216,.217,12);
      tube(metal,[-.237,1.073,.164],[.237,1.073,.164],.081,.081,10);
      for(const direction of [-1,1])
        tube(direction===1?0x389bcc:0xdc623b,[.195*direction,1.072,.158],[.231*direction,1.072,.158],.083,.083,7);
      box(deep,0,.035,1.324,1.798,.022,.189);
      for(let j=-9;j<=9;j++)box(metal,j*.09,.052,1.324,.033,.02,.185);
      box(wood,-.907,1.606,.399,.341,.051,.298);
      if(live){
        tube(teal,[-.889,1.632,.4],[-.889,1.808,.4],.047,.047,8);
        box(foam,-.888,1.847,.401,.068,.066,.061);
      }
      box(metal,.893,1.662,.402,.395,.05,.163);
      box(foam,.845,1.376,.467,.335,.656,.067);
      box(teal,.845,1.131,.509,.322,.057,.025);
      s.part({channel:waterSwitch(i),active:true},()=>{
        box(0x65fff5,0,2.581,.123,.474,.041,.032);
        for(let j=0;j<13;j++){
          const t=j*2.4,dx=Math.sin(t),dz=Math.cos(t);
          const d=.17+.23*j/12;
          const x=dx*d,z=.779+dz*d;
          tube(j%3?0xa9e8ff:0xeffdff,[dx*d*.422,2.068,.779+dz*d*.422],[x,.067,z],.009,.014,4,true);
          box(0xd5f5fc,x,.057,z,.078,.055,.078,0,t);
        }
        for(const d of (live?[.19,.366,.462]:[.366]))s.ring(0x83ddec,0,.057,.779,d,.013,pi/2);
      });
    });
  }
  panel(s,0x318c92,m,.023,front-.424,end-start,.692);
  // Drain / dry boundary tread and a low reflected light strip.
  for(let i=-9;i<=9;i++)panel(s,foam,m+i*.35,.025,front-.421,.119,.354);
  floorLineWet(s);
}

function floorLineWet(s){
  const sky=0x277fa5;
  const [x,z]=rinseBay.turning,bay=rinseBay.start+1.5*rinseBay.width;
  panel(s,sky,(x+bay)/2,.025,z,bay-x+.14,.14);
  panel(s,sky,x,.025,(21+z)/2,.142,z-21);
  panel(s,sky,bay,.025,(24.376+z)/2,.142,24.376-z);
}
