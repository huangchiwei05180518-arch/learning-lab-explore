import {desks,board,balance,airModel} from './learning-plan.js';
import {biaScenarios} from '../body-composition-data.mjs';
import {chair,book,pot,tile,paintText,pi,ink,paper,wood,oak} from './campus-fit.js';

const stone=0xead7b5,slate=0x28565e,red=0x994333;
const navy='#173e49',cream='#ffebbd';
export const rooms=[classroom,science];

function classroom(s,{attendant}){
  const {box,art,sign,group,part}=s;
  for(const [i,[x,z]] of desks.entries()){
    chair(s,x,z-.494,i%2?0x306466:0x88513d);
    book(s,x-.286,.881,z,i%2?0x2b7179:0xc65d32);
    box(paper,x+.229,.836,z,.382,.016,.296);
    for(let row=0;row<5;row++)box(0x9eb6b2,x+.239,.845,z+.08-.036*row,.285,.005,.007);
    box(ink,x+.468,.853,z,.023,.028,.216,0,-.231);
  }
  group(...board.mount(),()=>{
    box(paper,.52,.659,.156,.172,.043,.042);
    box(wood,-.944,.666,.165,.261,.083,.134);
    const text=['今天的提問','喝水後，體重增加','脂肪也會變多嗎？'];
    for(const active of [false,true])part({channel:'question',active},()=>{
      art('question-'+active,0,1.572,.092,4.038,1.761,0,460,206,(c,w,h)=>{
        tile(c,w,h,'#204e49');
        const lines=active?['下一步　量測桌','秤能量到重量的變化','體脂怎麼算？找 C03']:text;
        for(let i=0;i<3;i++)paintText(c,lines[i],w/2,38+62*i,i?32:25,i?'#fff9eb':'#ffd179',w-26);
        c.fillStyle='#f6db9c';c.fillRect(96,65,w-192,2);
      });
    });
  });
  book(s,-4.935,.928,5.61,0x336266);
  attendant(s,-5.398,.079,6.15,pi-.358,{coat:slate,trim:oak,bun:true,hands:[[-.211,1.302,.242],[.204,.951,.357]]});
  box(0x936342,-.892,.667,6.332,1.436,1.189,.542);
  for(let i=0;i<3;i++){
    box(oak,-.891,.331+i*.381,6.045,1.314,.327,.044);
    box(ink,-.891,.388+i*.381,6.015,.218,.031,.049);
  }
  pot(s,-.713,1.265,6.22,.82);
  sign('量測桌   ←',-.81,1.986,6.58,1.427,.384,pi,navy);
}

function science(s){
  const {box,group,tube,part,sign,art}=s;
  const kg=(biaScenarios[1].weight-biaScenarios[0].weight).toFixed(1);
  group(...balance.mount(),()=>{
    box(ink,0,.874,.042,1.139,.122,.671);
    box(paper,0,.942,.009,1.091,.084,.571);
    tube(0xbdccca,[0,.968,-.022],[0,1.014,-.022],.27,.27,16);
    box(ink,0,.893,.397,.654,.18,.126);
    for(const y of [1.04,1.487])tube(0x54838c,[0,y,-.024],[0,y+.016,-.024],.178,.18,20);
    for(const x of [-.161,.161])box(0x9dd3d6,x,1.277,.022,.019,.437,.021);
    for(let i=0;i<5;i++)box(ink,.12,1.091+i*.081,.101,.053,.009,.012);
    for(const active of [false,true])part({channel:'classWeigh',active},()=>{
      if(active)tube(0x329fbf,[0,1.051,-.02],[0,1.42,-.02],.147,.147,20);
      sign((active?kg:'0.0')+' kg',0,.898,.467,.561,.154,0,'#143333','#adfff0');
      sign(active?'加入水後':'容器歸零',-.834,1.021,.041,.579,.168,0,navy);
    });
    tube(0x327e8a,[.82,.814,-.091],[.82,1.243,-.091],.121);
    tube(oak,[.82,1.242,-.091],[.82,1.292,-.091],.109,.107,14);
    tube(paper,[.82,.922,-.091],[.82,1.097,-.091],.126,.126,14);
  });
  box(wood,3.41,.59,6.338,4.638,1.026,.551);
  box(stone,3.41,1.111,6.338,4.692,.072,.643);
  for(let i=0;i<6;i++){
    const x=1.489+i*.757;
    box(0xf0d2a1,x,.619,6.043,.698,.86,.035);
    box(ink,x,.958,6.018,.203,.026,.042);
    if(i<3)tube(i%2?slate:wood,[x,1.15,6.336],[x,1.502,6.336],.132,.075,12);
  }
  box(ink,4.82,1.151,6.334,.994,.017,.431);
  box(0x7a9da3,4.82,1.165,6.334,.871,.013,.316);
  tube(ink,[5.18,1.15,6.541],[5.18,1.52,6.541],.027);
  tube(ink,[5.18,1.52,6.541],[5.03,1.52,6.311],.027);
  sign('量測桌',3.284,2.253,6.584,2.056,.47,pi,navy,cream);
  group(...airModel.mount(),()=>{
    box(ink,0,1.258,-.04,1.766,1.767,.202);
    art('air',0,1.304,.076,1.708,1.536,0,235,212,(c,w,h)=>{
      tile(c,w,h,'#ffefd1');
      paintText(c,'屋頂剖面',w/2,25,22,navy,w-20);
      c.fillStyle='#b15b3a';
      for(const x of [28,w-46]){c.fillRect(x,92,18,22);c.fillRect(x,155,18,25);}
      c.fillRect(27,178,w-54,8);
      for(let i=0;i<6;i++)c.fillRect(25+32*i,94,23,9);
      c.strokeStyle=navy;c.lineWidth=8;c.beginPath();c.moveTo(12,75);c.lineTo(117,52);c.lineTo(w-12,75);c.stroke();
    });
    part({channel:'airFlow',active:true},()=>{
      for(const a of [-1,1]){
        const x=a*.62;
        box(0x0b7dca,x,1.104,.098,.392,.028,.012);
        for(const b of [-1,1])box(0x0b7dca,a*.46,1.104+b*.044,.098,.121,.025,.013,0,0,b*a*.73);
        tube(red,[a*.119,1.079,.102],[a*.119,1.535,.102],.018);
        tube(red,[a*.119,1.529,.102],[a*.119,1.651,.102],.058,.001);
      }
    });
  });
}
