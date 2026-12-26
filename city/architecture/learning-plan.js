import {school,library,gym} from './sites.js';
import {fixture} from './fixtures.js';
import {fitInterior} from './interior-plan.js';
import {readingArticle} from '../campus-reading.js?v=city-campus-reading-1-sign-1';

// Island-only shelf marks. Each points at an existing shared record.
export const readingList=[
  ['A01','溪流','ecosystem-freshwater-story.html'],
  ['B02','森林',readingArticle],
  ['C03','身體組成','bioelectrical-impedance',true]
];
export const campusPlaces=[
  [school,'學校','走過紅磚山牆，到教室看今天的提問。試著在秤上加水，記下讀值，再到圖書館查 C03。'],
  [library,'圖書館','查館藏，照書架編號找書。C03 可以查到身體組成分析儀的原理。讀完去西側體育館試測。']
].map(([site,name,summary])=>{
  const [x,z]=site.world(0,2.5);
  return {id:site.id,name,kind:'urban',districtGroup:'學校與閱讀',x,z,summary,
    entry:site.pose(site.entrances[site.id]),observations:[],fallbackPoster:'city/'+site.id+'.svg'};
});
export const atCampus=(x,z)=>[school,library].find(s=>s.within(x,z,s.approach)||s.within(x,z,s.lane));

const north=Math.PI,west=-north/2,east=north/2;
function counter(id,x,z,yaw,w,depth,distance,pitch,ports,angle=0){
  return fixture(id,[x,.072,z,yaw],[-w/2,w/2,-depth/2,depth/2],{
    actions:{[id]:[-w/2-.25,w/2+.25,depth/2,distance+.55]},
    views:[[0,distance,angle,pitch]],ports
  });
}
export const board=counter('question',-3.67,6.56,north,4.13,.24,2.735,.031,
  {'teacher-board':[0,1.29,.174],'lesson-call':[1.86,.733,.15]});
export const balance=counter('classWeigh',3.32,4.548,north,2.48,1.077,2.245,-.203,
  {'class-balance':[.018,.907,0],'class-water':[-.662,.899,.02]});
export const airModel=counter('airFlow',5.59,1.908,west,1.838,.542,1.768,-.083,
  {'vent-handle':[0,.98,.27]});
export const reception=counter('bookReturn',-5.118,3.547,east,2.042,.904,1.902,-.252,
  {'return-slot':[.19,.758,.443],'librarian-call':[.552,1.056,.18]});
export const terminal=counter('bookQuery',-1.86,2.859,north,1.24,.872,1.383,-.156,
  {'catalogue':[0,1.288,.029]});
export const selfLoan=counter('scanLoan',-.816,.859,0,1.512,.808,1.86,-.235,
  {'reader-card':[.283,.92,.232],'scan-pad':[-.316,.929,.066]});
export const sunDesk=counter('libraryShade',4.234,.783,0,2.997,.893,1.66,-.018,
  {'reading-lamp':[-.607,1.253,.121]});
export const shelves=readingList.map(([code],i)=>
  counter('study'+code,-.627+2.46*i,5.248,north,2.328,.636,1.684,-.108,
    {['shelf-'+code]:[0,1.356,.348]}));
