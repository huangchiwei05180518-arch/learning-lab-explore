import {desks,board,balance,airModel} from './learning-plan.js';
import {biaScenarios} from '../body-composition-data.mjs';
import {chair,book,pot,tile,paintText,pi,ink,paper,wood,oak} from './campus-fit.js';

const stone=0xead7b5,slate=0x28565e,red=0x994333,amber=0xe5a446,teal=0x2a7678,blue=0x3c89b5,leaf=0x6da65d;
export const rooms=[classroom,science];

function classroom(s,{attendant}){
  const {box,art,tube,group,part,oval,ring}=s;
  // Four lived-in student desks: varied notebooks, pencil cases, erasers and water flasks.
  for(const [i,[x,z]] of desks.entries()){
    chair(s,x+(i%2?-.04:.04),z-.494,i%2?0x306466:0x88513d);
    book(s,x-.286,.881,z,i%2?0x2b7179:0xc65d32);
    if(i===1||i===2)book(s,x-.26,.92,z+.02,i===1?amber:0x528258,.24,.034,.30);
    box(paper,x+.229,.836,z,.382,.016,.296,0,(i%2?1:-1)*.06);
    for(let row=0;row<5;row++)box(0x9eb6b2,x+.239,.845,z+.08-.036*row,.285,.005,.007);
    box(ink,x+.468,.853,z,.023,.028,.216,0,-.231);
    // Pencil case & small eraser tucked at the far edge of each desktop.
    box([red,blue,amber,teal][i],x-.02,.852,z+.19,.20,.042,.075,0,.09*(i-1.5));
    box(paper,x+.36,.842,z-.10,.055,.02,.034,0,.22);
  }
  // Authentic chalk-written classroom blackboard (preserves E toggle: question).
  group(...board.mount(),()=>{
    box(paper,.52,.659,.156,.172,.043,.042);
    box(wood,-.944,.666,.165,.261,.083,.134);
    for(const active of [false,true])part({channel:'question',active},()=>{
      art('question-'+active,0,1.572,.092,4.038,1.761,0,460,206,(c,w,h)=>{
        tile(c,w,h,'#234c46');
        // Subtle chalk dust streaks & top-right duty corner.
        c.fillStyle='rgba(255,248,230,0.06)';
        c.fillRect(36,28,388,142);
        paintText(c,'值日生 3・7',82,24,15,'rgba(255,245,220,0.72)',120);
        // Simple chalk sketch of a water cup + balance on the left.
        c.strokeStyle='#f5ecd4';c.lineWidth=3;
        c.strokeRect(52,82,42,54);
        c.fillStyle='rgba(140,218,232,0.45)';c.fillRect(55,102,36,31);
        c.beginPath();c.moveTo(42,144);c.lineTo(104,144);c.stroke();
        paintText(c,'+0.5 kg',73,164,15,'#bfeef2',90);
        if(active){
          paintText(c,'實驗紀錄：秤只量總重（含水）',272,72,22,'#ffe49c',310);
          paintText(c,'喝水不增加脂肪',272,114,27,'#fffaf0',300);
          paintText(c,'體脂推估原理見面板／C03',272,156,19,'#c8f5df',300);
        }else{
          paintText(c,'自然課隨堂討論',272,56,20,'#ffd98a',280);
          paintText(c,'喝水後體重變重，',272,102,27,'#fffaf0',300);
          paintText(c,'脂肪也會跟著變多嗎？',272,146,27,'#fffaf0',300);
        }
      });
    });
  });
  // Teacher's podium: stack of graded exercise books, red pen, mug & pointer.
  book(s,-4.935,.928,5.61,0x336266);
  book(s,-4.91,.966,5.59,0xc65d32,.25,.034,.31);
  book(s,-4.95,1.00,5.62,paper,.23,.03,.29);
  tube(red,[-4.65,.92,5.66],[-4.56,.92,5.52],.01,.008,6);
  tube(stone,[-5.32,.91,5.54],[-5.32,1.02,5.54],.045,.042,10);
  tube(wood,[-4.55,.92,5.42],[-5.15,.92,5.38],.012,.008,6);
  attendant(s,-5.398,.079,6.15,pi-.358,{coat:slate,trim:oak,bun:true,hands:[[-.211,1.302,.242],[.204,.951,.357]]});
  // Classroom supply cabinet with potted plant, colored paper stack, wall clock & student artwork
  // (replaces the old giant 「量測桌 ←」 directional signboard).
  box(0x936342,-.892,.667,6.332,1.436,1.189,.542);
  for(let i=0;i<3;i++){
    box(oak,-.891,.331+i*.381,6.045,1.314,.327,.044);
    box(ink,-.891,.388+i*.381,6.015,.218,.031,.049);
  }
  pot(s,-.713,1.265,6.22,.82);
  for(let k=0;k<4;k++)box([amber,leaf,blue,paper][k],-1.26,1.275+k*.018,6.26,.34,.014,.24,0,k*.04);
  // Round wooden classroom wall clock on the rear brick wall (facing north toward class).
  tube(wood,[-.88,2.24,6.59],[-.88,2.24,6.54],.21,.21,18);
  tube(paper,[-.88,2.24,6.54],[-.88,2.24,6.528],.178,.178,18);
  box(ink,-.88,2.30,6.518,.018,.11,.012);
  box(ink,-.83,2.24,6.518,.095,.018,.012);
  // Three pinned student watercolor drawings on a cork strip below the clock.
  box(0x9f6b43,-.88,1.76,6.595,1.34,.42,.025);
  for(const [dx,sky,hill,sun] of [[-.42,0xb9e0e6,leaf,amber],[0,0xd6e8c8,0x4c8c72,red],[.42,0xc5dff0,0x6e9d5b,0xf4c542]]){
    const px=-.88+dx;
    box(paper,px,1.76,6.578,.34,.30,.014);
    box(sky,px,1.80,6.568,.28,.13,.01);
    box(hill,px,1.70,6.568,.28,.09,.01);
    oval(sun,px+.07,1.83,6.562,.038,.038,.008);
    box(red,px,1.89,6.565,.022,.022,.016);
  }
}

