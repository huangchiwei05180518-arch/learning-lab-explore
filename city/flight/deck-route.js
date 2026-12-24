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
