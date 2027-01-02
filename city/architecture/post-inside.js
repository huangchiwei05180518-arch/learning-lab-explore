// Lazy-loaded interior of 島嶼郵局 (Z01 Lot D).
// Loaded by blocks.js only when approaching or entering the south doorway,
// and disposed immediately upon exiting back onto the north walkway.
import {rise} from './z01-ground.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {facingControl} from './fixtures.js';
import {
  postOffice as site,postBench,postKiosk,postScaleCounter,
  postStampCounter,postSortWall,postBagCart
} from './post-office-plan.js';

const terrazzo=0xf1ead9,tileBand=0x1b6e52,brass=0xc99649,ink=0x1e353d,
  oak=0xb0784c,walnut=0x6f4b32,green=0x165a44,deepGreen=0x0f4031,
  cream=0xfff6e3,paper=0xf8f1e0,boxBrown=0xc9945d,tapeTan=0xe2b872,
  postRed=0xc43c2b,steel=0x8d9ea2,canvas=0xd8ccb2,olive=0x5e7054,
  cyan=0x7ad6cb,amber=0xf3b855;

const [cx,cz]=site.position;
const groundY=(lx,lz)=>rise(cx+lx,cz+lz);
const half=Math.PI/2;

function lobbyFloorAndLights(s){
  const {box,tube,lit,sign}=s;
  const base=groundY(0,0);
  // Sloped terrazzo floor matching the 1.9% grade so fixtures sit flush with walkingHeight.
  box(terrazzo,0,base+.03,0,4.78,.05,7.58,.019);
  // Central postal-green floor guide strip leading straight from south door to sorting area.
  box(tileBand,0,base+.060,.45,.36,.010,6.50,.019);
  for(const side of [-1,1])box(brass,side*.20,base+.061,.45,.032,.010,6.50,.019);
  // Overhead suspended linear lighting tracks under the clerestory skylight.
  for(const side of [-1,1]){
    const x=side*1.12;
    box(ink,x,base+3.18,-.15,.08,.09,6.20);
    for(const z of [-2.4,-.5,1.4,2.8]){
      tube(steel,[x,base+3.22,z],[x,base+3.60,z],.018,.018,6);
      lit(()=>box(0xfff1cc,x,base+3.12,z,.06,.02,1.15));
    }
  }
  // Low oak portal wings dividing customer lobby from back-of-house (2.30 m clear central gap).
  const py=groundY(0,-1.35);
  for(const side of [-1,1]){
    box(oak,side*1.78,py+.52,-1.35,1.24,1.04,.14);
    box(brass,side*1.78,py+1.06,-1.35,1.26,.04,.18);
    box(ink,side*1.16,py+1.38,-1.35,.07,2.76,.14);
  }
  // Overhead service portal beam with two separate single-sided signs (front & back, no mirroring).
  box(deepGreen,0,py+2.76,-1.35,2.42,.34,.14);
  box(brass,0,py+2.58,-1.35,2.46,.03,.16);
  sign('後場作業 · 分揀與郵袋',0,py+2.76,-1.27,2.16,.24,0,'#0f4031','#fff4d6');
  sign('回營業大廳 · 南門出口',0,py+2.76,-1.43,2.16,.24,Math.PI,'#0f4031','#fff4d6');
}