// The continuous projecting sill protects the three tilted fins on each side.
export const schoolSill={x:2.734,z:-.14,width:3.108,depth:.711};
export const desks=[-4.632,-2.704].flatMap(x=>[1.236,2.867].map(z=>[x,z]));
export const benches=[[-1.597,.748],[1.597,.748]];
// Equipment uses the existing anchors above. These spare wall positions
// are inert until a module is mounted. Only an occupied bay contributes
// a fixture, a solid footprint, a visit, and an indoor model.
export const schoolPlan=fitInterior([
  {id:'porch',name:'門廳',bounds:[-1.36,1.36,0,2.58],bays:[]},
  {id:'class',name:'教室',bounds:[-6,0,0,6.84],bays:[
    ['class-wall',-5.67,.072,4.13,east]
  ]},
  {id:'roof',name:'屋頂通風',bounds:[1.36,6,0,2.18],bays:[]},
  {id:'measure',name:'量測桌',bounds:[0,6,0,6.84],bays:[
    ['lab-wall',5.65,.072,4.567,west]
  ]}
],{},{lookAt:true});
export const libraryPlan=fitInterior([
  {id:'loans',name:'借還書區',bounds:[-6.19,-2.54,1.961,5.76],bays:[
    ['returns-wall',-2.978,.072,5.359,north]
  ]},
  {id:'scan',name:'自助借書',bounds:[-1.271,.328,0,2.736],bays:[]},
  {id:'collection',name:'館藏書架',bounds:[-2.54,6.19,2.994,5.76],bays:[]},
  {id:'reading',name:'閱覽席',bounds:[1.979,6.19,0,2.994],bays:[]},
  {id:'catalogue',name:'館藏查詢',bounds:[-6.19,1.979,0,3.03],bays:[
    ['entry-wall',-5.37,.072,.381,0]
  ]}
],{},{lookAt:true});
export const schoolEquipment=[board,balance,airModel,...schoolPlan.mounted.map(b=>b.frame)];
export const libraryEquipment=[reception,terminal,selfLoan,sunDesk,...shelves,...libraryPlan.mounted.map(b=>b.frame)];
// Solid footprints describe the same furniture as the near mesh, even
// while its optional module is loading. All views remain on the public floor.
const plans=new Map([
  [school,[schoolEquipment,[
    ...desks.map(([x,z])=>[x-.678,x+.678,z-.717,z+.347]),
    ...benches.map(([x,z])=>[x-.435,x+.435,z-.206,z+.206]),
    [-1.61,-.172,5.777,6.68],[-5.68,-4.31,5.164,5.99],
    [1.023,5.779,6.005,6.78],[2.092,4.56,4.982,5.481],
    [-.913,.913,2.342,2.559]
  ]]],
  [library,[libraryEquipment,[
    [-5.922,-4.043,5.016,5.638],[-5.918,-5.576,3.043,4.151],
    [5.527,5.942,2.351,4.794],[1.25,2.418,.413,1.493],
    [3.044,3.58,1.359,1.928],[4.89,5.441,1.359,1.928]
  ]]]
]);
export function campusBlocked(x,z){
  if(school.treeAt(x,z)||library.treeAt(x,z)||gym.treeAt(x,z))return true;
  for(const [s,[fixtures,rects]] of plans){
    if(!s.within(x,z,s.footprint,.745))continue;
    const [u,v]=s.local(x,z),[l,r,,d]=s.footprint;
    // Projecting piers and pivoting timber fins are outside the glass.
    if(s===school){
      const {x:offset,z:front,width,depth}=schoolSill;
      if(Math.abs(Math.abs(u)-offset)<width/2+.197&&Math.abs(v-front)<depth/2+.197)return true;
      if(Math.abs(u)>4.067&&Math.abs(u)<6.221&&v>-.728&&v<1.096)return true;
      if(Math.abs(u)>.827&&Math.abs(u)<1.469&&v>-.557&&v<.375)return true;
    }else{
      if(u> -2.783&&u<6.343&&v>-.707&&v<.22)return true;
      if(Math.abs(u)>6.143&&Math.abs(u)<6.622&&v>-.091&&v<5.82)return true;
    }
    if(!s.within(x,z,s.footprint,.197))continue;
    if(v<=.404)return u<s.door[0]+.214||u>s.door[1]-.214;
    if(u<l+.425||u>r-.425||v>d-.436)return true;
    if(fixtures.some(f=>f.within(u,v,f.footprint,.203)))return true;
    if(rects.some(([a,b,c,d])=>u>a-.198&&u<b+.198&&v>c-.198&&v<d+.198))return true;
  }
  return false;
}
