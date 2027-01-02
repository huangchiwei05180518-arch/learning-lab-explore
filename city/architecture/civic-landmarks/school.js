// Two daylight courts at the brick school. The clock, both towers, the
// teaching truss and every operable classroom item remain in their own plan.
import {desks,board} from '../learning-plan.js';

const ink=0x183d48,teal=0x1c8888,red=0xd85a36,blue=0x4488b7,
  gold=0xf5b53d,iceBlue=0xd5eff3,cream=0xffebc8,paper=0xfff5d6,wood=0xbd7443,leaf=0xa6c95d;
const half=Math.PI/2;

function recess({box,tube,ring}){
  // Low painted surfaces extend only into the existing front yard.
  for(const d of [-1,1]){
    const x=3.13*d;
    box(d<0?0xd78b69:0x74b4a4,x,.009,-1.979,3.777,.032,2.94);
    for(const z of [-.558,-3.392])box(cream,x,.028,z,3.699,.004,.051);
    for(const a of [-1,1])box(cream,x+a*1.827,.028,-1.977,.049,.004,2.85);
  }
  for(let i=0;i<5;i++){
    const z=-.918-i*.508;
    for(const x of i%2?[0]:[-.248,.248]){
      box(cream,-2.457+x,.032,z,.492,.006,.504);
      box([gold,teal,red,blue,leaf][i],-2.457+x,.038,z,.424,.006,.437);
    }
  }
  for(const r of [.41,.813,1.17])ring(cream,2.79,.04,-1.924,r,.018,half);
  tube(gold,[2.79,.029,-1.924],[2.79,.041,-1.924],.232,.232,18);
  for(let i=0;i<8;i++){
    const t=Math.PI*i*.25;
    box(i%2?paper:gold,2.79+.979*Math.cos(t),.045,-1.924+.979*Math.sin(t),.197,.008,.063,0,-t);
  }
  // Keep the path clear and continue it to the old door mat.
  box(0xeac39a,0,.011,-1.952,2.448,.033,3.042);
  for(const d of [-1,1]){
    box(cream,1.12*d,.034,-1.948,.057,.008,3.009);
    for(let i=0;i<8;i++)box(i%2?teal:gold,.971*d,.034,-.671-i*.361,.12,.008,.25);
  }
}

// Connect both play courts to the classroom without covering any lights,
// raising the roof or moving the existing windows. The ropes hang clear
// of the ventilated canopy, independent of the truss and roof cutaway.
function courtyardEdges({box,tube,face}){
  for(const d of [-1,1]){
    for(const x of [1.423,4.288]){
      tube(ink,[d*x,2.626,-1.146],[d*x,2.626,-.163],.024,.024,6);
      tube(wood,[d*x,2.626,-1.146],[d*x,2.944,-.311],.021,.021,6);
    }
    // Tiled base and seedlings on the sill below the clear glazing.
    box(cream,d*2.768,.773,-.068,3.129,.059,.064);
    box(ink,d*2.768,.149,-.028,3.125,.143,.079);
    for(let i=0;i<4;i++){
      box(i%2?0xe39865:0xcf7353,d*(1.561+i*.801),.457,-.024,.75,.426,.091);
      if(i===0||i===3)continue;
      const x=d*(1.063+i*1.126);
      box(ink,x,.88,-.016,.714,.166,.15);
      box(cream,x,.951,-.015,.746,.041,.169);
      for(let j=-2;j<=2;j++){
        const u=x+j*.119,h=1.104+.061*((j+3)%3);
        tube(0x32734d,[u,.954,-.021],[u,h,-.018],.011,.008,5);
        for(const a of [-1,1]){
          const base=[u,h-.078,-.028],mid=[u+a*.062,h-.077,-.079],tip=[u+a*.112,h+.018,-.013];
          face(a<0?0x65ad63:leaf,base,mid,tip);
          face(0x6fae65,tip,mid,base);
        }
      }
    }
    const point=t=>[d*(1.423+2.865*t),2.626-.169*Math.sin(t*Math.PI),-1.146];
    for(let i=0;i<6;i++){
      const a=point(i/6),b=point((i+1)/6);
      tube(ink,a,b,.014,.014,5);
      const l=point((i+.083)/6),r=point((i+.917)/6),p=point((i+.53)/6);
      p[1]-=.331;p[2]+=.113;
      const color=[red,cream,teal,gold,blue,cream][i];
      face(color,l,r,p);face(color,r,l,p);
    }
  }
}

