// Fictional, open community-service workshop. All props are island geometry.
import {attendant} from './people.js';
import {floor,hangingLight} from './finishes.js';
import {dutyRoom,comms,locker,equipmentBench} from './civic-plan.js';

const navy=0x274866,ink=0x193544,teal=0x246761,white=0xf9f5e4,pine=0xc78852,edge=0x7d5139,
  safety=0xe8da42,orange=0xeb762b,metal=0x98aeac,night='#1e4053',half=Math.PI/2;

export function passages(s){
  const {box,sign,tube}=s;
  const {door:[l,r],exit:[n,f],north}=dutyRoom;
  const cx=(l+r)/2,cz=(n+f)/2;
  box(0xb5c9c8,cx,3.127,-2.73,r-l,.928,.24);
  box(navy,cx,2.612,-2.73,r-l,.118,.303);
  for(const x of [l,r])box(navy,x,1.36,-2.73,.048,2.622,.3);
  sign('社區服務室',cx,2.389,-2.645,1.067,.261,0,'#205c61');
  sign('回市民資訊廳',cx,2.387,-2.891,1.102,.237,Math.PI,'#245d57');
  box(navy,-3.079,3.058,cz,.24,.973,f-n);
  for(const z of [n,f])box(navy,-3.077,1.338,z,.269,2.526,.048);
  sign('服務車  →',-3.031,2.411,cz,1.257,.273,half,'#245d57');
  sign('社區服務室',-3.228,2.328,cz,1.312,.286,-half,'#245d57');
  box(0x819695,0,.04,(north-2.66)/2,6.401,.083,-2.66-north);
  floor(s,'community office',[-3.20,3.20,north,-2.72],.09,'#b7c8bd','#a8b7ac',
    [[locker[0],locker[1],1.527,.447],[comms[0],comms[1],1.644,.631],[-1.763,-3.223,1.577,.459]],.62);
  box(white,0,3.442,(north-2.643)/2,6.436,.174,-2.643-north);
  box(navy,0,3.589,(north-2.641)/2,6.625,.174,-2.429-north);
  for(let i=-4;i<=4;i++)box(pine,i*.702,3.328,-4.385,.081,.077,2.981);
  for(const x of [-1.62,1.45])hangingLight(s,x,3.369,-4.068,.257);
  // Continuous level footpath from the west door, along the car to the street.
  box(0xbab7a5,-4.807,.033,-4.405,3.513,.113,3.424);
  box(0xc2c2ad,-3.682,.036,-.683,.901,.102,6.52);
  for(let i=0;i<9;i++)box(0x97a7a1,-3.686,.092,-3.828+i*.75,.868,.007,.013);
  for(let j=0;j<2;j++){
    const x=-3.99-j*.178;
    tube(metal,[x,.091,-5.659],[x,.84,-5.659],.014);
  }
}

