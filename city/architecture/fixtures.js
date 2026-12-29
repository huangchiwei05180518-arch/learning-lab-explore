import {defineSite} from './sites.js';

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
  views:[[-1.64,1.92,-.707,-.213]]
});
