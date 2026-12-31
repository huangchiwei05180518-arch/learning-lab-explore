// A daylit teaching pavilion. The glazed walls and the interior partitions
// use the same plan as walking, a continuous portico opens onto the lane.
import {caseTags} from './civic-landmarks/care-plan.js';
import {clinic as site} from './sites.js';
import {clinicDesk,clinicSeats,chair,clinicWalls,clinicPoints,porticoPiers} from '../hospital-lobby.js?v=city-hospital-lobby-1';
import {clinicCanopy,hangingGarden} from './garden-forms.js';
import {paving} from '../ground-finish.js';
import {attendant} from './people.js';
import {floor} from './finishes.js';

const half=Math.PI/2,pi=Math.PI;
const jade=0x14867f,green=0x175852,steel=0x456571,ink=0x1e394a,milk=0xfdf6e6,
  ivory=0xeceede,sky=0x92cdd1,mint=0xadd1c4,oak=0xb68658,honey=0xe1b16e,gold=0xf7b352;
const teal='#125d5a',navy='#18384f',warm='#ffdb87';
export const queueNumber=caseTags.queue;
const [l,r,n,f]=site.enclosure;

// Keep a clear sight line at eye height. The two faces of the glass share
// the same marks, including from a step away when the sill is out of view.
function glazingMarks(s,x,w){
  const {box}=s;
  box(milk,x,1.215,0,w,.042,.015);
  box(jade,x,1.628,0,w,.037,.012);
  box(milk,x,1.651,0,w,.012,.013);
  for(const d of [-1,1]){
    const u=x+d*w*.25;
    box(green,u,1.609,0,.132,.128,.018);
    box(milk,u,1.609,0,.088,.029,.024);
    box(milk,u,1.609,0,.029,.088,.023);
  }
}

// Narrow planters sit on the street half of the sill, within the wall's
// collision margin. Fold each leaf along its midrib; no extra texture.
function sillGarden(s,x,w){
  const {box,face}=s;
  box(green,x,.891,1.05,w,.139,.145);
  box(honey,x,.951,1.05,w+.027,.037,.166);
  for(let i=-3;i<=3;i++){
    const u=x+i*w/7.8;
    for(const d of [-1,1]){
      const h=1.077+.042*((i+4+d)%3);
      const base=[u,.959,1.053],tip=[u+d*.138,h,1.076+d*.037];
      const edge=[u+d*.012,h-.038,1.025],outer=[u+d*.113,.982,1.118];
      face(0x318063,base,outer,tip);
      face(0x649c55,tip,outer,base);
      face(0x8fc95e,base,tip,edge);
      face(0x58a466,edge,tip,base);
    }
  }
}

function windowWall(s,[a,b,c,d],side=false){
  const {group,box,pane}=s;
  const w=side?d-c:b-a,thickness=side?b-a:d-c;
  group((a+b)/2,0,(d+c)/2,side?half:0,()=>{
    box(ivory,0,.365,0,w,.73,thickness);
    box(mint,0,3.597,0,w,.715,thickness);
    box(green,0,.248,0,w,.231,thickness+.028);
    for(const y of [.716,3.24])box(steel,0,y,0,w,.098,thickness+.063);
    box(oak,0,.797,0,w,.064,thickness+.099);
    const spans=Math.ceil(w/1.506);
    for(let i=0;i<=spans;i++){
      const x=-w*.5+i*w/spans;
      box(steel,x,2.01,0,.073,2.49,thickness*.76);
      if(i===spans)continue;
      const mid=x+.5*w/spans;
      pane(mid,2.014,0,w/spans-.06,2.432,0,sky);
      glazingMarks(s,mid,w/spans-.06);
    }
    box(green,0,2.801,0,w,.066,.131);
  });
  if(c===f)sillGarden(s,(a+b)/2-Math.sign(a)*.347,w-1.002);
}

function garden(s){
  const {box,tube,soft}=s;
  clinicCanopy(s,true);
  hangingGarden(s,true);
  box(steel,0,3.464,1.19,.095,1.163,.11);
  for(const x of [-1.365,0,1.365]){
    tube(steel,[x,4.068,1.188],[x,3.512,2.235],.047);
    tube(steel,[x,3.408,1.072],[x,3.408,2.157],.034);
  }
  // The switchable directory mounts directly on two brackets. Disabling
  // street signs exposes the open clerestory, not the back of a billboard.
  for(const d of [-1,1])box(steel,d*1.365,3.41,2.132,.059,.718,.361);
  box(milk,0,2.958,2.158,3.614,.068,.114);
  for(const a of [-1,1]){
    for(let i=0;i<=9;i++)box(i%3?oak:honey,a*(2.088+i*.346),3.858,-2.794,.076,.151,7.456);
    for(const z of [-5.277,-2.412,-.641]){
      tube(steel,[a*3.316,3.342,z],[a*3.316,3.89,z],.017);
      soft(steel,a*3.316,3.311,z,2.094,.096,.183,.04);
      box(0xffefbc,a*3.316,3.258,z,1.993,.049,.164);
    }
  }
}