function bell({box,tube,oval,ring}){
  // The clapper hangs above the doorway, behind the sign and below the dial.
  const z=-.847;
  box(ink,0,2.546,z,.531,.065,.127);
  ring(wood,0,2.484,z,.063,.018);
  for(const [a,b,ra,rb,color] of [
    [2.417,2.468,.122,.058,0xe6a544],[2.281,2.417,.157,.122,gold],
    [2.225,2.281,.207,.157,0xffcd58],[2.201,2.225,.211,.207,wood]
  ])tube(color,[0,a,z],[0,b,z],ra,rb,16);
  ring(gold,0,2.21,z,.207,.019,half);
  oval(0x804625,0,2.178,z,.059,.066,.059);
}

function globe({tube,face,ring}){
  // A small globe in a tilted meridian cradle on the science-side bench.
  const x=1.808,z=.739,y=1.308;
  tube(ink,[x,.478,z],[x,.565,z],.215,.176,12);
  tube(wood,[x,.557,z],[x,y-.337,z],.06,.038,10);
  ring(gold,x,y,z,.366,.027);
  tube(ink,[x-.16,y-.347,z],[x+.16,y+.347,z],.022,.022,7);
  // Small, unlabelled globe with a blue ocean, graticule and schematic land.
  const point=(i,j)=>{
    const a=i*Math.PI/14,b=j*Math.PI/14;
    const r=.32*Math.cos(b);
    return [x+r*Math.sin(a),y+.32*Math.sin(b),z-r*Math.cos(a)];
  };
  for(let i=-14;i<14;i++)for(let j=-7;j<7;j++){
    const u=i+.5,v=j+.5;
    const region=(a,b,w,h)=>((u-a)/w)**2+((v-b)/h)**2<1;
    const land=region(-3,2.7,2.8,1.6)||region(-1.7,1,.86,1.2)||region(-.8,-1.18,1.26,1.48)
      ||region(-1.41,-2.8,.84,1.21)||region(2.76,.39,1.716,1.728)||region(3.03,-1.4,.88,1.74)
      ||region(6.07,2.672,4.588,1.616)||region(8.99,-2.7,1.4,.92)||region(-10.1,2,2.55,1.368);
    const color=Math.abs(v)>6?iceBlue:land?(v>1?leaf:0x83b851):0x278dbf;
    const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
    if(j===-7)face(color,a,b,c);
    else if(j===6)face(color,a,b,d);
    else face(color,a,b,c,d);
  }
  for(const a of [0,half/2,-half/2])ring(iceBlue,x,y,z,.321,.004,0,a+half);
  for(const t of [-.225,0,.225])ring(iceBlue,x,y+t,z,.32*Math.cos(t?Math.PI/4:0),.004,half);
}

