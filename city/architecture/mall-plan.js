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
// South gallery at the original landing. All dimensions in the mall's local frame.
// The middle and east wings carry a single dedicated picture-house floor.
export const southDeck=[-5.563,11.17,37.897,39.53];
export const eastHall=[4.814,southDeck[1],32.485,southDeck[2]];
const [left,right,back,front]=southDeck;
const [west,east,north,south]=eastHall;
export const eastGate=[5.04,6.283];
export const eastDoor=(eastGate[0]+eastGate[1])/2;
export const wideScreen=[5.478,10.934,north+.142,33.006];
export const wideBank=[6.341,10.128,34.146,36.986];
export const pictureWalls=[
  [left,left+.18,back,front],[left,right,front-.17,front],[right-.16,right,back,front],
  [1.49,west,back-.19,back],
  [west,east,north,north+.15],[west,west+.167,north,south],
  [east-.192,east,north,south],
  [west,eastGate[0],south-.155,south],[eastGate[1],east,south-.155,south]
];
// x of first seat, row depth, pitches, columns and rows, aisle x, screen centre.
// Row letters run from the screen back. The two dots are the ticketed aisle stops.
// A programme may run in either room. Geometry and ticket row limits belong to the room.
export const films=['燈塔來信','雨後的列車'];
export const screens=[
 {seat:[-1.042,34.338,.747,.788,3,2],aisle:[-2.218,35.949],screen:[-.571,4.135,32.872,3.609,2.021]},
 {seat:[6.866,34.502,.907,1.036,4,3],aisle:[eastDoor,37.215],screen:[7.992,5.188,32.88,4.786,2.692]}
];
export const promenade=(southDeck[2]+southDeck[3])*.5;
export const eastCap=[west-.145,east+.247,north-.039,south+.189,9.916];

export const cinemaLink=[-2.477,-1.026];
export const linkX=(cinemaLink[0]+cinemaLink[1])*.5;
export const inEastHouse=(x,z,y)=>y===2.55&&contains(x,z,eastHall);
export const inGallery=(x,z,y)=>y===2.55&&contains(x,z,southDeck);
export const pictureFloor=(x,z,y)=>inEastHouse(x,z,y)||inGallery(x,z,y);
export const cinemaTurns=[
  [linkX,37.171,2.55],[linkX,promenade,2.55],[eastDoor,promenade,2.55],
  [eastDoor,37.213,2.55],[eastDoor,33.65,2.55],[10.546,33.65,2.55],[10.546,37.283,2.55]
];
// A continuous balcony over the public corridor, around the open atrium
// and out to the same landing as the fifteen original cinema steps.
// A real foyer connects to the bookshop balcony by the lift and to
// the opposite auditorium by a pedestrian bridge over the south entry.
export const waitingBench=[.771,1.424,34.575,36.675];
export const foyer=[-11.068,-7.65,34.74,37.897];
const pictureDecks=[
  [-7.65,-5.63,32.45,36.68],
  [-7.65,-.98,36.68,37.897],
  [-2.85,1.70,32.45,36.68],
  [-.98,1.70,36.68,37.897],southDeck,eastHall
];
// Setting foot on any of these requests the picture houses.
export const cinemaFloor=[foyer,...pictureDecks];
export const mezzanine=[
  foyer,
  bookDeck,
  [-16.4,homeDeck[0],29.7,32.45],homeDeck,
  [-11.69,-10.19,32.45,34.74],
  ...pictureDecks
];
export const deckRails=[
  [-16.4,-16.24,29.7,32.45],[-16.4,-5.63,29.7,29.884],
  ...readingRails,[bookDeck[1],-11.63,32.338,32.45],[-11.69,-11.58,32.35,34.74],
  [-11.69,-10.19,34.62,34.74],[-10.19,-7.65,32.347,32.45],
  [-7.65,-7.49,32.45,foyer[2]],[-5.76,-5.63,29.7,36.68],
  [foyer[0],foyer[0]+.14,foyer[2],foyer[3]],
  [foyer[0],foyer[1],foyer[2],foyer[2]+.103],
  [foyer[0],cinemaLink[0],37.747,southDeck[2]]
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
