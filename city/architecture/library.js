import {overviewOf} from './building-view.js';
import {library as site} from './sites.js';
import {readingNook} from '../campus-reading.js?v=city-campus-reading-1-sign-1';
import {readingList,reception,terminal,selfLoan,sunDesk,shelves,libraryEquipment} from './learning-plan.js';
import {attendant} from './people.js';
import {workshop,interact,deck,lights,chair,table,book,pot,spots,tile,paintText,pi,ink,paper,wood,oak} from './campus-fit.js';

const teal=0x1d615c,leaf=0x678d56,cedar=0x935239,gold=0xe39536;
const dark='#133f44',warm='#ffdfaa';
const codes=['#205e71','#42653d','#964531'];
const palette=[0xbd6344,0x2b6b63,0xe3b25d,0xb1be96,0x8a553e,0xf6d49b,0x38566c];

export const inspect=overviewOf(site,{
  focus:[0,1.774,2.382],range:16.7,span:9.43,azimuth:-.473,tilt:.322,
  whole:'木平台是戶外閱覽角，隔著步道才是圖書館的格柵和屋簷。',
  cut:'館內閱覽席在格柵窗旁，書架靠後牆。戶外兩排書架在木平台上。'
});
export const duty=[...libraryEquipment.flatMap(d=>d.ports),
  ['sort-cart',-4.93,1.01,5.251],['desk-bell',-4.862,1.164,3.02]];
export function* build(list){
  yield* workshop(list,site,duty,envelope,catalogue,collection,loans);
}
export function fixtureAt(p,values){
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
  via:[[-3.68,-.726],[-3.68,.616],[-3.67,1.518],[-3.64,3.568],[-3.151,4.676],
    [-2.21,1.614],[-1.881,4.033],[-.664,2.169],[-.06,3.426],[1.025,2.464],
    [2.212,3.646],[4.12,3.39],[4.08,2.535]],
  stops:[
    ['進館查架號',...terminal.views[0]],
    ['找到 C03',...shelves[2].views[0]],
    ['試自助借書',...selfLoan.views[0]],
    ['到窗邊看格柵',...sunDesk.views[0]],
    ['到櫃台還書',...reception.views[0]],
    ['從書架走回門外',...site.entrances.library]
  ]
})];