function station2TicketAndPacking(s){
  const {box,soft,tube,sign,part,group}=s;
  // West wall: oak waiting bench & wall-mounted queue board (facing East +X -> yaw=+half)
  const by=groundY(-2.10,2.30);
  group(-2.10,by,2.30,half,()=>{
    box(walnut,0,.44,0,1.42,.08,.48);
    for(const u of [-.56,.56])box(ink,u,.22,0,.09,.44,.42);
    box(oak,0,.78,-.20,1.42,.34,.06);
    // Wall-mounted Queue Display above bench
    box(ink,0,2.10,-.22,1.28,.46,.09);
    box(brass,0,1.86,-.20,1.32,.03,.10);
    for(const active of [false,true]){
      part({channel:'ticketPack',active},()=>{
        sign(active?'叫號 P07 → 1號窗':'目前叫號：P06',0,2.10,-.168,1.16,.34,0,
          active?'#134e3b':'#1d313d',active?'#a9ffd8':'#ffe5a3');
      });
    }
  });

  // East wall: Ticket Kiosk (south end) + Packing & Addressing Desk (north end), facing West (-X -> yaw=-half)
  const ky=groundY(1.99,2.15);
  group(1.99,ky,2.15,-half,()=>{
    // Ticket Kiosk at local x = -0.58 (south side of East unit)
    const tx=-.58;
    box(green,tx,.56,-.04,.46,1.12,.38);
    soft(cream,tx,1.30,-.04,.44,.42,.36,.04);
    box(ink,tx,1.34,.145,.34,.26,.02);
    box(brass,tx,1.06,.15,.22,.05,.03);
    sign('抽號機',tx,1.62,-.04,.44,.14,0,'#0f4031','#fff4d6');

    // Packing & Addressing Desk at local x = +0.26
    const dx=.26;
    box(walnut,dx,.44,-.04,1.12,.88,.58);
    box(oak,dx,.90,0,1.18,.06,.66);
    // Packing tape dispenser & pen cup
    box(postRed,dx-.36,.99,.14,.14,.12,.09);
    tube(ink,[dx+.42,.98,-.14],[dx+.42,1.10,-.14],.045,.045,8);
    sign('填單封箱檯',dx,.76,.26,.92,.18,0,'#5d3d28','#fff4d6');

    // Interactive state: ticket slip + flat cardboard vs taped parcel box with address label
    for(const active of [false,true]){
      part({channel:'ticketPack',active},()=>{
        sign(active?'已取號 P07':'按 E 抽號',tx,1.34,.162,.30,.18,0,
          active?'#135a3b':'#1a3744',active?'#b8ffda':'#ffe6a8');
        if(active){
          // Paper ticket emerging from slot
          box(cream,tx,1.02,.20,.10,.14,.01);
          // Assembled sealed parcel box with tan packing tape & white shipping label
          box(boxBrown,dx,.93+.15,.04,.38,.30,.30);
          box(tapeTan,dx,.93+.305,.04,.39,.015,.06);
          box(paper,dx+.05,.93+.31,.11,.16,.01,.10);
          sign('已封箱 · 往1號窗',dx,1.44,-.26,.96,.18,0,'#135a3b','#b8ffda');
        }else{
          // Flat unfolded cardboard sheet & blank slip
          box(boxBrown,dx,.945,.04,.46,.03,.34);
          box(paper,dx-.08,.965,.08,.18,.01,.12);
          sign('備有紙箱與託運單',dx,1.44,-.26,.96,.18,0,'#263b47','#fff4d6');
        }
      });
    }
  });
}

function station3ScaleCounter(s){
  const {box,pane,soft,sign,part,group}=s;
  const cy=groundY(-1.85,-.05);
  group(-1.85,cy,-.05,half,()=>{
    // Warm oak & steel service counter (facing East +X)
    box(walnut,0,.46,.08,1.92,.92,.72);
    box(oak,0,.95,.12,1.98,.07,.82);
    box(green,0,.12,.45,1.92,.24,.04);
    // Half-height glass divider with central service pass-through gap
    for(const u of [-.68,.68]){
      box(ink,u,1.42,.38,.05,.92,.05);
      pane(u,1.42,.38,.52,.84,0,0x99ced2);
    }
    box(ink,0,1.88,.38,1.94,.06,.06);
    sign('1 號窗 · 包裹秤重',0,2.08,.38,1.48,.24,0,'#14523e','#fff4d6');

    // Clerk behind counter
    attendant(s,-.12,0,-.46,0,{coat:green,pants:ink,trim:brass,
      hands:[[-.24,1.06,.30],[.18,1.05,.32]]});

    // Digital parcel scale (left) & thermal barcode printer (right)
    const sx=-.26,px=.46;
    box(steel,sx,1.02,.20,.44,.08,.38);
    box(ink,sx,1.22,-.02,.05,.38,.05);
    soft(ink,sx,1.42,.01,.46,.22,.10,.03);
    box(cream,px,1.08,.22,.32,.20,.26);
    box(ink,px,1.14,.355,.22,.06,.02);

    for(const active of [false,true]){
      part({channel:'weighParcel',active},()=>{
        sign(active?'850 g · 80元':'0 g · 待秤重',sx,1.42,.068,.40,.16,0,
          '#112c33',active?'#9effcb':'#ffe39c');
        if(active){
          // Sealed parcel resting on scale pan + printed barcode sticker emerging from printer
          box(boxBrown,sx,1.21,.20,.34,.28,.28);
          box(tapeTan,sx,1.355,.20,.35,.015,.06);
          box(paper,px,1.12,.41,.16,.012,.14,.25);
          box(ink,px,1.125,.42,.12,.01,.04,.25);
          sign('已印條碼 TW-07',.36,1.36,.24,.56,.15,0,'#135a3b','#b8ffda');
        }else{
          sign('條碼列印機',.36,1.36,.24,.56,.15,0,'#223c48','#fff4d6');
        }
      });
    }
  });
}

