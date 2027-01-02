// Z01 • Lot D (島嶼郵局 · 社區郵務與包裹站). Single spatial source shared by
// collision, exterior shell, lazy interior, 7-station walk guide and island plan.
// Architectural references (proportions & daylight order only, original island design):
// - Former Tokyo Central Post Office (Tetsuro Yoshida, 1931): pilaster rhythm & deep canopy
// - Austrian Postal Savings Bank (Otto Wagner, 1906): clerestory skylight & counter hall
import {defineSite} from './sites.js';
import {fixture} from './fixtures.js';
import {lots} from './reserves.js';

const [west,north,east,south]=lots.D;
const cx=(west+east)/2,cz=(north+south)/2;
const hw=(east-west)/2,hd=(south-north)/2;
const half=Math.PI/2;

// Wall thickness 0.20 m; south door opening 1.60 m clear width ([-0.80, +0.80]).
export const postMetrics=Object.freeze({
  width:east-west,depth:south-north,wall:.2,doorHalf:.8,doorHeight:2.45,
  ceiling:3.6,skylightTop:4.6,pad:.28,minAisle:1.8,minWallGap:.65
});

// Local rectangles [left, right, northZ, southZ] in postOffice frame.
// Outer faces (+/-2.66 X, +/-4.06 Z) match the exterior pilasters so the 0.28 m
// buffer applies from the outermost masonry projection, while inner faces stay +/-2.40 / +/-3.80.
export const postWalls=[
  [-hw-.06,-hw+.2,-hd-.06,hd+.06],
  [hw-.2,hw+.06,-hd-.06,hd+.06],
  [-hw-.06,hw+.06,-hd-.06,-hd+.2],
  [-hw-.06,-.8,hd-.2,hd+.06],
  [.8,hw+.06,hd-.2,hd+.06],
  // Low oak portal wings dividing lobby and back-of-house (2.30 m open passage).
  [-hw+.2,-1.15,-1.45,-1.25],
  [1.15,hw-.2,-1.45,-1.25]
];

// Outdoor & indoor fixtures in local coordinates. Every solid keeps 0.28 m clearance.
export const postMailbox=fixture('mailDrop',[-1.68,0,4.23,0],[-.52,.52,-.23,.23],{
  actions:{mailDrop:[-.9,3.8,.15,2.05]},
  views:[[1.68,1.22,0,-.05]],
  ports:{postbox:[0,1.25,.24]}
});
export const postLocker=fixture('parcelLocker',[1.74,0,4.23,0],[-.56,.56,-.23,.23],{
  actions:{mailDrop:[-3.8,.9,.15,2.05]},
  views:[[-1.74,1.22,0,-.05]],
  ports:{locker:[0,1.2,.24]}
});
export const postBench=fixture('waitBench',[-2.10,0,2.30,half],[-.75,.75,-.28,.28],{
  ports:{queueBoard:[0,2.15,.22]}
});
export const postKiosk=fixture('ticketPack',[1.99,0,2.15,-half],[-.90,.90,-.39,.39],{
  actions:{ticketPack:[-1.05,1.05,.38,1.95]},
  views:[[.10,1.54,0,-.14]],
  ports:{kiosk:[-.5,1.35,.22],packing:[.4,1.02,.25]}
});
export const postScaleCounter=fixture('weighParcel',[-1.85,0,-.05,half],[-1.0,1.0,-.53,.53],{
  actions:{weighParcel:[-1.05,1.05,.52,1.95]},
  views:[[0,1.67,0,-.14]],
  ports:{scale:[0,1.08,.35],printer:[.45,1.06,.35]}
});
export const postStampCounter=fixture('buyStamp',[1.85,0,-.05,-half],[-1.0,1.0,-.53,.53],{
  actions:{buyStamp:[-1.05,1.05,.52,1.95]},
  views:[[0,1.67,0,-.14]],
  ports:{stamps:[0,1.06,.35],stamper:[-.42,1.06,.35]}
});
export const postSortWall=fixture('sortMail',[-1.98,0,-2.65,half],[-.90,.90,-.40,.40],{
  actions:{sortMail:[-1.0,1.0,.38,2.35]},
  views:[[0,2.10,0,-.04]],
  ports:{pigeonholes:[0,1.35,.32]}
});
export const postBagCart=fixture('handoverBag',[1.90,0,-2.70,-half],[-.85,.85,-.45,.45],{
  actions:{handoverBag:[-1.0,1.0,.42,1.95]},
  views:[[-.15,1.65,0,-.12]],
  ports:{mailbag:[0,1.05,.34],clipboard:[-.4,1.15,.34]}
});

export const postFixtures=[
  postMailbox,postLocker,postBench,postKiosk,
  postScaleCounter,postStampCounter,postSortWall,postBagCart
];

export const postOffice=defineSite({
  id:'post-office',name:'島嶼郵局',color:0x1b6e52,
  origin:[0,0],position:[cx,cz],heading:0,scale:1,
  footprint:[-hw,hw,-hd,hd],
  enclosure:[-hw+.2,hw-.2,-hd+.2,hd-.2],
  approach:[-hw-.4,hw+.4,-hd-.3,hd+2.5],
  eaves:[-hw-.12,hw+.12,-hd-.12,hd+.68],
  door:[-.8,.8],front:hd,
  top:4.9,roof:4.9,roofs:[],
  entrances:{},
  // South forecourt landing & 7-station F-guide stops in local coordinates.
  // Every indoor stop stays >= 0.65 m from solid walls and clear of 0.28 m buffers.
  stops:[
    ['看郵筒與自助取件櫃',0,5.45,0,-.05],
    ['進廳抽號並填單封箱',.45,2.05,-half,-.14],
    ['到1號窗包裹秤重',-.18,-.05,half,-.14],
    ['到2號窗買郵票蓋戳',.18,-.05,-half,-.14],
    ['到後場地區分揀格',.12,-2.65,half,-.04],
    ['到郵袋推車核對交接',.25,-2.55,-half,-.12],
    ['沿原路走出南門',0,5.95,Math.PI,-.06]
  ],
  via:[
    [0,6.25],[0,5.45],[0,4.55],[0,3.25],[0,2.05],
    [.45,2.05],[0,1.10],[0,-.05],[-.18,-.05],[.18,-.05],
    [0,-1.35],[0,-2.55],[.12,-2.65],[.25,-2.55]
  ]
});

// Paved postal-green spur joining waterWalk (at x=-16.4, z=-18.29) to the south door.
export const postWalk=[
  [cx,-18.29],[cx,-19.55],[cx,south]
];

const inRect=(x,z,[l,r,n,s],pad=0)=>x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=s+pad;

export function postOfficeBlocked(x,z){
  const [u,v]=postOffice.local(x,z);
  const pad=postMetrics.pad;
  if(u<-hw-pad-.5||u>hw+pad+.5||v<-hd-pad-.5||v>hd+pad+.65)return false;
  if(postWalls.some(rect=>inRect(u,v,rect,pad)))return true;
  return postFixtures.some(f=>f.within(u,v,f.footprint,pad));
}

export function postOfficeRoof(x,z){
  const [u,v]=postOffice.local(x,z);
  return inRect(u,v,postOffice.eaves,.18)?postOffice.top:0;
}

export function postOfficeInside(x,z){
  const [u,v]=postOffice.local(x,z);
  return u>-hw&&u<hw&&v>-hd&&v<hd;
}
