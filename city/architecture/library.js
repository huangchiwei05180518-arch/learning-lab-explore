import {readingRoof,readingArch,readingCeiling} from './campus-forms.js';
import {overviewOf} from './building-view.js';
import {library as site} from './sites.js';
import {readingNook} from '../campus-reading.js?v=city-campus-reading-1-sign-1';
import {readingList,reception,terminal,selfLoan,sunDesk,shelves,libraryPlan,libraryEquipment} from './learning-plan.js';
import {campusWing} from './campus-wing.js';
import {workshop,interact,deck,lights,chair,table,spots,pi,ink,wood,oak} from './campus-fit.js';

const teal=0x1d615c,cedar=0x935239;
const dark='#133f44',warm='#ffdfaa';

export const inspect=overviewOf(site,{
  focus:[0,1.774,2.382],range:16.7,span:9.43,azimuth:-.473,tilt:.322,
  whole:'木平台是戶外閱覽角，隔著步道才是圖書館的格柵和屋簷。',
  cut:'館內閱覽席在格柵窗旁，書架靠後牆。戶外兩排書架在木平台上。'
});
export const duty=[...libraryEquipment.flatMap(d=>d.ports),
  ['sort-cart',-4.93,1.01,5.251],['desk-bell',-4.862,1.164,3.02]];
export function* build(list){
  yield* workshop(list,site,duty,envelope,stacks);
}
export const interior=campusWing(site,libraryPlan,'館內設備','./library-interior.js',workAt);
export const fixtureAt=interior.fixtureAt;
function workAt(p,values){
  const loan=values?.get('scanLoan');
  return interact(site,[
    [terminal,'bookQuery','查「身體組成」','清除查詢'],
    ...shelves.map((d,i)=>[d,d.id,(loan&&i===2?'讀電子版 ':'讀 ')+readingList[i][0]]),
    [sunDesk,'libraryShade','轉動格柵','轉回格柵'],
    loan?[selfLoan,'studyC03','讀借來的 C03']:[selfLoan,'scanLoan','試借 C03'],
    loan?[reception,'bookReturn','歸還 C03']:[reception,'sortBooks','整理還書車','放回書車']
  ],p);
}
export const walks=[site.route({
  id:'library',clearance:.054,
  near:({x,z})=>x>=-6.19&&x<=6.19&&z<=5.76&&(z>=-.852||x>=-5.52&&x<=-2.16&&z>=-3.85),
  observations:libraryPlan.observations,
  via:[...libraryPlan.via,[-3.68,-.726],[-3.68,.616],[-3.67,1.518],[-3.64,3.568],[-3.151,4.676],
    [-2.21,1.614],[-1.881,4.033],[-.664,2.169],[-.06,3.426],[1.025,2.464],
    [2.212,3.646],[4.12,3.39],[4.08,2.535]],
  stops:[
    ['進館查架號',...terminal.views[0]],
    // Use the same stack and reading position. Frame the classification strip
    // and book together between the top controls and the movement pad.
    ['找到 C03',...shelves[2].views[0].slice(0,3),.037],
    ['試自助借書',...selfLoan.views[0]],
    ['到窗邊看格柵',...sunDesk.views[0]],
    ['到櫃台還書',...reception.views[0]],
    ...libraryPlan.stops,
    ['從書架走回門外',...site.entrances.library]
  ]
})];

