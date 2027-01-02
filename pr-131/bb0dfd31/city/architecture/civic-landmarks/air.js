import {terminalWing} from './air-front.js';
import {airfield} from '../sites.js';
import {airCounter,landsidePlan} from '../../airport-landside.js?v=city-airport-landside-1';
import {canopyPoint} from '../air-rim.js';

const indigo=0x143752,cream=0xfff6dd,bronze=0xbc702e,lagoon=0x008783,
  metal=0xbbd2d6,honey=0xffb134,coral=0xec5537;

// Fluted hard shell, casters, telescopic handle and a loop of bag tape.
// No bitmap, text, or new UI. The ticket and scales remain on the old desk.
function suitcase(s,x,y,z,paint,scale=1){
  const {box,soft,tube}=s;
  s.group(x,y,z,0,()=>{
    soft(paint,0,.361,0,.465,.592,.251,.064);
    for(const d of [-1,1]){
      for(const v of [-1,1]){
        box(indigo,d*.144,.041,v*.085,.06,.079,.054);
        box(metal,d*.148,.072,v*.086,.056,.032,.069);
      }
      tube(metal,[d*.093,.606,-.077],[d*.093,.867,-.077],.013,.013,5);
      for(const i of [1,2])soft(cream,d*.073*i,.351,.126,.028,.429,.009,.014);
      box(indigo,d*.232,.36,-.026,.009,.468,.036);
    }
    soft(indigo,0,.867,-.077,.241,.045,.059,.018);
    box(cream,-.086,.68,.014,.083,.021,.213);
    box(cream,-.071,.583,.146,.106,.209,.023,0,0,.138);
    box(lagoon,-.063,.539,.159,.102,.077,.009,0,0,.138);
  },scale);
}

// Narrow nested carts in the two recessed strips outside the glass.
function kerb(s){
  const {box,tube}=s;
  for(const d of [-1,1]){
    s.group(landsidePlan.cx+d*2.642,.093,airfield.front-.206,Math.PI,()=>{
      for(let i=0;i<3;i++){
        const x=-.656+.306*i;
        for(const side of [-1,1]){
          const z=side*.124;
          tube(metal,[x,.207,z],[x-.162,1.081,z],.024,.024,6);
          tube(indigo,[x-.129,.927,z],[x+.208,.927,z],.023,.023,5);
          tube(metal,[x+.208,.927,z],[x+.208,.78,z],.017,.017,5);
          for(const dx of [0,.658]){
            const u=x+dx;
            box(metal,u,.142,z,.057,.107,.027);
            tube(indigo,[u,.079,z-.024],[u,.079,z+.024],.077,.077,9);
            tube(metal,[u,.079,z-.028],[u,.079,z+.028],.036,.036,6);
          }
        }
        tube(lagoon,[x-.164,1.084,-.154],[x-.164,1.084,.154],.04,.04,7);
        box(metal,x+.324,.165+.005*i,0,.739,.067,.299+.003*i);
        box(lagoon,x+.033,.781,0,.303,.043,.297);
        box(indigo,x+.033,.841,0,.292,.093,.283);
      }
      suitcase(s,.364,.211,0,d===1?coral:honey);
      suitcase(s,.974,0,0,d===1?honey:lagoon,1.094);
    });
  }
}

// Suspended light scoops anchored directly to existing radial roof ribs.
// The cuts follow the outbound bays, leaving the water/skylight axis open.
function fins(s){
  const {face,tube}=s;
  for(const j of [-4,-2,0,2,4]){
    const angle=j*Math.PI/16;
    const section=(i,edge=0)=>{
      const u=i/8;
      const [x,,z]=canopyPoint(angle,.187+.566*u);
      return [x,3.764+.393*Math.sin(u*Math.PI)+.073*edge,z+edge*.094];
    };
    for(let i=0;i<8;i++){
      const a=section(i),b=section(i+1);
      face(cream,a,section(i,1),section(i+1,1),b);
      face(0xffecbc,b,section(i+1,1),section(i,1),a);
      face(i===7?honey:0xecd3ac,a,b,section(i+1,-1),section(i,-1));
      face(cream,section(i,-1),section(i+1,-1),b,a);
      tube(indigo,section(i,-1),section(i+1,-1),.018,.018,5);
      s.lit(()=>tube(0xffe19e,a,b,.021,.021,5));
    }
    for(const i of [0,4,8])
      tube(metal,section(i),canopyPoint(angle,.187+.566*i/8,-.06),.012,.012,5);
  }
}

// An original scale glider above the board, hung from the roof rib.
// The full-size aircraft and cutaway remain visible on the actual apron.
function glider(s){
  const {tube,face}=s;
  const [x,h,z]=canopyPoint(7*Math.PI/16,.39);
  const height=3.756;
  s.group(x,height,z,-.534,()=>{
    tube(metal,[0,0,.42],[0,h-height,0],.01,.01,4);
    tube(metal,[0,0,-.414],[0,h-height,0],.01,.01,4);
    tube(cream,[0,0,-.73],[0,0,-.44],.029,.105,9);
    tube(cream,[0,0,-.44],[0,0,.577],.105,.04,9);
    tube(lagoon,[0,0,.577],[0,.024,.727],.041,.021,7);
    s.oval(indigo,0,.071,-.392,.082,.068,.217);
    for(const d of [-1,1]){
      for(const [l,r,t,p,q,u] of [[.025,1.092,-.269,-.042,.107,.12],[.018,.354,.466,.584,.651,.666]]){
        const a=[l*d,0,t],b=[r*d,.094,p],c=[r*d,.094,u],e=[l*d,0,q];
        // Both skins meet at the spars. Wind the mirrored wing in reverse.
        const edge=[a,b,c,e];
        if(d>0)edge.reverse();
        for(let k=0;k<4;k++){
          const m=edge[k],n=edge[(k+1)%4];
          face(cream,m,n,[r*d*.42,.082,p]);
          face(cream,n,m,[r*d*.42,.009,p]);
        }
        const tip=[r*d,.183,p+.043];
        face(honey,b,tip,c);face(honey,c,tip,b);
        tube(lagoon,a,b,.026,.013,6);
        tube(bronze,c,e,.009,.019,5);
      }
      const fin=[[0,0,.454],[d*.016,.282,.619],[d*.016,.282,.696],[0,0,.704]];
      face(lagoon,...(d<0?fin.reverse():fin));
    }
  });
}

export function departures(s){
  terminalWing(s,true);
  kerb(s);
  fins(s);
  glider(s);
  s.group(...airCounter.mount(),()=>{
    s.part({fromStreet:true},()=>s.box(indigo,.969,1.082,.095,.438,.019,.269));
    suitcase(s,.969,1.091,.095,honey,.884);
  });
}
