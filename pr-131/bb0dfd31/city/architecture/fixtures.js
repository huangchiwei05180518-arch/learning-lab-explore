import {defineSite} from './sites.js';
import {natureTable} from './book-plan.js';

// Position and yaw in the building plan. Body, actions, views and anchors
// are relative to that single mount. Inverse tests keep an angled object
// walkable right up to its sides, even when the building itself is rotated.
export function fixture(id,[x,y,z,heading],footprint,{actions={},views=[],ports={}}={}){
  const frame=defineSite({id,origin:[0,0],position:[x,z],heading,footprint});
  function at([a,h,b]){
    const [u,v]=frame.world(a,b);
    return [u,h+y,v];
  }
  return {
    ...frame,
    mount([u,v]=[0,0]){return [x-u,y,z-v,heading];},
    reach(key,u,v){return !!actions[key]&&frame.within(u,v,actions[key]);},
    views:views.map(frame.pose),
    ports:Object.entries(ports).map(([name,p])=>[name,...at(p)])
  };
}

// Use the actual sight line for free-standing displays that can be seen
// from either side. Works in the coordinate frame of the room or the street.
export function inSight({x,z,yaw=0},[u,v],cone=.57){
  return (x-u)*Math.sin(yaw)+(z-v)*Math.cos(yaw)>=cone*Math.hypot(u-x,v-z);
}

// Where adjacent reach zones overlap, use the counter facing the visitor.
// Transform yaw into plan coordinates before scoring a rotated building.
export function facingControl(controls,{x,z,yaw=0}){
  let choice=null,best=-Infinity;
  for(const [unit,...action] of controls){
    if(!unit.reach(action[0],x,z))continue;
    const score=Math.cos(yaw-unit.heading);
    if(score>best){best=score;choice=action;}
  }
  return choice;
}

const half=Math.PI/2;
export const reception=fixture('reception',[-22.52,.105,36.425,-half],[-.941,.942,-1.979,.332],{
  actions:{studyIntake:[-1.03,1.03,.536,2.231]},views:[[-.085,1.765,-.046,-.076]],
  ports:{bell:[.685,2.044,-1.703],dispatch:[0,1.736,-1.87]}
});
// The charge cradle and handover tray form one desk in the ground-floor duty room.
export const radioDesk=fixture('radio',[-22.66,.11,32.96,0],[-1.08,1.08,-.34,.34],{
  actions:{dockRadio:[-1.09,1.09,.36,2.23]},views:[[-.336,1.95,-.158,-.299]]
});
export const turnout=fixture('turnout',[-20.63,.105,34.46,-half],[-.987,.983,-.091,.637],{
  views:[[.12,3.558,.015,-.138]],
  ports:{coat:[.482,1.046,.424],air:[-.482,1.292,.434]}
});
export const cleanup=fixture('wash',[-25.92,.118,29.74,0],[-1.276,1.214,-.371,.307],{
  views:[[.151,2.062,.066,-.185]]
});
export const refill=fixture('resupply',[-23.614,.119,29.58,0],[-.836,.815,-.209,.431],{
  views:[[.011,1.56,.009,.056]]
});
export const alarms=fixture('prevention',[-20.72,.111,30.316,-half],[-.9,.911,-.184,.284],{
  views:[[.177,1.965,.081,-.083]]
});
export const rescue=fixture('rescue',[-34.022,.101,31.889,half],[-.646,.638,-.143,.179],{
  views:[[.202,1.229,1.717-half,-.257]]
});

export const bookcase=fixture('shelves',[-15.935,.103,36.117,half],[-1.343,1.26,-.205,.241]);
// Shop-local positions drive the display, collision, picking and optional aisle walk.
// The practice prices are session props, never a product catalogue or a real order.
export const garmentRails=[-1,1].map(side=>({
  x:8+side*2.077,z:34.696,side,
  bounds:[...(side<0?[5.10,6.62]:[9.35,10.88]),33.43,36.03]
}));
const tableX=(natureTable[0]+natureTable[1])/2;
// Clip reach to the shared aisle between the table, counter and two rails.
const bookAisle=[bookcase.bounds(bookcase.footprint)[1],natureTable[1]+.55,natureTable[3],36.32];
const [westRail,eastRail]=garmentRails.map(r=>r.bounds);
const apparelAisle=[westRail[1],eastRail[0],westRail[2]-.32,westRail[3]];
export const stock=[
  {name:'海岸手帳',price:135,section:'文藝書架',aisle:bookAisle,range:2.35,box:bookcase.bounds(bookcase.footprint),
    point:bookcase.world(.702,.19),view:bookcase.pose([.702,1.518,0,-.068]),height:2.29},
  {name:'觀察筆記',price:165,section:'自然書桌',aisle:bookAisle,range:2.35,box:natureTable,
    point:[tableX,natureTable[3]],view:[tableX,natureTable[3]+1.31,0,-.327],height:1.521},
  ...garmentRails.map(({x,z,side,bounds})=>({
    name:side<0?'棉布襯衫':'暖黃上衣',price:side<0?185:155,section:side<0?'襯衫架':'上衣架',box:bounds,
    aisle:apparelAisle,range:2.96,point:[x,z],view:[x-side*1.936,z,-side*half,-.108],height:2.156
  }))
];
// The guide and the basket must agree when a visitor found a rack by hand.
export function shelfAt(q){
  if(q.elevation!==0)return;
  return stock.find(a=>q.x>=a.aisle[0]&&q.x<=a.aisle[1]&&q.z>=a.aisle[2]&&q.z<=a.aisle[3]&&
    inSight(q,a.point,.737)&&Math.hypot(q.x-a.point[0],q.z-a.point[1])<a.range);
}
export const priceTag=i=>stock[i].name+'  '+stock[i].price+' 元';
export const bookDesk=fixture('books',[-14.569,.11,36.655,Math.PI],[-.689,.757,-.899,.275],{
  actions:{book:[-1.208,1.081,.212,1.888]},
  views:[[-.136,1.621,0,-.24]]
});
export const till=fixture('till',[-8.888,2.578,36.685,Math.PI],[-1.95,1.979,-1.111,.277],{
  actions:{ticket:[-.047,2.05,.226,1.811],corn:[-1.944,-.047,.226,1.811]},
  views:[[1.034,1.53,0,-.161],[-.978,1.46,0,-.132]]
});
export const cafe=fixture('coffee',[3.463,.111,35.037,-half],[-1.774,1.848,-1.257,.297],{
  actions:{brew:[-1.86,1.863,.297,1.663]},
  // First frame both signs clear of the touch pad, then step in
  // towards the machine. Both stops are within reach of the same cup.
  views:[[-.055,1.603,0,-.266],[-.073,1.446,0,-.301]]
});
// Keep the tailoring display behind the left window. The straight
// aisle at x=8 connects the street door and the indoor arcade.
export const sewingBench=fixture('sewing',[6.36,.1,36.46,Math.PI],[-1.221,1.296,-.31,.266],{
  // Look diagonally across the display from the centre of the clear aisle.
  actions:{stitch:[-1.776,1.396,.18,1.986]},
  views:[[-1.64,1.1,-.786,-.213]]
});
