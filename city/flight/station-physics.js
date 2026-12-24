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