function station4StampCounter(s){
  const {box,pane,tube,sign,part,group}=s;
  const cy=groundY(1.85,-.05);
  group(1.85,cy,-.05,-half,()=>{
    // Matching oak & steel service counter (facing West -X)
    box(walnut,0,.46,.08,1.92,.92,.72);
    box(oak,0,.95,.12,1.98,.07,.82);
    box(green,0,.12,.45,1.92,.24,.04);
    for(const u of [-.68,.68]){
      box(ink,u,1.42,.38,.05,.92,.05);
      pane(u,1.42,.38,.52,.84,0,0x99ced2);
    }
    box(ink,0,1.88,.38,1.94,.06,.06);
    sign('2 號窗 · 郵票與郵戳',0,2.08,.38,1.48,.24,0,'#14523e','#fff4d6');

    // Second clerk behind counter
    attendant(s,.10,0,-.46,0,{coat:green,pants:ink,trim:amber,bun:true,skin:0xd9996d,
      hands:[[-.20,1.06,.30],[.22,1.06,.30]]});

    // Commemorative stamp display case (left) + red ink pad & postcard tray (right)
    const cx0=-.40,sx=.32;
    box(walnut,cx0,1.06,.18,.56,.14,.36,.24);
    // Colorful miniature stamp sheet blocks
    for(let i=0;i<3;i++)box([postRed,0x2c789c,0x3c8a57][i],cx0-.16+i*.16,1.14,.18,.12,.02,.18,.24);
    box(postRed,sx+.26,1.00,.14,.16,.05,.12);
    box(cream,sx-.04,1.00,.24,.28,.02,.20);

    for(const active of [false,true]){
      part({channel:'buyStamp',active},()=>{
        if(active){
          // Stamp adhered + crisp red circular postmark stamped + stamper resting beside
          box(0x2c789c,sx+.04,1.015,.20,.07,.008,.08);
          tube(postRed,[sx-.04,1.012,.25],[sx-.04,1.018,.25],.045,.045,12);
          tube(brass,[sx+.24,1.04,.24],[sx+.24,1.16,.24],.03,.022,10);
          sign('已貼票蓋戳 · 28元',0,1.44,.22,1.06,.18,0,'#135a3b','#b8ffda');
        }else{
          // Brass postmark stamper parked on red ink pad
          tube(brass,[sx+.26,1.04,.14],[sx+.26,1.16,.14],.03,.022,10);
          sign('島嶼郵票 · 待蓋戳',0,1.44,.22,1.06,.18,0,'#223c48','#fff4d6');
        }
      });
    }
  });
}

function station5SortingWall(s){
  const {box,sign,part,group}=s;
  const sy=groundY(-1.98,-2.65);
  group(-1.98,sy,-2.65,half,()=>{
    // 3x3 oak sorting pigeonhole cabinet along north-west wall (facing East +X)
    box(walnut,0,.44,-.04,1.72,.88,.62);
    box(oak,0,.90,.02,1.78,.06,.72);
    // Upper shelving frame (y=0.93..2.08)
    box(walnut,0,1.50,-.32,1.74,1.18,.08);
    for(let i=0;i<=3;i++)box(oak,-.84+i*.56,1.50,-.08,.05,1.18,.48);
    for(let j=0;j<=2;j++)box(oak,0,.94+j*.56,-.08,1.74,.05,.48);
    // Zone headers A / B / C (compact span above top shelf y=2.085 so 390px & 320px stay unclipped)
    const zones=[[-.46,'A 廣場','#1d6572'],[0,'B 商業','#8d4d2a'],[.46,'C 港埠','#1c684b']];
    for(const [u,label,bg] of zones)sign(label,u,2.18,.14,.42,.15,0,bg,'#fff4d6');

    for(const active of [false,true]){
      part({channel:'sortMail',active},()=>{
        if(active){
          // Sorted letter bundles placed neatly in A, B, C pigeonholes
          for(const [u,col] of [[-.56,cyan],[0,amber],[.56,0x7cd6a0]]){
            box(paper,u,1.08,-.04,.32,.20,.26);
            box(col,u,1.19,-.04,.33,.03,.08);
            box(paper,u,1.64,-.04,.28,.16,.24);
          }
          sign('分揀完成 · A/B/C 就緒',-.08,2.36,.14,1.04,.15,0,'#135a3b','#b8ffda');
        }else{
          // Unsorted mail stack waiting in tray on the sorting counter
          for(let k=0;k<3;k++)box(k%2?cream:paper,-.18+k*.20,.99+k*.04,.16,.22,.07,.16,0,k*.12);
          sign('待分揀信件 3 疊',-.08,2.36,.14,1.04,.15,0,'#263b47','#fff4d6');
        }
      });
    }
  });
}

