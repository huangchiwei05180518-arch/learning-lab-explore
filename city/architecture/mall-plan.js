import {homeDeck} from './department-plan.js';
// Building plan limits [west,east,north,south]. Both the scene
// builder and the walking checks use these rectangles. The public arcade and
// all three street entrances stay at their original coordinates.
import {bookDeck,readingRails} from './book-plan.js';
export const lift=[-10.19,-8.32,32.715,34.558];
export const liftWalls=[
  [-10.19,-8.32,32.715,32.819],[-10.19,-8.32,34.454,34.558],
  [-8.435,-8.32,32.715,34.558],[-10.19,-10.094,32.715,33.002],[-10.19,-10.094,34.261,34.558]
];
export function contains(x,z,rect,pad=0){
  if(rect.within)return rect.within(x,z,rect.footprint,pad);
  const [l,r,n,s]=rect;
  return x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=s+pad;
}
export const inLift=(x,z)=>contains(x,z,lift,-.17);
// A continuous balcony over the public corridor, around the open atrium
// and out to the same landing as the fifteen original cinema steps.
// A real foyer connects to the bookshop balcony by the lift and to
// the opposite auditorium by a pedestrian bridge over the south entry.
export const waitingBench=[.771,1.424,34.575,36.675];
export const foyer=[-11.068,-7.65,34.74,37.897];
export const mezzanine=[
  foyer,
  bookDeck,
  [-16.4,homeDeck[0],29.7,32.45],homeDeck,
  [-11.69,-10.19,32.45,34.74],
  [-7.65,-5.63,32.45,36.68],
  [-7.65,-.98,36.68,37.897],
  [-2.85,1.70,32.45,36.68],
  [-.98,1.70,36.68,37.897]
];
export const deckRails=[
  [-16.4,-16.24,29.7,32.45],[-16.4,-5.63,29.7,29.884],
  ...readingRails,[bookDeck[1],-11.63,32.338,32.45],[-11.69,-11.58,32.35,34.74],
  [-11.69,-10.19,34.62,34.74],[-10.19,-7.65,32.347,32.45],
  [-7.65,-7.49,32.45,foyer[2]],[-5.76,-5.63,29.7,36.68],
  [foyer[0],foyer[0]+.14,foyer[2],foyer[3]],
  [foyer[0],foyer[1],foyer[2],foyer[2]+.103],
  [foyer[0],-.98,37.747,37.897]
];
export const theatreWalls=[
  [-2.849,1.69,32.45,32.629],[-2.849,-2.742,32.45,36.68],
  [1.493,1.70,32.45,37.897],[-1.026,1.519,37.75,37.897],
  [-1.645,-.945,36.566,36.689],[-1.008,-.898,35.604,36.58],
  [-1.008,1.516,35.593,35.739]
];
export const auditoriumSeats=[-1.439,.855,33.967,35.476];
export const screenBase=[-2.681,1.428,32.629,32.961];
export const projectorBase=[.097,1.486,35.73,37.709];
export const inTheatre=(x,z,h)=>h>=2.55&&x>-2.74&&x<1.49&&z>=32.634&&z<36.566&&(x<-1.008||z<35.593);
export const inBooth=(x,z,h)=>h>=2.55&&x>-.9&&x<1.49&&z>35.739&&z<37.75;
