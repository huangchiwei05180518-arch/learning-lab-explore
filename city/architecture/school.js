import {overviewOf} from './building-view.js';
import {school as site} from './sites.js';
import {desks,benches,board,balance,airModel,schoolEquipment} from './learning-plan.js';
import {biaScenarios} from '../body-composition-data.mjs';
import {attendant} from './people.js';
import {workshop,interact,deck,lights,chair,table,book,pot,spots,tile,paintText,pi,ink,paper,wood,oak} from './campus-fit.js';

const brick=0xbe6546,stone=0xead7b5,slate=0x28565e,red=0x994333;
const navy='#173e49',cream='#ffebbd';
export const inspect=overviewOf(site,{
  focus:[0,2.031,3.11],range:16.9,span:9.6,azimuth:.34,tilt:.302,
  whole:'拖曳轉動視角，找出紅磚雙塔和斜屋頂之間的空隙。',
  cut:'金屬外層下方是開縫的天花，量測桌上方留有通風口。'
});
export const duty=[...schoolEquipment.flatMap(d=>d.ports),
  ['school-bell',0,3.54,-.325],['class-register',-4.792,.928,5.475]];
export function* build(list){
  yield* workshop(list,site,duty,building,classroom,science);
}
export function fixtureAt(p){
  if(p.pitch>.69)return null;
  return interact(site,[[board,'question','翻開黑板','蓋上提示'],[balance,'classWeigh','加入示範水量','倒出水'],
    [airModel,'airFlow','顯示氣流','收起氣流']],p);
}

export const walks=[site.route({
  id:'school',clearance:.046,
  near:({x,z})=>x>=-6&&x<=6&&z>=-5.32&&z<=6.84,
  via:[[0,-.572],[0,.751],[0,1.426],[-.744,1.582],[-1.449,1.743],[-1.534,3.816],
    [-2.875,3.71],[0,3.42],[0,5.09],[1.451,1.736],[1.447,3.044],[1.45,5.285],
    [3.392,1.652],[3.341,2.662],[4.935,2.822],[4.98,5.582]],
  stops:[
    ['進校舍看立面圖',0,.979,pi,-.077],
    ['到教室看提問',...board.views[0]],
    ['用秤比較水量',...balance.views[0]],
    ['看屋頂通風模型',...airModel.views[0]],
    ['抬頭找雙層屋頂',2.186,2.039,pi+.358,.759],
    ['走回校舍前庭',...site.entrances.school]
  ]
})];

function building(s){
  const {box,sign,tube,face,group,pane}=s;
  deck(s,site,0xdab281);
  // A clerestory above the blackboard and measurement bench matches the
  // south face of the truss. Recess each vent between brick piers.
  box(brick,0,1.315,6.718,12,2.63,.214);
  box(stone,0,2.591,6.815,12.042,.098,.178);
  box(red,0,.173,6.816,12.018,.22,.126);
  for(let j=-3;j<=3;j++)box(red,j*1.957,1.567,6.803,.191,3.132,.164);
  for(let j=-3;j<3;j++){
    const x=(j+.5)*1.957;
    pane(x,2.853,6.716,1.788,.457,0,0x9cced2);
    for(const y of [2.702,2.859,3.016])box(oak,x,y,6.821,1.784,.037,.157,-.233);
  }
  for(const side of [-1,1]){
    lights(s,2.74*side,.115,3.245,3.102,.797,2.657,4,brick);
    group(5.877*side,0,3.432,side*pi/2,()=>{
      lights(s,0,0,4.26,3.106,.972,2.726,5,brick);
      for(const a of [-1,1])box(brick,a*2.756,1.545,0,1.301,3.095,.244);
    });
    // Twin brick bookends preserve the old front-elevation exercise.
    box(brick,5.158*side,1.73,.25,1.674,3.464,1.271);
    box(ink,5.158*side,2.12,-.393,1.038,1.634,.06);
    for(let j=-2;j<=2;j++)box(0xb98055,5.158*side+j*.183,2.104,-.446,.078,1.652,.118,0,-.35);
    for(let j=0;j<19;j++){
      const y=.155+j*.174;
      box(j%2?0x9f543e:0xcc7955,5.158*side,y,-.392,1.673,.012,.011);
      box(0x9f543e,5.158*side+.44*(j%3-1),y+.077,-.391,.013,.149,.01);
    }
    for(const y of [.25,1.261,3.016,3.492])box(stone,5.158*side,y,-.422,1.803,.105,.193);
    box(red,5.158*side,3.528,.245,1.826,.162,1.405);
    box(brick,1.136*side,1.627,-.107,.231,3.225,.523);
    for(let i=0;i<3;i++)box(oak,2.722*side,2.564+i*.138,-.207,3.034,.054,.379,.22);
    // Real bracing under a raised metal canopy. No ceiling over the air slots.
    const slope=-side*.137;
    s.part({roofPanel:true},()=>{
      box(slate,3.242*side,3.925,3.112,6.636,.164,8.323,0,0,slope);
      box(0xf3cd89,3.242*side,3.929,-1.079,6.632,.115,.071,0,0,slope);
      for(let j=0;j<=12;j++)box(0x417782,3.24*side,4.017,-.944+.677*j,6.546,.068,.044,0,0,slope);
    });
    for(const z of [.171,3.34,6.61]){
      box(ink,3.038*side,3.785,z,6.18,.116,.105,0,0,slope);
      for(let i=0;i<6;i++){
        const a=i*side,b=a+side;
        tube(ink,[a,3.142,z],[b,4.165-.138*(i+1),z],.033,.033,6);
        tube(ink,[a,3.146,z],[a,4.151-.138*i,z],.034,.034,6);
      }
    }
  }
  for(const z of [.17,3.34,6.61])box(ink,0,3.122,z,12.05,.139,.17);
  for(let i=0;i<15;i++){
    const z=.273+i*.447;
    if(i<6||i>10)box(stone,0,3.026,z,11.84,.119,.357);
    else{
      box(stone,-2.213,3.026,z,7.414,.119,.348);
      box(stone,5.086,3.026,z,1.65,.119,.348);
    }
  }
  // A teaching bay exposes the two skins, truss and ventilation path at
  // eye level from the demonstration desk. The arrows follow the model.
  for(const x of [1.477,4.273])box(wood,x,3.051,3.852,.147,.17,2.444);
  for(const z of [2.718,4.988])box(wood,2.875,3.051,z,2.802,.17,.133);
  for(let i=0;i<5;i++)box(oak,1.976+i*.465,3.052,3.852,.053,.082,2.24);
  sign('通風口',2.816,2.864,4.942,1.104,.308,pi,navy,cream);
  s.part({channel:'airFlow',active:true},()=>{
    for(const x of [2.238,3.142]){
      tube(0xed6535,[x,2.587,3.58],[x,3.213,3.58],.036);
      tube(0xe45c25,[x,3.209,3.58],[x,3.516,3.58],.13,.002);
    }
  });
  // Independent triangular entrance and a real clear opening underneath.
  box(brick,0,2.91,.086,2.24,.562,.476);
  const a=[-1.64,3.071,-.337],b=[1.64,3.071,-.337],t=[0,4.102,-.337];
  face(brick,a,t,b);face(brick,[a[0],a[1],.431],[b[0],b[1],.431],[0,t[1],.431]);
  for(const sign of [-1,1]){
    box(stone,.792*sign,3.573,.042,1.98,.142,.826,0,0,-.555*sign);
    box(red,.807*sign,3.654,.041,2.05,.06,.868,0,0,-.555*sign);
  }
  box(ink,0,2.913,-.704,2.51,.574,.216);
  sign('學　校',0,2.914,-.818,2.482,.555,pi,navy,cream);
  tube(oak,[0,3.466,-.35],[0,3.466,-.41],.259,.259,24);
  tube(paper,[0,3.466,-.415],[0,3.466,-.433],.208,.208,24);
  box(ink,0,3.534,-.452,.02,.159,.036);
  box(ink,-.067,3.495,-.451,.164,.025,.027,0,0,-.43);
  box(wood,0,2.643,-.551,3.434,.131,1.049);
  for(const x of [-1,1]){
    box(oak,1.346*x,2.289,-.562,.087,.092,1.024,.709);
    for(const z of [2,5.38])spots(s,x*2.369,z,2.64,3.003);
  }
}