function classroom(s){
  const {group,box,tube,soft,ring}=s;
  // Satchels and cups sit on existing seats and desktops.
  for(const [i,[x,z]] of desks.entries()){
    const tint=[red,blue,gold,teal][i];
    soft(tint,x,.927,z-.766,.418,.491,.094,.083);
    soft(cream,x,.869,z-.812,.334,.203,.033,.051);
    box(ink,x,.926,z-.828,.29,.024,.024);
    ring(ink,x,1.164,z-.768,.073,.017);
    for(const a of [-1,1])box(ink,x+a*.114,.984,z-.713,.047,.053,.142);
    tube(teal,[x+.007,.831,z+.108],[x+.007,.978,z+.108],.059,.068,8);
    for(let j=-1;j<=1;j++){
      const top=[x+.071*j,1.158+.043*j,z+.117];
      tube([gold,blue,red][1+j],[x,.938,z+.117],top,.018,.018,5);
      tube(cream,top,[top[0]+.013*j,top[1]+.055,top[2]],.018,.002,5);
    }
  }
  // Realistic classroom chalk compass and wooden meter stick tucked on the
  // board rail, clear of the chalk handwriting. Neither side changes with E.
  group(...board.mount(),()=>{
    box(wood,0,2.546,.072,4.212,.083,.119);
    box(cream,-1.84,1.28,.134,.082,.56,.032);
    for(let j=0;j<9;j++)box(wood,-1.82,1.03+j*.058,.154,j%4?.032:.054,.01,.016);
    for(const d of [-1,1])tube(d<0?gold:cream,[1.72,2.22,.135],[1.72+.115*d,1.92,.135],.022,.01,6);
    ring(gold,1.72,2.255,.135,.046,.014);
    for(let j=0;j<4;j++)box([red,gold,teal,paper][j],-.543+j*.127,.659,.163,.106,.044,.041);
  });
}

// Lived-in foyer credenza items: sign-in register, small brass desk bell,
// lost-and-found basket with a yellow cap, folded umbrellas, and a potted fern.
function foyerLife({box,tube,soft,oval,ring}){
  const top=.953,z=2.45;
  // Open attendance & visitor sign-in register with pen cup (east/left from door).
  box(teal,.54,top+.014,z,.38,.024,.24,0,.08);
  box(paper,.54,top+.027,z,.34,.012,.21,0,.08);
  box(ink,.54,top+.034,z,.012,.008,.21,0,.08);
  tube(wood,[.24,top,.01+z],[.24,top+.11,.01+z],.042,.048,8);
  tube(red,[.23,top+.07,z+.01],[.20,top+.18,z+.02],.011,.008,5);
  tube(blue,[.25,top+.07,z],[.28,top+.17,z-.01],.011,.008,5);
  // Small brass reception bell beside the register.
  tube(ink,[.05,top,z-.03],[.05,top+.018,z-.03],.065,.065,12);
  oval(gold,.05,top+.034,z-.03,.058,.038,.058);
  tube(ink,[.05,top+.068,z-.03],[.05,top+.082,z-.03],.014,.014,8);
  // Woven lost-and-found tray with a folded yellow sun-hat & blue pencil pouch.
  box(wood,-.16,top+.04,z,.34,.08,.22);
  box(0x8e5936,-.16,top+.06,z,.29,.055,.17);
  oval(gold,-.21,top+.095,z-.01,.11,.055,.09);
  soft(blue,-.07,top+.085,z+.02,.13,.045,.075,.018);
  // Ceramic planter with leafy fern + stacked class newsletters (west/right from door).
  box(cream,-.52,top+.02,z+.02,.24,.036,.18,0,-.12);
  box(paper,-.52,top+.044,z+.01,.22,.018,.16,0,.05);
  tube(0xb35337,[-.74,top,z],[-.74,top+.17,z],.082,.108,10);
  tube(0x543d30,[-.74,top+.16,z],[-.74,top+.175,z],.096,.096,10);
  for(let i=0;i<6;i++){
    const a=i*1.05;
    oval(i%2?0x3e8361:leaf,-.74+.08*Math.sin(a),top+.27+.02*(i%3),z+.08*Math.cos(a),.045,.13,.036,.55,a,0);
  }
  // Two folded umbrellas tucked in the lower right cubby recess.
  for(const [dx,col] of [[.49,blue],[.61,gold]]){
    tube(col,[dx,.15,2.39],[dx+.03,.78,2.38],.032,.024,8);
    ring(wood,dx+.03,.81,2.38,.028,.01);
  }
}

export function schoolCourts(s){
  recess(s);
  courtyardEdges(s);
  bell(s);
  globe(s);
  classroom(s);
  foyerLife(s);
}