function envelope(s){
  const {box,group,pane,tube,sign,part}=s;
  deck(s,site,0xe4c692);
  // The nearby public shelves have their own floor, sign and shade. Attach
  // posts to the bookcases, outside the clear aisle and library itinerary.
  const middle=(readingNook.A[0]+readingNook.B[1])/2;
  const [x,z]=site.local(middle,readingNook.A[2]);
  if(site.distance({x:readingNook.A[0],z:readingNook.A[3]})<4){
    group(x,0,z,-site.heading,()=>{
      for(const u of [-1.371,1.371]){
        for(const v of [.034,1.705])box(teal,u,1.229,v,.07,2.438,.07);
        box(oak,u*.829,2.377,.864,.925,.074,2.089);
        box(teal,u*.829,2.433,.864,.978,.06,2.143);
        box(wood,u*.829,2.398,1.888,.92,.106,.08);
      }
      // Hang the transom on the far pair of posts. Visitors on the floor
      // plaque can see the name between the two banks of books.
      const rail=1.705;
      box(teal,0,2.275,rail,2.809,.44,.108);
      // Centre the inside face on the B02 reading strip. Lower it clear of
      // the eaves. The street face still lines up with the full passage.
      const atBook=(readingNook.read[0]+readingNook.read[1])/2-middle;
      sign('戶外閱覽角',atBook,2.218,rail-.061,1.29,.225,pi,'#14544e',warm);
      for(const u of [-1,0,1])box(oak,-.46+u*.085,2.218,rail-.056,.052,u===0?.14:.19,.014,0,0,u===1?.23:0);
      box(oak,-.975,2.218,rail-.056,.536,.022,.014);
      box(oak,1.236,2.218,rail-.056,.141,.022,.014);
      sign('戶外閱覽角',0,2.272,rail+.061,1.63,.284,0,'#14544e',warm);
      for(const u of [-1,1])box(oak,u*1.085,2.273,rail+.056,.403,.022,.014);
    });
  }
  // High daylight strip above the collection leaves a solid backing for
  // the stacks. The outer battens line up with the six clerestory bays.
  lights(s,0,5.64,12.28,3.541,2.836,3.423,6,0xdeba86);
  for(let i=0;i<6;i++){
    const centre=(i-2.5)*12.28/6;
    box(i%2?0xb97c4f:0xc48d5e,centre,1.499,5.771,1.947,2.453,.046);
    for(let j=-3;j<=3;j++)box(cedar,centre+j*.28,1.499,5.805,.047,2.449,.053);
  }
  for(const y of [.202,2.734])box(teal,0,y,5.801,12.293,.144,.163);
  box(wood,-5.486,1.644,.106,1.388,3.282,.203);
  box(cedar,-3.68,2.982,.062,2.178,.636,.222);
  lights(s,1.747,.106,8.648,3.286,.384,2.941,7,0x815039);
  for(const side of [-1,1]){
    group(side*6.068,0,2.87,side*pi/2,()=>{
      lights(s,0,0,5.546,3.67,.718,3.084,5,0xc28d5d);
      for(let i=-3;i<=3;i++)box(wood,i*.861,1.913,.191,.067,3.632,.267,0,-.555);
    });
    box(ink,5.989*side,1.751,.115,.18,3.483,.255);
    box(ink,5.989*side,1.838,5.55,.18,3.61,.248);
    tube(0x526967,[side*6.275,.146,5.598],[side*6.275,3.896,5.598],.071);
  }
  // Deep overhang and sloped planted roof, with an open reading bay
  // instead of flat window artwork. All slats leave the entrance clear.
  s.part({roofPanel:true},()=>readingRoof(s));
  readingArch(s);
  for(const x of [-4.86,-2.498,1.654,6.017])box(cedar,x,1.69,-.16,.094,3.391,.191);
  sign('出口',-3.68,2.916,.188,1.448,.371,0,dark,warm);
  // Each bank pivots around its own centre. The upper and lower rails
  // hold the slats outside the glazing in both positions.
  for(const y of [.38,2.969])box(ink,1.69,y,-.238,8.652,.066,.297);
  for(const active of [false,true])part({channel:'libraryShade',active},()=>{
    for(let i=0;i<19;i++){
      const x=-2.36+i*.451;
      group(x,1.683,-.275,active?1.126:.263,()=>{
        box(i%3===2?0xa66a42:wood,0,0,0,.071,2.561,.414);
        box(oak,0,0,-.216,.074,2.56,.023);
      });
    }
    // A schematic trace on the tabletop compares the view at two angles.
    for(let i=0;i<6;i++)box(0xd39864,3.168+i*.425,.922,.781,active?.297:.061,.004,.829,0,active?.142:.316);
  });
  part({roofPanel:true},()=>{
    for(const x of [-4.038,-.884,2.79,5.161]){
      for(const z of [1.263,4.057])spots(s,x,z,2.692,readingCeiling(x,z));
    }
  });
}

// The louvres cast onto this reading desk even before the detailed
// fittings arrive. Keep permanent furniture, shelf rails and glazing.
// The books seen through the window are replaced in the same frames.
function stacks(s){
  const {box,group}=s;
  table(s,sunDesk.position[0],sunDesk.position[1],2.989,.842,.895);
  for(const x of [3.317,5.15])s.group(x,0,1.645,pi,()=>chair(s,0,0));

  for(const d of shelves){
    group(...d.mount(),()=>{
      box(cedar,0,1.167,-.223,2.294,2.299,.128);
      for(const a of [-1,1])box(wood,a*1.096,1.199,.042,.086,2.395,.541);
      for(let j=0;j<=5;j++)box(oak,0,.211+.431*j,.081,2.286,.048,.537);
      s.part({fromStreet:true},()=>{
        for(let j=0;j<5;j++){
          for(let k=0;k<4;k++){
            const h=.292+.04*((k+j)%3);
            const c=[0xbd6344,0x2b6b63,0xe3b25d,0x38566c][(k+j)%4];
            box(c,.514*(k-1.5),.238+j*.431+h/2,.091,.492,h,.318);
          }
        }
      });
    });
  }
}