function envelope(s){
  const {box,group,pane,tube,sign,part}=s;
  deck(s,site,0xe4c692);
  // The nearby public shelves have their own floor, sign and shade. Attach
  // posts to the bookcases, outside the clear aisle and library itinerary.
  const [x,z]=site.local((readingNook.A[0]+readingNook.B[1])/2,readingNook.A[2]);
  if(site.distance({x:readingNook.A[0],z:readingNook.A[3]})<4){
    group(x,0,z,-site.heading,()=>{
      for(const u of [-1.371,1.371]){
        for(const v of [.034,1.705])box(teal,u,1.229,v,.07,2.438,.07);
        box(oak,u*.829,2.377,.864,.925,.074,2.089);
        box(teal,u*.829,2.433,.864,.978,.06,2.143);
        box(wood,u*.829,2.398,1.888,.92,.106,.08);
      }
      box(teal,0,2.275,.031,2.809,.44,.108);
      sign('戶外閱覽角',0,2.272,-.027,2.637,.419,pi,'#14544e',warm);
      sign('戶外閱覽角',0,2.272,.092,2.637,.419,0,'#14544e',warm);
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
  s.part({roofPanel:true},()=>{
    box(ink,0,3.503,2.363,13.103,.274,7.719,-.062);
    box(wood,0,3.367,2.37,13.138,.14,7.789,-.062);
    box(leaf,0,3.681,2.374,12.938,.169,7.555,-.062);
    for(let i=0;i<22;i++){
      const x=-6.185+i*.589;
      box(i%3?0x618047:0x7b9e60,x,3.77,2.372,.53,.06,7.263,-.062);
      box(oak,x,3.279,2.389,.093,.138,7.613,-.062);
    }
    for(const z of [-1.489,6.231])box(teal,0,3.495+(z-2.37)*.062,z,13.204,.496,.124);
    for(const side of [-1,1])box(teal,side*6.553,3.504,2.366,.169,.475,7.771,-.062);
    for(let i=0;i<5;i++)box(oak,0,3.164+i*.062,-1.56,13.208,.027,.049);
  });
  for(const x of [-4.86,-2.498,1.654,6.017])box(cedar,x,1.69,-.16,.094,3.391,.191);
  box(ink,-3.68,2.705,-.879,3.082,.696,.136);
  sign('圖書館',-3.68,2.706,-.956,3.066,.682,pi,dark,warm);
  for(const x of [-4.814,-2.55])box(ink,x,3.029,-.878,.062,.413,.072);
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
  for(const x of [-4.038,-.884,2.79,5.161]){
    for(const z of [1.263,4.057])spots(s,x,z,2.692,3.392);
  }
}
function queryScreen(s,on){
  s.art('catalogue'+on,0,1.255,.023,1.016,.624,0,302,187,(c,w,h)=>{
    tile(c,w,h,on?'#f8f0d9':'#1c4f51');
    const fg=on?dark:'#fff2d2';
    paintText(c,'館藏查詢',25,27,18,fg,126,'left');
    for(let i=0;i<3;i++){
      c.fillStyle=['#85b1b9','#bed592','#e88c4e'][i];c.fillRect(w-59+i*11,19-i*3,7,15+i*3);
    }
    c.fillStyle=on?'#e3d8b9':'#edf4e4';c.fillRect(22,49,w-44,48);
    paintText(c,'身體組成',42,73,24,dark,w-105,'left');
    c.strokeStyle=dark;c.lineWidth=3;c.beginPath();c.arc(w-52,70,11,0,pi*2);c.moveTo(w-44,78);c.lineTo(w-34,88);c.stroke();
    paintText(c,on?'C03   人體架':'按互動查架號',w/2,137,on?31:23,on?codes[2]:warm,w-38);
  });
}
function catalogue(s){
  const {box,part,group,sign,tube}=s;
  group(...terminal.mount(),()=>{
    box(teal,0,.396,0,1.084,.792,.676);
    for(let i=-3;i<=3;i++)box(wood,.13*i,.42,.355,.073,.794,.043);
    box(oak,0,.812,0,1.253,.056,.883);
    box(ink,0,.977,-.132,.135,.286,.11);
    box(ink,0,1.254,-.069,1.084,.691,.164);
    for(const active of [false,true])part({channel:'bookQuery',active},()=>queryScreen(s,active));
    box(ink,0,.865,.276,.626,.024,.213);
    for(let i=-4;i<=4;i++)for(let j=0;j<3;j++)box(0x95bdb9,i*.06,.879,.217+.06*j,.052,.008,.052);
    sign('查詢',0,.543,.394,.665,.204,0,dark);
  });
  table(s,sunDesk.position[0],sunDesk.position[1],2.989,.842,.895);
  for(const x of [3.317,5.15])s.group(x,0,1.645,pi,()=>chair(s,0,0));
  book(s,4.593,.955,.813,0xa94133);
  tube(ink,[3.645,.948,.645],[3.645,1.229,.645],.022);
  tube(ink,[3.645,1.229,.645],[3.934,1.407,.688],.024);
  tube(teal,[3.939,1.311,.711],[3.939,1.426,.711],.126,.056);
  box(ink,4.235,1.155,.403,.727,.225,.039);
  for(const x of [4.025,4.445])box(ink,x,.997,.401,.032,.13,.032);
  sign('閱覽席',4.235,1.159,.431,.697,.198,0,dark,warm);
  box(0x87604c,1.797,.345,.868,1.067,.526,.899);
  box(teal,1.797,.607,.868,1.122,.217,.934);
  box(teal,1.797,.725,.483,1.122,.768,.173,-.146);
  pot(s,5.747,.079,3.779,1.48);
}

function collection(s){
  const {box,group,part,art,sign}=s;
  for(const [i,d] of shelves.entries()){
    const [code,name]=readingList[i],color=codes[i];
    group(...d.mount(),()=>{
      box(cedar,0,1.167,-.223,2.294,2.299,.128);
      for(const a of [-1,1])box(wood,a*1.096,1.199,.042,.086,2.395,.541);
      for(let j=0;j<=5;j++)box(oak,0,.211+.431*j,.081,2.286,.048,.537);
      sign(code[0]+'   '+['溪流','森林','人體'][i]+'架',0,2.562,.226,2.211,.386,0,color);
      for(let j=0;j<5;j++){
        for(let k=-6;k<=6;k++){
          if((j===2||j===3)&&Math.abs(k)<=3)continue;
          const y=.238+j*.431,seed=(k+6)+j*47+23*i,x=k*.157;
          const h=.246+.013*((seed*13)%11);
          box(palette[(seed*5+j)%7],x,y+h/2,.091,.143,h,.318);
          box(paper,x,y+.071,.255,.127,.041,.017);
          if(seed%3)box(ink,x,y+h-.07,.255,.081,.014,.017);
        }
      }
      const cover=()=>{
        box(ink,0,1.441,.35,.835,.733,.079);
        art('book'+code,0,1.442,.398,.797,.708,0,169,149,(c,w,h)=>{
          tile(c,w,h,color);
          c.fillStyle='#f5d097';c.fillRect(8,8,5,h-16);
          paintText(c,code,w*.52,51,43,'#ffe6ac',w-36);
          paintText(c,name,w*.52,111,25,'#ffffff',w-36);
        });
      };
      if(i===2){
        part({channel:'scanLoan',active:false},cover);
        part({channel:'scanLoan',active:true},()=>{
          sign('C03 借出中',0,1.441,.387,.994,.255,0,dark);
        });
        part({channel:'bookQuery',active:true},()=>{
          for(const side of [-1,1]){
            box(0xffde62,side*.531,1.436,.414,.044,.864,.044);
            box(0xffde62,0,1.436+side*.415,.414,1.11,.044,.044);
          }
        });
      }else cover();
    });
  }
}

function loans(s){
  const {box,group,part,tube,sign}=s;
  group(...selfLoan.mount(),()=>{
    box(teal,0,.448,0,1.37,.864,.749);
    box(oak,0,.903,0,1.523,.075,.816);
    box(ink,-.317,.951,.109,.696,.026,.556);
    box(ink,.53,1.091,-.251,.074,.302,.111);
    box(ink,.316,1.384,-.142,.855,.557,.148);
    sign('自助借書',0,.596,.389,1.188,.278,0,dark,warm);
    for(const active of [false,true])part({channel:'scanLoan',active},()=>{
      sign(active?'已借出':'待感應',.317,1.487,-.059,.784,.221,0,active?'#177857':dark);
      sign('C03',.317,1.258,-.059,.784,.212,0,active?'#177857':dark,warm);
      if(active){
        book(s,-.317,1.021,.119,redBook,.366,.081,.411);
        s.art('loan-cover',-.317,1.065,.127,.276,.123,0,100,45,(c,w,h)=>{
          tile(c,w,h,codes[2]);paintText(c,'C03',w/2,h/2,32,warm,w-12);
        },redBook,-pi/2);
        box(0xffcb51,-.317,1.01,.317,.391,.028,.025);
      }else{
        book(s,-.513,1.184,-.245,redBook,.323,.43,.074);
        sign('C03',-.51,1.204,-.201,.31,.142,0,codes[2]);
      }
    });
  });
  group(...reception.mount(),()=>{
    box(wood,0,.505,0,2.021,1,.767);
    box(oak,0,1.004,0,2.071,.071,.92);
    box(ink,0,.711,.396,1.28,.221,.054);
    box(0x102632,0,.706,.434,1.167,.115,.017);
    box(teal,0,.61,.477,1.243,.043,.246);
    sign('還書口',0,.399,.397,1.074,.266,0,dark,warm);
    for(let i=0;i<4;i++)book(s,-.711,1.069+.062*i,.113,palette[i],.286,.058,.358);
    tube(gold,[.666,1.039,.267],[.666,1.164,.267],.11,.066);
    box(ink,.666,1.176,.267,.052,.029,.047);
    part({channel:'bookReturn',active:true},()=>{
      sign('C03 已歸還',0,1.168,.281,1.116,.254,0,dark);
    });
    attendant(s,-.284,0,-.688,.127,{coat:0x6f4c50,hands:[[-.152,1.201,.402],[.193,1.114,.422]]});
  });
  for(const x of [-5.592,-4.37]){
    tube(ink,[x,.096,5.315],[x,1.237,5.315],.037);
    tube(ink,[x,.156,5.193],[x,.156,5.404],.106);
  }
  for(const y of [.302,.775])box(teal,-4.981,y,5.301,1.364,.094,.56);
  for(const active of [false,true])part({channel:'sortBooks',active},()=>{
    for(let i=0;i<10;i++){
      box(palette[active?Math.floor(i/3):i*5%7],-5.51+i*.114,.993,5.276,.103,.356,.334);
    }
  });
  sign('分類上架',-4.979,1.398,5.248,1.435,.305,pi,dark);
}
const redBook=0xa64833;