function dispatch(s){
  const {box,soft,group,sign,tube,art,part}=s;
  const [x,z,w,d]=comms;
  group(x,.094,z,0,()=>{
    box(navy,0,.426,-.065,w-.168,.814,d-.147);
    soft(pine,0,.903,0,w,.103,d,.035);
    for(let i=-8;i<=8;i++)box(edge,i*.127,.437,.191,.045,.751,.017);
    sign('社區派勤',0,.541,.205,1.272,.304,0,night);
    for(const a of [-1,1]){
      const x=a*.616;
      box(ink,x,.981,0,.326,.05,.202);
      tube(ink,[x,.975,-.076],[x,1.19,-.076],.022);
      soft(ink,x,1.292,-.081,.657,.412,.064,.03);
      for(let j=0;j<5;j++){
        const y=1.414-j*.064;
        box(j===1?0x83dbbd:0x5b8b99,x-.061+.028*j,y,-.043,.327+.097*(j%3),.02,.006);
      }
    }
    // Handset, keypad, tray and visit form.
    soft(navy,-.213,1.006,.129,.334,.095,.259,.033);
    for(let i=0;i<9;i++)box(white,-.194+(i%3)*.042,1.06,.087+Math.floor(i/3)*.039,.025,.008,.021);
    soft(ink,-.329,1.093,.135,.073,.059,.266,.025);
    for(const v of [.041,.229])tube(ink,[-.33,1.039,v],[-.33,1.128,v],.045);
    box(white,.573,.967,.149,.355,.016,.284);
    box(orange,.574,.981,.139,.204,.013,.016,0,.226);
    for(const active of [false,true])part({channel:'dispatch',active},()=>{
      sign(active?'預覽   服務車路線':'服務預約   市場',.093,1.221,.241,.81,.177,0,active?'#206551':night);
      tube(metal,[.09,.961,.219],[.09,1.208,.219],.016);
    });
  });
  attendant(s,x+.387,.093,z-.657,-.226,{coat:0x436d94,headset:true,hair:0x392b26,
    hands:[[-.162,1.487,.053],[.13,1.064,.435]]});
  const by=dutyRoom.north+.246;
  soft(navy,x,2.264,by,2.74,1.546,.111,.047);
  for(const active of [false,true])part({channel:'dispatch',active},()=>{
    art('community-map-'+active,x,2.264,by+.061,2.636,1.438,0,416,224,(c,w,h)=>{
      c.fillStyle='#163e50';c.fillRect(-3,-3,w+6,h+6);
      c.fillStyle='#faf4e1';c.font='bold 26px sans-serif';c.fillText('社區服務路線',20,34);
      c.strokeStyle='#4a6c7c';c.lineWidth=9;
      for(const u of [52,147,226,305,355]){
        c.beginPath();c.moveTo(u,64);c.lineTo(u,196);c.stroke();
      }
      for(const v of [80,128,173]){
        c.beginPath();c.moveTo(23,v);c.lineTo(390,v);c.stroke();
      }
      c.beginPath();c.moveTo(52,80);c.lineTo(52,128);c.lineTo(355,128);c.lineTo(355,80);
      c.strokeStyle=active?'#ffbb57':'#c0e4d3';c.lineWidth=7;c.setLineDash(active?[]:[11,10]);c.stroke();
      c.setLineDash([]);
      for(const [u,v,label] of [[52,80,'警察局'],[355,80,'市場']]){
        c.fillStyle='#ffcb75';c.beginPath();c.arc(u,v,10,0,7);c.fill();c.fillStyle='#fdf5e1';
        c.font='bold 22px sans-serif';c.fillText(label,u-24,v-13);
      }
      c.fillStyle='#194253';c.fillRect(96,152,220,59);
      c.fillStyle=active?'#ffcb75':'#d8eee1';c.font='bold 20px sans-serif';
      c.fillText(active?'預覽　服務車出發':'預覽　等待派勤',119,190);
    },navy);
    if(active)for(let i=0;i<4;i++){
      const x=-.365-i*.748;
      box(safety,x,.101,-4.215,.425,.009,.057);
      for(const a of [-1,1])box(safety,x-.251,.101,-4.216+a*.052,.136,.009,.046,0,a*.722);
    }
  });
}
function gear(s){
  const {box,soft,tube,group,sign,part}=s;
  group(locker[0],.098,locker[1],0,()=>{
    box(teal,0,1.186,-.145,2.082,2.372,.071);
    for(const a of [-1,0,1])box(pine,a*1.019,1.198,.031,.047,2.392,.412);
    for(const y of [.117,.545,2.344])box(edge,0,y,.05,2.089,.067,.421);
    sign('反光背心',0,2.146,.266,1.664,.312,0,'#285c60');
    for(const a of [-1,1]){
      const u=a*.52;
      tube(metal,[u-.25,1.708,.116],[u+.25,1.708,.116],.018);
      for(const b of [-1,1]){
        const v=u+b*.143;
        soft(safety,v,1.262,.141,.264,.768,.078,.031);
        box(white,v,1.333,.183,.063,.612,.015);
        for(const h of [1.023,1.153])box(white,v,h,.195,.268,.055,.019);
      }
      for(const y of [.218,.309,.399])soft(a>0?navy:orange,u,y,.086,.731,.089,.33,.041);
    }
  });
  group(equipmentBench[0],0,equipmentBench[1],Math.PI,()=>{
    box(teal,0,.522,0,2.049,.842,.443);
    box(pine,0,.962,0,2.133,.071,.551);
    for(const [i,n] of ['急救箱','手電筒','交通錐'].entries()){
      sign(n,(i-1)*.693,.72,.234,.596,.208,0,night);
    }
    for(const active of [false,true])part({channel:'kit',active},()=>{
      const h=active?1.339:1.298;
      soft(orange,-.71,1.162,.023,.478,.326,.232,.04);
      soft(0xb4452f,-.71,h,.023,.487,.095,.249,.032);
      box(white,-.71,1.183,.146,.165,.051,.01);
      box(white,-.71,1.183,.146,.05,.159,.01);
      for(const a of [-1,1]){
        tube(ink,[a*.092,1.0,.044],[a*.092,1.31,.044],.046);
        tube(metal,[a*.092,1.254,.044],[a*.092,1.333,.044],.064,.089);
        tube(active?0xffe499:white,[a*.092,1.334,.044],[a*.092,1.345,.044],.078);
      }
      sign(active?'物品齊全':'裝備確認',0,1.886,-.212,1.488,.327,0,active?'#25604f':night);
      for(let i=-1;i<=1;i++){
        tube(active?0x96ebc5:0xc7c7b9,[i*.684,.417,.214],[i*.684,.417,.251],.069);
      }
    });
    for(const v of [.553,.848]){
      box(ink,v,1.026,0,.272,.046,.272);
      tube(orange,[v,1.045,0],[v,1.424,0],.122,.028);
      tube(white,[v,1.201,0],[v,1.276,0],.087,.071);
    }
  });
}
export function serviceRoom(s){
  dispatch(s);gear(s);
}