function station6MailbagCart(s){
  const {box,tube,soft,sign,part,group}=s;
  const my=groundY(1.90,-2.70);
  group(1.90,my,-2.70,-half,()=>{
    // Tubular steel mailbag stand (left) + rolling dispatch cart (right), facing West (-X)
    const rx=-.44,cx0=.32;
    for(const u of [-.26,.26]){
      tube(ink,[rx+u,.05,-.12],[rx+u,1.15,-.12],.024,.024,6);
      tube(ink,[rx+u,.05,.22],[rx+u,1.15,.22],.024,.024,6);
    }
    box(ink,rx,1.15,.05,.56,.04,.38);
    // Rolling dispatch cart base + 4 casters + push handle
    box(steel,cx0,.22,.05,.74,.08,.56);
    for(const u of [-.30,.30])for(const v of [-.20,.20])tube(ink,[cx0+u,.06,v+.05],[cx0+u,.18,v+.05],.05,.05,8);
    for(const v of [-.20,.20])tube(ink,[cx0+.34,.24,v+.05],[cx0+.34,1.06,v+.05],.022,.022,6);
    tube(brass,[cx0+.34,1.06,-.16],[cx0+.34,1.06,.26],.025,.025,8);
    // Wall handover status plaque
    sign('郵袋封口與交接推車',0,1.94,-.34,1.48,.22,0,'#14523e','#fff4d6');

    for(const active of [false,true]){
      part({channel:'handoverBag',active},()=>{
        if(active){
          // Sealed canvas mailbag loaded onto dispatch cart with red security tag
          soft(canvas,cx0,.62,.05,.50,.68,.42,.08);
          box(olive,cx0,.62,.05,.52,.10,.44);
          box(postRed,cx0,.96,.05,.18,.08,.12);
          sign('已封袋交班 · 準時出班',0,1.62,-.34,1.44,.20,0,'#135a3b','#b8ffda');
        }else{
          // Open canvas mailbag hanging on rack waiting to be sealed & loaded
          soft(canvas,rx,.62,.05,.44,.86,.32,.07);
          box(olive,rx,.64,.05,.46,.10,.34);
          box(paper,rx,1.02,.05,.24,.10,.18);
          sign('待封袋並移至出班推車',0,1.62,-.34,1.44,.20,0,'#263b47','#fff4d6');
        }
      });
    }
  });
}

export function* build(list){
  const sections=[
    lobbyFloorAndLights,
    station2TicketAndPacking,
    station3ScaleCounter,
    station4StampCounter,
    station5SortingWall,
    station6MailbagCart
  ];
  for(const draw of sections){
    const s=studio(list,0,0,0,44);
    draw(s);
    s.finish();
    yield;
  }
}

const indoorControls=[
  [postKiosk,'ticketPack','抽 P07 並封箱填單','重設號碼與紙箱'],
  [postScaleCounter,'weighParcel','包裹秤重印條碼','取下已貼單包裹'],
  [postStampCounter,'buyStamp','買郵票並蓋紀念戳','換一張新明信片'],
  [postSortWall,'sortMail','將信件投入分揀格','清空分揀格重排'],
  [postBagCart,'handoverBag','封袋並簽核交接單','解開郵袋重新點收']
];

export function fixtureAt(place){
  if(place.elevation||place.flying||place.room)return null;
  const local=site.locate(place);
  return facingControl(indoorControls,local);
}
