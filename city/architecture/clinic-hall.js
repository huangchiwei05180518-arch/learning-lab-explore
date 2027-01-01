// The public clinic now uses a single exterior for both resolutions.
export {carePavilion as pavilion} from './civic-landmarks/clinic.js';
import {caseTags} from './civic-landmarks/care-plan.js';
import {clinicDesk,clinicSeats,chair} from '../hospital-lobby.js?v=city-hospital-lobby-1';
import {attendant} from './people.js';

const half=Math.PI/2,pi=Math.PI;
const jade=0x14867f,green=0x175852,steel=0x456571,ink=0x1e394a,milk=0xfdf6e6,
  ivory=0xeceede,sky=0x92cdd1,mint=0xadd1c4,oak=0xb68658,honey=0xe1b16e,gold=0xf7b352;
const teal='#125d5a',navy='#18384f',warm='#ffdb87';
export const queueNumber=caseTags.queue;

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
    const board=-.187;
    queue(s,board,1.688,-.315,1.449);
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
