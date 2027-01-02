// SI units. Positive is down, measured in each chamber's frame.
// delta a = a_ball - a_box, with identical external gravity at both.
export const gravityFields=[
  ['地球',9.8],['月球',1.62],['離地 400 km',9.8*(6371/6771)**2]
];
export function dropTest({field=0,gap=.6,push=0,free=1,mass=1,elapsed=0}={}){
  const [body,g]=gravityFields[field];
  const chamber=(acceleration,v,m)=>{
    // Rationalised positive root of h = v*t + a*t² / 2. No collision
    // if the two bodies share their acceleration and start at rest.
    const hit=acceleration||v?2*gap/(Math.sqrt(v*v+2*acceleration*gap)+v):Infinity;
    const t=Math.min(elapsed,hit);
    return {hit,down:elapsed>=hit?gap:v*t+.5*acceleration*t*t,weight:m*g};
  };
  const a=chamber(g,0,1),b=chamber(free?0:g,push,mass);
  const first=Math.abs(a.hit-b.hit)<1e-8?1:a.hit<b.hit?0:2;
  return {a,b,first,body,g,gap};
}

// A 90-minute demonstration clock. Parallel sunlight from the left,
// zero inclination to the light and an opaque spherical Earth.
export function horizonTest({height,minute}){
  const R=6371,angle=Math.acos(R/(R+height));
  const orbit=Math.PI+minute/90*2*Math.PI;
  const orbitRadius=49*(1+height/R);
  const x=orbitRadius*Math.cos(orbit),y=orbitRadius*Math.sin(orbit);
  return {angle,degrees:angle*180/Math.PI,distance:R*angle,orbitRadius,x,y,night:x>0&&Math.abs(y)<49};
}

export function sealTest({pressure,diameter}){
  const difference=pressure-101;
  return {difference,force:difference*1000*Math.PI*(diameter/2)**2};
}
export function filterTest({people,capacity}){
  // 1 kg of CO₂ per person per day is a classroom assumption.
  return {surplus:capacity-people,left:Math.max(0,people-capacity)};
}
export function energyTest({angle,load}){
  const generation=angle===90?0:8*Math.cos(angle*Math.PI/180);
  return {generation,balance:Math.round((generation-load)*1e6)/1e6};
}