export function pavilion(s){
  const {box,tube,sign}=s;
  const [left,right,back,front]=site.base;
  box(paving,0,.041,(back+front)/2,right-left,.119,front-back);
  box(paving,0,.078,1.466,10.724,.145,1.966);
  floor(s,'clinic-floor',[l,r,n,.518],.108,'#e7ecdf','#c6d3cb',
    clinicPoints.map(pt=>[...pt.position,1.68,1.07]),.84);
  // Also cover the lane overlap at the door so the paving never flickers.
  box(mint,0,.127,.656,r-l,.061,.287);
  for(const [i,bounds] of clinicWalls.entries()){
    if(i<5||bounds[3]===n)windowWall(s,bounds,i<2);
    else {
      const [a,b,c,d]=bounds;
      box(ivory,(a+b)/2,1.997,(c+d)/2,b-a,3.807,d-c);
      box(jade,(a+b)/2,1.009,(c+d)/2,b-a+.046,.156,d-c+.047);
      box(oak,(a+b)/2,1.959,d,b-a+.052,3.74,.089);
    }
  }
  if(site.gallery){
    const {gap,flags}=site.gallery;
    for(const a of [-1,1]){
      box(green,(gap+.063)*a,1.373,n-.093,.137,2.549,.294);
      box(oak,(gap+.07)*a,1.352,n+.067,.062,1.939,.03);
      box(jade,a*.299,.122,n+1.17,.071,.016,2.342);
    }
    box(ivory,0,3.346,n-.109,2*gap,1.235,.2);
    box(green,0,2.635,n-.099,2*gap+.125,.466,.309);
    sign('花園 · '+flags,0,2.637,n+.069,1.659,.35,0,teal);
    sign('回衛教大廳',0,2.642,n-.267,1.553,.369,pi,teal);
    box(jade,0,.11,n-.124,2*gap,.031,.283);
  }
  garden(s);
  for(const [x,z] of porticoPiers){
    tube(steel,[x,.153,z],[x,3.55,z],.108,.094,14);
    tube(0xe1e1cb,[x,.153,z],[x,.531,z],.172,.126,14);
    for(const a of [-1,1])tube(steel,[x,2.331,z],[x+a*.473,3.502,z],.069);
  }
  box(mint,0,3.311,.936,2.797,1.259,.201);
  // The outer fascia and return sign share a solid header. Keep both
  // jambs outside the route used by the wheelchair and the floor arrows.
  box(green,0,2.758,.929,3.018,.515,.329);
  box(honey,0,3.022,.929,3.154,.059,.386);
  box(steel,0,2.503,.929,3.056,.055,.369);
  sign('衛教大廳',0,2.758,1.1,1.786,.408,0,teal);
  sign('出口  ↑',0,2.758,.758,1.411,.388,pi,teal);
  for(const x of site.door){
    const jamb=x+Math.sign(x)*.067;
    box(jade,jamb,1.329,.929,.156,2.351,.224);
    box(green,jamb,.337,.929,.184,.368,.26);
    box(honey,jamb,1.397,.929,.073,2.154,.256);
    box(milk,x*.805,2.758,.929,.249,.078,.347);
    box(milk,x*.805,2.758,.929,.078,.249,.345);
  }
  for(const a of [-1,1]){
    box(jade,a*.871,.166,1.41,.092,.011,3.723);
    box(jade,a*.871,.12,-1.019,.092,.015,1.146);
    for(const z of [-1.344,-.362,1.601,2.674])box(0xda8c24,a*.184,z>.5?.172:.121,z,.096,.018,.522,0,a>0?-1:1);
    // Recess the fins between the pane and the outer frame. The near
    // plane must stay clear even when sliding sideways along the glass.
    for(let i=0;i<6;i++)box(i%2?oak:honey,a*(4.997-i*.137),1.854,1,.063,2.388,.096,0,a*.331);
  }
}

function queue(s,x,y,z,w){
  s.soft(ink,x,y,z,w,.421,.097,.06);
  for(const active of [false,true]){
    s.part({channel:'checkIn',active},()=>{
      s.sign((active?'叫號　':'報到　')+queueNumber,x,y,z+.054,w-.092,.327,0,navy,active?warm:'#ebfaf2');
      s.oval(active?gold:jade,x+w*.421,y+.111,z+.057,.035,.035,.017);
    });
  }
}