function science(s){
  const {box,group,tube,part,sign,pane,oval}=s;
  const kg=(biaScenarios[1].weight-biaScenarios[0].weight).toFixed(1);
  // Science weighing bench: keep realistic LCD readout on scale housing, remove floating signboard.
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
      // Small LED indicator dot on scale bezel (green when tared, bright cyan when water poured).
      box(active?0x45e8c8:0xf0b84c,.27,.92,.465,.036,.036,.012);
    });
    // Water pitcher (right) + lab clipboard, pencil & spare measuring beaker (left).
    tube(0x327e8a,[.82,.814,-.091],[.82,1.243,-.091],.121);
    tube(oak,[.82,1.242,-.091],[.82,1.292,-.091],.109,.107,14);
    tube(paper,[.82,.922,-.091],[.82,1.097,-.091],.126,.126,14);
    box(wood,-.84,.835,.06,.30,.02,.38,0,.14);
    box(paper,-.84,.848,.06,.24,.008,.31,0,.14);
    box(ink,-.84,.855,-.09,.11,.02,.03,0,.14);
    tube(amber,[-.68,.84,.12],[-.62,.84,-.04],.01,.008,6);
    tube(0x9dd3d6,[-.86,.82,-.24],[-.86,1.04,-.24],.078,.082,12);
    tube(0x5eb4cc,[-.86,.83,-.24],[-.86,.93,-.24],.068,.068,12);
  });
  // Back science counter, sink, soap bottle, drying rack & overhead wooden reagent shelf
  // (replaces the old giant 2.06 m 「量測桌」 wall signboard).
  box(wood,3.41,.59,6.338,4.638,1.026,.551);
  box(stone,3.41,1.111,6.338,4.692,.072,.643);
  for(let i=0;i<6;i++){
    const x=1.489+i*.757;
    box(0xf0d2a1,x,.619,6.043,.698,.86,.035);
    box(ink,x,.958,6.018,.203,.026,.042);
    if(i<3)tube(i%2?slate:wood,[x,1.15,6.336],[x,1.502,6.336],.132,.075,12);
  }
  // Sink basin, faucet, soap pump, yellow sponge & inverted beaker drying rack.
  box(ink,4.82,1.151,6.334,.994,.017,.431);
  box(0x7a9da3,4.82,1.165,6.334,.871,.013,.316);
  tube(ink,[5.18,1.15,6.541],[5.18,1.52,6.541],.027);
  tube(ink,[5.18,1.52,6.541],[5.03,1.52,6.311],.027);
  tube(paper,[4.46,1.15,6.48],[4.46,1.31,6.48],.042,.038,10);
  box(teal,4.46,1.33,6.45,.025,.025,.07);
  box(amber,4.58,1.165,6.44,.09,.035,.065);
  box(wood,4.06,1.17,6.34,.38,.03,.28);
  for(const u of [-.10,.10]){
    tube(0x9dd3d6,[4.06+u,1.185,6.34],[4.06+u,1.36,6.34],.065,.058,10);
  }
  // Overhead wooden lab shelf with reagent jars, cylinders & storage boxes.
  box(oak,3.05,1.94,6.48,2.85,.055,.28);
  for(const x of [1.85,3.05,4.25])box(ink,x,1.84,6.52,.04,.16,.20);
  for(const [x,h,r,col] of [
    [1.92,.26,.065,0xc78142],[2.14,.20,.055,0x6ca8b5],[2.34,.28,.05,0xd49c54],
    [2.68,.32,.04,0x9dd3d6],[2.84,.25,.038,0x9dd3d6],[3.18,.22,.07,slate]
  ]){
    tube(col,[x,1.97,6.47],[x,1.97+h,6.47],r,r*.88,10);
    tube(wood,[x,1.97+h,6.47],[x,2.00+h,6.47],r*.7,r*.7,8);
  }
  box(teal,3.62,2.07,6.47,.36,.20,.22);
  box(0xc97b4c,4.06,2.07,6.47,.34,.20,.22);

  // Window-side natural-science convection bench (replaces the giant 1.77 m 「屋頂剖面」
  // exhibition board so the east classroom window stays wide open to daylight).
  group(...airModel.mount(),()=>{
    // Waist-high oak science cabinet (y = 0..0.90) with two storage bays below the sill.
    box(wood,0,.44,-.02,1.68,.84,.46);
    box(oak,0,.885,-.01,1.74,.055,.52);
    box(ink,0,.04,-.02,1.64,.08,.44);
    for(const u of [-.42,.42]){
      box(0xf0d2a1,u,.46,.215,.72,.66,.028);
      box(ink,u,.52,.235,.16,.024,.032);
    }
    // Hands-on desktop wooden roof-truss convection kit centered at y = 0.91..1.60
    // (solid upper frame also serves as the touch-tap target at screen center).
    const base=.912;
    box(ink,0,base+.025,0,.88,.05,.38);
    // Miniature classroom walls with side window intakes & slotted wooden ceiling.
    for(const a of [-1,1]){
      box(0xbe6546,a*.38,base+.14,0,.08,.22,.32);
      box(0xbe6546,a*.38,base+.40,0,.08,.12,.32);
      box(oak,a*.38,base+.28,0,.06,.14,.04);
    }
    for(let i=-2;i<=2;i++)box(oak,i*.13,base+.44,0,.08,.025,.30);
    // Raised double-skin miniature metal canopy with open gap above slotted ceiling.
    for(const a of [-1,1]){
      box(0x4c7a82,a*.23,base+.59,0,.49,.035,.36,0,0,-a*.22);
      tube(ink,[a*.38,base+.45,.13],[a*.38,base+.54,.13],.014,.014,6);
      tube(ink,[a*.38,base+.45,-.13],[a*.38,base+.54,-.13],.014,.014,6);
    }
    box(ink,0,base+.645,0,.06,.035,.38);
    pane(0,base+.26,.165,.70,.42,0,0x9cced2);
    // Left side of bench: dual indoor/attic wooden thermometer stand.
    box(wood,-.64,base+.22,-.02,.18,.44,.04);
    box(paper,-.64,base+.22,.005,.12,.36,.012);
    tube(blue,[-.67,base+.08,.018],[-.67,base+.26,.018],.012,.012,8);
    tube(red,[-.61,base+.08,.018],[-.61,base+.34,.018],.012,.012,8);
    // Right side of bench: open observation notebook & small brass pinwheel anemometer.
    box(paper,.62,base+.015,.04,.26,.018,.20,0,-.15);
    tube(ink,[.66,base,-.08],[.66,base+.34,-.08],.016,.014,8);
    box(ink,.66,base+.015,-.08,.12,.03,.12);
    part({channel:'airFlow',active:false},()=>{
      // At rest: calm pinwheel blades & hanging ribbons inside the kit.
      for(const a of [0,pi/2])box(amber,.66,base+.34,-.05,.18,.032,.012,0,0,a);
      for(const u of [-.12,.12])tube(0x8aa8ad,[u,base+.43,0],[u,base+.28,0],.01,.01,6);
    });
    part({channel:'airFlow',active:true},()=>{
      // Active convection demo: tilted spinning pinwheel + cool blue intake streams
      // & rising warm coral plumes lifting cleanly through the slotted miniature ceiling.
      for(const a of [pi/4,3*pi/4])box(0xff9b42,.66,base+.34,-.05,.18,.032,.012,0,0,a);
      oval(0xef7d45,.66,base+.34,-.04,.03,.03,.02);
      for(const a of [-1,1]){
        tube(0x1b8ad6,[a*.48,base+.29,.02],[a*.24,base+.27,.02],.014,.014,8);
        tube(0x1b8ad6,[a*.24,base+.27,.02],[a*.16,base+.27,.02],.034,.002,8);
        tube(0xe45c25,[a*.11,base+.20,.02],[a*.11,base+.52,.02],.015,.014,8);
        tube(0xe45c25,[a*.11,base+.51,.02],[a*.11,base+.58,.02],.038,.002,8);
      }
    });
  });
}
