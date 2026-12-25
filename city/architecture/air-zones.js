import {fitInterior,roomAsset} from './interior-plan.js';

// Positions in the terminal's plan. The front desks and seats already have
// mounts in airport-landside. The two blank bays are held for later exhibits.
const f=.097,west=-Math.PI/2;
export const concourseZones=[
  {id:'check-in',name:'報到與託運',bounds:[-41.47,-33.42,63.37,69.38],
    bays:[['visitor-desk',-40.75,f,64.314,Math.PI/2]],
    via:[[-37.45,63.69],[-37.45,65.49],[-37.45,66.614],[-39.527,66.522],[-35.32,66.612],
      [-39.512,68.09],[-35.354,68.126],[-37.452,67.663]]},
  {id:'security',name:'安檢區',bounds:[-37.45,-33.42,69.38,72.435],
    bays:[['tray-belt',-34.187,f,70.994,west]],
    via:[[-35.414,69.366],[-35.68,70.157],[-35.983,71.274],[-35.983,72.448]]},
  {id:'departure',name:'候機與登機',bounds:[-37.45,-33.42,72.435,75.589],
    bays:[['gate-1',-34.782,f,74.422,west]],
    via:[[-35.982,73.417],[-36.532,74.322],[-37.434,74.433]]},
  {id:'arrival',name:'抵達與提領',bounds:[-41.47,-37.45,69.38,75.589],
    bays:[['claim-1',-39.808,f,71.497,0],['arrival-wall',-39.613,f,75.386,Math.PI]],
    via:[[-38.176,74.432],[-38.109,72.736],[-38.099,70.284],[-39.516,70.116],[-39.529,69.356]]}
];
// Split arrivals and departures. The waiting bay in the last segment
// connects the two routes for a visitor walking the full demonstration.
export const partitions=[
  [-41.742,-40.372,69.341,69.563],[-38.681,-36.247,69.341,69.563],
  [-34.534,-33.181,69.341,69.563],[-37.516,-37.362,69.535,73.498]
];
export const laneEdges=[-36.918,-35.047];
export const checkPlane=72.435;
const fittings=roomAsset('./air-fittings.js');
export const airStations={
  'tray-belt':{
    caption:'送托盤過安檢',note:'人走過安檢門，隨身物品放在托盤上通過檢查。',
    action:['airTray','送出隨身物品','取回托盤'],
    body:[-1.118,1.118,-.512,.472],view:[.038,1.913,-.059,-.123],reach:[-1.08,1.08,.472,2.31],
    ports:{tray:[-.736,.775,.025]},load:()=>fittings().then(m=>m.trayBelt)
  },
  'gate-1':{
    caption:'到登機口核票',note:'先對班號 IS 17，票上的 3A 才是座位。',
    action:['airGate','掃描示範票','收回示範票'],
    body:[-.921,.891,-.399,.371],passage:.824,view:[0,1.984,0,.031],reach:[-1.014,.922,.558,2.312],
    ports:{reader:[-.626,1.124,.104]},load:()=>fittings().then(m=>m.gateReader)
  },
  'claim-1':{
    caption:'轉到抵達區找行李',note:'看轉盤上方的班號，再核對箱子上的行李標籤。',
    action:['airClaim','領回橘色行李','送回轉盤'],
    body:[-1.214,1.214,-.629,1.022],view:[.168,2.358,-.073,-.101],reach:[-1.309,1.309,1.061,2.56],
    ports:{baggage:[.185,.65,.813]},load:()=>fittings().then(m=>m.claimBelt)
  }
};
export const airPlan=fitInterior(concourseZones,airStations);