export function reception(s){
  const {box,tube,sign,soft,group,part}=s;
  group(...clinicDesk.mount(),()=>{
    // Low check-in counter with a stepped accessible end and a ticket slot.
    for(const x of [-.831,.884]){
      tube(steel,[x,.917,-.551],[x,2.373,-.551],.032);
      box(steel,x,2.012,-.464,.055,.057,.19);
    }
    soft(green,0,.482,.052,2.274,.894,.559,.11);
    for(let i=-12;i<=12;i++)box(i%3?oak:honey,i*.083,.508,.343,.064,.656,.042);
    soft(milk,0,.954,.007,2.322,.104,.754,.046);
    soft(mint,.652,1.069,.04,.992,.18,.609,.061);
    soft(milk,.652,1.185,.024,1.039,.071,.717,.028);
    sign('報 到',.024,.766,.378,.675,.224,0,teal);
    // Computer and scanner face the staff member. The number is readable
    // from the front here and from the seats on the far side of the lobby.
    attendant(s,-.122,.006,-.537,.219,{coat:0x278580,trim:0xeaf2e1,bun:true,
      hands:[[-.362,1.103,.361],[.331,1.163,.421]]});
    tube(steel,[.553,1.203,-.051],[.553,1.459,.023],.041);
    soft(ink,.554,1.478,-.014,.603,.38,.056,.034,-.084,.277);
    soft(steel,.56,1.446,.011,.394,.214,.054,.022,-.084,.277);
    box(milk,.568,1.442,.044,.093,.042,.014,0,.277);
    soft(steel,-.741,1.107,.136,.384,.239,.345,.068);
    soft(ink,-.741,1.139,.311,.288,.044,.022,.008);
    soft(gold,-.742,1.236,.126,.162,.042,.124,.01);
    part({channel:'checkIn',active:true},()=>{
      soft(milk,-.741,1.164,.394,.233,.147,.018,.01,-.26);
      sign(queueNumber,-.742,1.164,.427,.206,.118,0,'#fff8de',navy);
    });
    queue(s,-.015,2.147,-.358,1.969);
    sign('01   報到與詢問',-.031,2.526,-.348,2.012,.298,0,teal);
  });
}

export function waiting(s){
  const {box,tube,ring,sign,soft,group,part}=s;
  group(...clinicSeats.mount(),()=>{
    // Centre the whole board below the two rows of controls even at 320×568.
    const board=-.165;
    queue(s,board,1.688,-.315,1.637);
    box(steel,board,1.056,-.361,.069,1.207,.066);
    box(steel,0,.386,0,2.029,.078,.145);
    for(const a of [-1,1]){
      box(steel,.789*a,.228,0,.071,.381,.124);
      soft(steel,.789*a,.062,0,.102,.092,.687,.024);
    }
    for(let i=-1;i<=1;i++){
      const x=i*.712,tint=i===0?0xe4a45d:0x45998c;
      soft(tint,x,.508,.052,.634,.123,.693,.049,.042);
      soft(tint,x,.799,-.281,.632,.687,.125,.081,-.138);
      box(milk,x,.893,-.186,.31,.031,.023,-.138);
    }
    for(let i=0;i<=3;i++){
      const x=(i-1.5)*.711;
      tube(steel,[x,.397,-.038],[x,.7,.034],.019);
      soft(oak,x,.719,.025,.067,.063,.434,.031);
    }
  });
  group(...chair.mount(),()=>{
    soft(ink,0,.547,-.029,.543,.061,.468,.021);
    soft(jade,0,.835,-.262,.547,.502,.089,.084,-.082);
    sign('輪椅',0,.901,-.208,.369,.177,0,teal);
    for(const a of [-1,1]){
      const x=.339*a;
      ring(ink,x,.329,-.077,.299,.027,0,half);
      ring(steel,x+.045*a,.329,-.077,.254,.012,0,half);
      tube(steel,[x-.072*a,.329,-.077],[x+.063*a,.329,-.077],.041);
      for(let i=0;i<8;i++){
        const t=pi*i/4;
        tube(steel,[x,.329,-.077],[x,.329+.303*Math.cos(t),-.077+.303*Math.sin(t)],.006,.006,5);
      }
      tube(steel,[a*.255,.267,-.031],[a*.255,1.156,-.297],.021);
      tube(ink,[a*.255,1.156,-.297],[a*.255,1.154,-.455],.034);
      tube(steel,[a*.262,.757,.141],[a*.262,.098,.318],.022);
      soft(ink,a*.254,.762,-.014,.091,.061,.379,.028);
      ring(ink,a*.27,.088,.358,.072,.021,0,half);
      tube(steel,[a*.235,.47,.223],[a*.17,.192,.403],.018);
      for(const active of [false,true])part({channel:'wheelchair',active},()=>{
        soft(active?honey:steel,a*.137,active?.193:.297,active?.504:.409,
          .244,.044,.24,.02,active?0:-half);
      });
    }
  });
}
