// One trading corner off the south entrance. Counters and the aisle are
// separate from the waiting bench, stair throat and public hall.
export const beauty=[-1.095,1.477,32.559,34.828];
export const scents=[-.711,1.411,32.619,33.418];
export const jewels=[.663,1.412,33.458,34.536];

// Fit the reclaimed balcony between the picture houses and the
// existing stair rail. The glass lantern and the main arcade stay open.
export const homeDeck=[-11.49,-5.63,29.7,32.45];
export const homeShelves=[
  {kind:'porcelain',name:'瓷器茶具',x:-10.49,width:1.844,tint:0x216672},
  {kind:'kitchen',name:'琺瑯廚具',x:-8.577,width:1.866,tint:0x8d3c32},
  {kind:'textiles',name:'家用織品',x:-6.692,width:1.798,tint:0x255f4d}
].map(r=>({...r,bounds:[r.x-r.width/2,r.x+r.width/2,29.951,30.602]}));
