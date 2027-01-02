export const deckPlan={
  // The first left-hand service bay between the entrance arches.
  console:{position:[-1.798,1.66,2.0825],w:1.588,h:1.191},
  eye:1.55,entry:[0,3.6],rack:[6.607,1.665,-1.35],port:[0,1.55,-13.76],
  passage:[-1.58,1.58,-11.9,4.65],laboratory:[1.35,5.1,-2.72,.72],
  observationAt:-8.1,experimentAt:3.15,
  hatchAt:1.15,powerAt:-3.17,
  hatch:[0,1.97,4.805],air:[-1.761,1.685,.085],power:[1.761,1.685,-6.8625]
};

// Only the doorway connects the two slabs. Both turns are inside the
// walkable volume. Do not aim through the lab wall from the observatory.
export function deckPath(deck,x,z,goal){
  const [l,r,back]=deck.passage;
  const [side,far,a,b]=deck.laboratory;
  const door=(a+b)/2;
  const aisle=(r+side)/2;
  const lab=goal==='microgravity';
  const end={
    hatch:deck.entry,
    air:[l/2,deck.air[2]],
    microgravity:[(deck.experimentAt+far)/2,door],
    power:[r/2,deck.power[2]],
    observation:[0,(back+deck.observationAt)/2]
  }[goal];
  const path=[];
  if(lab&&(z<=a||z>=b))path.push([Math.min(x,aisle),door]);
  if(!lab&&x>=r)path.push([aisle,door]);
  // A point in the overlap must first join the main corridor before
  // heading to a distant rack, even if moving away from a wall.
  path.push(end);
  return path;
}