function classroom(s){
  const {box,art,sign,group,part}=s;
  // The same front gable can be identified outside and on the school board.
  box(wood,0,1.126,2.462,1.824,1.851,.216);
  art('elevation',0,1.451,2.343,1.713,1.079,pi,348,213,(c,w,h)=>{
    tile(c,w,h,'#fff0cf');
    paintText(c,'找出山牆與雙塔',w/2,32,25,navy,w-16);
    c.fillStyle='#be6749';c.fillRect(23,122,302,42);
    for(const x of [23,w-69]){
      c.fillRect(x,74,46,88);c.fillStyle='#723932';c.fillRect(x-3,71,52,8);
      c.fillStyle='#be6749';
    }
    c.beginPath();c.moveTo(111,122);c.lineTo(174,71);c.lineTo(237,122);c.fill();
    c.fillStyle='#295661';c.fillRect(160,119,28,46);
    for(const x of [46,174,302])paintText(c,x===174?'山牆':'塔',x,185,21,navy,72);
  });
  sign('教室   →',0,.657,2.349,1.482,.302,pi,navy);
  sign('量測桌   →',0,1.537,2.578,1.622,.379,0,navy);
  for(const [x,z] of benches){
    box(wood,x,.242,z,.842,.359,.327);
    box(oak,x,.431,z,.874,.097,.396);
  }
  for(const [i,[x,z]] of desks.entries()){
    table(s,x,z,1.302,.618,.807);
    chair(s,x,z-.494,i%2?0x306466:0x88513d);
    book(s,x-.286,.881,z,i%2?0x2b7179:0xc65d32);
    box(paper,x+.229,.836,z,.382,.016,.296);
    for(let row=0;row<5;row++)box(0x9eb6b2,x+.239,.845,z+.08-.036*row,.285,.005,.007);
    box(ink,x+.468,.853,z,.023,.028,.216,0,-.231);
  }
  group(...board.mount(),()=>{
    box(ink,0,1.569,0,4.202,1.912,.117);
    box(0x2a514e,0,1.566,.066,4.078,1.795,.027);
    box(oak,0,.587,.113,4.197,.091,.181);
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
  table(s,-4.99,5.62,1.28,.613);
  book(s,-4.935,.928,5.61,0x336266);
  attendant(s,-5.14,.079,6.15,pi-.358,{coat:slate,trim:oak,bun:true,hands:[[-.211,1.302,.242],[.204,.951,.357]]});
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
  table(s,balance.position[0],balance.position[1],2.453,1.016,.864);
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
  sign('量測桌',3.284,1.957,6.584,2.056,.47,pi,navy,cream);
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
