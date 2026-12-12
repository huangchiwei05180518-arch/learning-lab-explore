// A short walkable block for the existing exhibits. County atlas coordinates
// and real-world landmark bearings are maintained in changhua-landmarks.js.
export const streetNodes=[
  [0,-25], [0,-21], [0,-15], [0,-2.5], [0,11], [0,20.8],
  [-4,-21], [-6.5,-21], [-8,-22.5], [-10.5,-22.5], [-12,-24], [-14.5,-24]
];

export const streetEdges=[
  [0,1,3.2,'老街步道'],
  [1,2,3.2,'老街步道'],
  [2,3,3.2,'老街步道'],
  [3,4,3.2,'老街步道'],
  [4,5,3.2,'老街步道'],
  [1,6,2.2,''],
  [6,7,2.2,'九曲巷'],
  [7,8,2.2,'九曲巷'],
  [8,9,2.2,'九曲巷'],
  [9,10,2.2,'九曲巷'],
  [10,11,2.2,'九曲巷']
];

export const streetSites=[
  {id:'lukang-public-hall',name:'鹿港公會堂',gate:[3.45,-15],bearing:270,fit:.53,node:2},
  {id:'lukang-osmanthus-art-village',name:'桂花巷藝術村',gate:[-3.45,-15],bearing:90,fit:.55,node:2},
  {id:'lukang-nine-bends-lane',name:'九曲巷',gate:streetNodes[7],open:true,node:7},
  {id:'lukang-ding-house',name:'鹿港丁家大宅',gate:[-3.45,-2.5],bearing:90,fit:.51,node:3},
  {id:'lukang-folk-arts-museum',name:'鹿港民俗文物館',gate:[3.45,-2.5],bearing:270,fit:.59,node:3},
  {id:'fuxing-granary',name:'福興穀倉',gate:[3.45,11],bearing:270,fit:.84,node:4}
];

export const busStops=[
  {id:'south-visitor-bus',name:'鹿港南區遊客中心',gate:[2.9,-25],feature:3304329766,node:0},
  {id:'fuxing-bus',name:'農會前',gate:[2.9,20.8],feature:2090687176,node:5}
];

export const townBoundary=[[[1.4,5],[1.4,24]]];
