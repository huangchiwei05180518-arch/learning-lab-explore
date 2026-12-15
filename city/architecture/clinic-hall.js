// A daylit teaching pavilion. The glazed walls and the interior partitions
// use the same plan as walking, a continuous portico opens onto the lane.
import {clinic as site} from './sites.js';
import {clinicDesk,clinicSeats,chair,clinicWalls,clinicPoints,porticoPiers} from '../hospital-lobby.js?v=city-hospital-lobby-1';
import {paving} from '../ground-finish.js';
import {attendant} from './people.js';
import {floor} from './finishes.js';

const half=Math.PI/2,pi=Math.PI;
const jade=0x14867f,green=0x175852,steel=0x456571,ink=0x1e394a,milk=0xfdf6e6,
  ivory=0xeceede,sky=0x92cdd1,mint=0xadd1c4,oak=0xb68658,honey=0xe1b16e,gold=0xf7b352;
const teal='#125d5a',navy='#18384f',warm='#ffdb87';
export const queueNumber='B11';
const [l,r,n,f]=site.enclosure;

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
      for(const dy of [0,.123])box(milk,mid,1.192+dy,0,w/spans-.06,.041,.02);
    }
    box(green,0,2.801,0,w,.066,.131);
  });
}

function lantern(s){
  const {box,tube,pane,soft}=s;
  // High clerestory, open to the hall below. The seams follow the glazing.
  for(const d of [-1,1]){
    box(ivory,d*3.627,4.006,-2.76,3.433,.169,7.917);
    box(steel,d*5.308,4.066,-2.76,.074,.301,7.928);
    box(green,0,4.046,-2.78+3.933*d,10.678,.305,.099);
    box(ivory,0,4.006,-2.763+d*3.384,3.82,.169,1.154);
    pane(d*1.911,4.382,-2.76,5.621,.787,half,sky);
    for(let i=-2;i<=2;i++)box(steel,d*1.914,4.395,-2.76+i*1.365,.065,.77,.064);
    pane(0,4.382,-2.76+d*2.783,3.82,.787,0,sky);
    for(const a of [-1,1])box(steel,a*.638,4.381,-2.76+d*2.783,.07,.77,.077);
  }
  soft(jade,0,4.858,-2.761,4.287,.307,6.123,.143);
  for(let i=-4;i<=4;i++){
    const z=-2.76+i*.647;
    box(oak,0,4.651,z,4.066,.159,.104);
    if(i%3===0)box(milk,0,4.562,z,3.391,.071,.082);
  }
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
  const {box,soft,tube,sign,ring}=s;
  const [left,right,back,front]=site.footprint;
  box(paving,0,.041,(back+front)/2,right-left,.119,front-back);
  box(paving,0,.078,1.466,10.724,.145,1.966);
  floor(s,'clinic-floor',[l,r,n,.518],.108,'#e7ecdf','#c6d3cb',
    clinicPoints.map(pt=>[...pt.position,1.68,1.07]),.84);
  // Also cover the lane overlap at the door so the paving never flickers.
  box(mint,0,.127,.656,r-l,.061,.287);
  for(const [i,bounds] of clinicWalls.entries()){
    if(i<5)windowWall(s,bounds,i<2);
    else {
      const [a,b,c,d]=bounds;
      box(ivory,(a+b)/2,1.997,(c+d)/2,b-a,3.807,d-c);
      box(jade,(a+b)/2,1.009,(c+d)/2,b-a+.046,.156,d-c+.047);
      box(oak,(a+b)/2,1.959,d,b-a+.052,3.74,.089);
    }
  }
  lantern(s);
  for(const [x,z] of porticoPiers){
    tube(steel,[x,.153,z],[x,3.099,z],.108,.094,14);
    tube(0xe1e1cb,[x,.153,z],[x,.531,z],.172,.126,14);
    for(const a of [-1,1])tube(steel,[x,2.331,z],[x+a*.473,3.099,z],.069);
  }
  soft(green,0,3.225,1.616,10.674,.348,1.596,.167);
  for(let i=-19;i<=19;i++)box(honey,i*.264,3.018,1.683,.109,.069,1.357);
  soft(milk,0,3.478,2.283,4.348,.926,.186,.279);
  soft(jade,0,3.478,2.383,4.194,.798,.063,.232);
  sign('教 學 醫 院',.429,3.476,2.423,2.761,.556,0,teal);
  ring(milk,-1.347,3.465,2.427,.317,.023);
  for(const [w,h] of [[.443,.136],[.136,.443]])soft(milk,-1.347,3.467,2.431,w,h,.041,.032);
  box(mint,0,3.311,.936,2.797,1.259,.201);
  for(const x of site.door)box(jade,x,1.525,.923,.129,2.747,.264);
  sign('衛教大廳',0,2.76,1.056,1.727,.388,0,teal);
  sign('出口  ↑',0,2.755,.813,1.411,.382,pi,teal);
  for(const a of [-1,1]){
    box(jade,a*.871,.166,1.41,.092,.011,3.723);
    box(jade,a*.871,.12,-1.019,.092,.015,1.146);
    for(const z of [-1.344,-.362,1.601,2.674])box(0xda8c24,a*.184,z>.5?.172:.121,z,.096,.018,.522,0,a>0?-1:1);
    for(let i=0;i<6;i++)box(i%2?oak:honey,a*(4.997-i*.137),1.854,1.113,.063,2.388,.244,0,a*.331);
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
    sign('報 到',.511,.556,.378,.808,.319,0,teal);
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
    queue(s,0,2.103,-.315,1.921);
    box(steel,0,1.331,-.361,.069,1.58,.066);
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
