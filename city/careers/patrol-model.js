// Fictional weighted graph. Labels, stop positions and costs belong to
// the tabletop exercise, never to street navigation or police operations.
export const stops=[
  ['警察局',180,263],['圖書館',48,152],['學校',180,41],
  ['市場',312,152],['公園',180,152]
];
export const budget=7;
export function patrol(detour=false){
  const roads=[[0,1,detour?2:1],[1,2,2],[2,3,2],[3,0,detour?1:2],
    [0,4,1],[1,4,1],[2,4,detour?0:1],[3,4,1]];
  return {roads,detour,at:0,remaining:budget,path:[0],visits:0,phase:'play'};
}
export function price(s,to){
  const link=s.roads.find(([a,b])=>(a===s.at&&b===to)||(b===s.at&&a===to));
  return link?.[2]||0;
}
export function travel(s,to){
  const cost=price(s,to);
  if(s.phase!=='play'||!cost||cost>s.remaining)return s;
  const visits=s.visits+Number(to!==0&&!s.path.includes(to));
  const remaining=s.remaining-cost;
  // A closed shortcut can leave steps over but no affordable way out.
  const canLeave=s.roads.some(([a,b,n])=>(to===a||to===b)&&n&&n<=remaining);
  const phase=to===0&&visits===stops.length-1?'won':canLeave?'play':'miss';
  return {...s,at:to,remaining,path:[...s.path,to],visits,phase};
}
