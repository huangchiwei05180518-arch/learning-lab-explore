import {clockPorch,raisedRoof} from './campus-forms.js';
import {overviewOf} from './building-view.js';
import {school as site} from './sites.js';
import {desks,benches,board,balance,airModel,schoolPlan,schoolEquipment,schoolSill} from './learning-plan.js';
import {campusWing} from './campus-wing.js';
import {workshop,interact,deck,lights,table,spots,tile,paintText,pi,ink,wood,oak} from './campus-fit.js';

const brick=0xbe6546,stone=0xead7b5,red=0x994333;
const navy='#173e49',cream='#ffebbd';
export const inspect=overviewOf(site,{
  focus:[0,2.031,3.11],range:16.9,span:9.6,azimuth:.34,tilt:.302,
  whole:'拖曳轉動視角，找出紅磚雙塔和斜屋頂之間的空隙。',
  cut:'金屬外層下方是開縫的天花，量測桌上方留有通風口。'
});
export const duty=[...schoolEquipment.flatMap(d=>d.ports),
  ['school-bell',0,3.54,-.325],['class-register',-4.792,.928,5.475]];
export function* build(list){
  yield* workshop(list,site,duty,building,porch);
}
export const interior=campusWing(site,schoolPlan,'校內設備','./school-interior.js',workAt);
export const fixtureAt=interior.fixtureAt;
function workAt(p){
  // Looking up at the vent must not offer the nearby balance again.
  if(p.pitch>.6)return null;
  return interact(site,[[board,'question','翻開黑板','蓋上提示'],[balance,'classWeigh','加入示範水量','倒出水'],
    [airModel,'airFlow','顯示氣流','收起氣流']],p);
}

export const walks=[site.route({
  id:'school',clearance:.046,
  near:({x,z})=>x>=-6&&x<=6&&z>=-5.32&&z<=6.84,
  observations:schoolPlan.observations,
  via:[...schoolPlan.via,[0,-.572],[0,.751],[0,1.426],[-.744,1.582],[-1.449,1.743],[-1.534,3.816],
    [-2.875,3.71],[0,3.42],[0,5.09],[1.451,1.736],[1.447,3.044],[1.45,5.285],
    [3.392,1.652],[3.341,2.662],[4.935,2.822],[4.98,5.582]],
  stops:[
    ['進校舍看立面圖',0,.571,pi,-.077],
    ['到教室看提問',...board.views[0]],
    ['用秤比較水量',...balance.views[0]],
    ['看屋頂通風模型',...airModel.views[0]],
    ['抬頭找雙層屋頂',2.186,2.039,pi+.238,.683],
    ...schoolPlan.stops,
    ['走回校舍前庭',...site.entrances.school]
  ]
})];

function building(s){
  const {box,sign,tube,group,pane}=s;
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
    // Sun-fins angle light across the front row. Leave the view open.
    for(const j of [-1,0,1]){
      const x=side*(2.752+j*1.126);
      box(0x95412b,x,1.737,-.174,.087,2.073,.409,0,side*.394);
      box(stone,x,2.743,-.271,.158,.067,.372);
    }
    box(0x963e24,schoolSill.x*side,.736,schoolSill.z,schoolSill.width,.123,schoolSill.depth);
    // Real bracing under a raised metal canopy. No ceiling over the air slots.
    const slope=-side*Math.atan(.137);
    for(const z of [.171,3.34,6.61]){
      box(ink,3.038*side,4.263,z,6.18,.116,.105,0,0,slope);
      for(let i=0;i<6;i++){
        const a=i*side,b=a+side;
        tube(ink,[a,3.142,z],[b,4.659-.137*(i+1),z],.033,.033,6);
        tube(ink,[a,3.146,z],[a,4.642-.137*i,z],.034,.034,6);
      }
    }
  }
  for(const z of [.17,3.34,6.61])box(ink,0,3.122,z,12.05,.139,.17);
  for(let i=0;i<15;i++){
    const z=.273+i*.447;
    // Lift the classroom ceiling with the outer roof in the cutaway.
    // Keep a full section around the vent so both layers remain legible.
    const vent=i>=5&&i<=11;
    const grate=i>5&&i<11;
    const width=grate ? .348 : .357;
    if(i<2||i>=13)box(stone,0,3.026,z,11.84,.119,width);
    else{
      s.part({roofPanel:true},()=>box(stone,vent?-2.96:0,3.026,z,vent?5.92:11.84,.119,width));
      if(grate){
        box(stone,.747,3.026,z,1.494,.119,width);
        box(stone,5.086,3.026,z,1.65,.119,width);
      }else if(vent)box(stone,2.96,3.026,z,5.92,.119,width);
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
  s.part({roofPanel:true},()=>{
    raisedRoof(s);
    for(const x of [-1,1])for(const z of [2,5.38])spots(s,x*2.369,z,2.64,3.003);
  });
  clockPorch(s);
}

function porch(s){
  const {box,art,sign,group}=s;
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
  // Real tabletops and the question board are visible through the
  // clerestory and front panes. The writing and tools arrive up close.
  for(const [x,z] of desks)table(s,x,z,1.302,.618,.807);
  table(s,-4.99,5.62,1.28,.613);
  table(s,...balance.position,2.453,1.016,.864);
  group(...board.mount(),()=>{
    box(ink,0,1.569,0,4.202,1.912,.117);
    box(0x2a514e,0,1.566,.066,4.078,1.795,.027);
    box(oak,0,.587,.113,4.197,.091,.181);
  });
}
