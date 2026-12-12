import {paving as path,lawn as verge} from './ground-finish.js';
// Geometry only. Keep movement bounds, building footprints and entry IDs owned
// by the existing city modules. All values are in the city's stylized units.
// Start on the old plaza-loop pavers. Pass on the +z side of the planter at
// (-13.7,9.75), east of the tree at (-18,13), then join the civic connector.
export const plazaCivicApproach=Object.freeze(
  [[-10.95,11.32],[-12.20,11.68],[-15.75,11.68],[-16.55,12.55],[-16.55,15.10],[-18,18.3],[-18,31.5]].map(Object.freeze)
);
export const civicCrossing=Object.freeze(
  [[-18,38.45],[-18,43.6]].map(Object.freeze)
);

const patch=(x,z,X,Z,y)=>[x,y,z,x,y,Z,X,y,z,X,y,z,x,y,Z,X,y,Z];
function ribbon(points, halfWidth, y) {
  // Square cross-sections keep the long straight leg flush with both
  // edges of the garden junction, even just after the bend.
  const pairs=points.map(([x,z])=>[[x-halfWidth,y,z],[x+halfWidth,y,z]]);
  return pairs.slice(1).flatMap(([c,d],i)=>{
    const [a,b]=pairs[i];
    return [...a,...c,...b,...b,...c,...d];
  });
}

// Read the same axis-aligned link metadata used by canWalkTransport.
// Split the T junction into disjoint slabs: no stretched corner or coplanar overlaps.
function unionSlabs(rects) {
  const edges=[...new Set(rects.flatMap(([x,_,X])=>[x,X]))].sort((a,b)=>a-b);
  const slabs=[];
  for(let i=1;i<edges.length;i++){
    const x=edges[i-1], X=edges[i], mid=(x+X)/2;
    const spans=rects.filter(([a,,b])=>a<mid&&b>mid)
      .map(([,z,,Z])=>[z,Z]).sort((a,b)=>a[0]-b[0]);
    let open;
    for(const [z,Z] of spans){
      if(open&&z<=open[1])open[1]=Math.max(open[1],Z);
      else{
        if(open)slabs.push([x,open[0],X,open[1]]);
        open=[z,Z];
      }
    }
    if(open)slabs.push([x,open[0],X,open[1]]);
  }
  return slabs;
}

function linkRects(links, surface) {
  const rects=[];
  for(const {id,points,halfWidth:w} of links){
    const h=surface==='path'&&id==='south-neck'?Math.min(w,1.2):w;
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1], [c,d]=points[i];
      if(a!==c&&b!==d)throw new Error('Urban transit links must stay axis-aligned');
      // Past the civic street, pavement starts at the south sidewalk so the
      // crossing remains visibly on the asphalt, not covered by a beige slab.
      const z=Math.max(43.28,Math.min(b,d)-h);
      const Z=Math.max(b,d)+h;
      if(z<Z)rects.push([Math.min(a,c)-h,z,Math.max(a,c)+h,Z]);
    }
  }
  return rects;
}

export function urbanWalkwaySurfaces(addSurface, transportLinks=[]) {
  // The plaza already covers the first metres of the approach.
  const approach=[[-16.55,12],...plazaCivicApproach.slice(3)];
  addSurface(ribbon(approach, 1, .15), path);
  // Painted stripes stand just above the street and existing lane markings.
  const stripes=[];
  for(let z=39.45;z<43.25;z+=.57)stripes.push(...patch(-19.05,z,-16.95,z+.26,.0765));
  addSurface(stripes,path);
  if(transportLinks.length){
    const turf=unionSlabs(linkRects(transportLinks,'verge'))
      .flatMap(r=>patch(...r,.014));
    const raised=unionSlabs(linkRects(transportLinks,'path'))
      .flatMap(r=>patch(...r,.094));
    if(turf.length)addSurface(turf,verge);
    if(raised.length)addSurface(raised,path);
  }
}
