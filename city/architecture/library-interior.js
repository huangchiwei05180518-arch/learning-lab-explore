import {readingList,reception,terminal,selfLoan,shelves} from './learning-plan.js';
import {book,pot,tile,paintText,pi,ink,paper,wood,oak} from './campus-fit.js';

const teal=0x1d615c,gold=0xe39536;
const dark='#133f44',warm='#ffdfaa';
const codes=['#205e71','#42653d','#964531'];
const palette=[0xbd6344,0x2b6b63,0xe3b25d,0xb1be96,0x8a553e,0xf6d49b,0x38566c];

export const rooms=[catalogue,collection,loans];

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
      // A shelf-edge holder immediately above the highlighted volume.
      box(ink,0,2.018,.357,1.593,.28,.079);
      sign(code[0]+'   '+['溪流','森林','人體'][i]+'架',0,2.018,.403,1.51,.235,0,color);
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

function loans(s,{attendant}){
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
    // The return tray projects in front of the counter. Letter its
    // visitor-facing edge so the lip cannot obscure the instruction.
    box(teal,0,.488,.569,1.243,.227,.061);
    sign('還書口',0,.49,.606,1.139,.215,0,dark,warm);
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
