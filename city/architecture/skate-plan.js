import {gym} from './sites.js';

// Course metres start at the board and run along the gym facade. The
// entrance, skating camera and collision test share this one transform.
export const course={
  origin:[6.26,34.89],half:2.69,aperture:.98,clearance:.73,
  gates:[[6.6,-1.04],[13.36,1.03],[20.36,-1.04]],
  grove:[3.9,12.94,21.13,29.66],benches:[8.52,17.05,25.36],
  stop:[25.14,29.46],length:31.12
};
export const skatePoint=(s,x=0)=>[
  course.origin[0]+s/gym.scale,course.origin[1]+x/gym.scale
];
export const skateWorld=(s,x=0)=>gym.world(...skatePoint(s,x));
export function onTrack(x,z){
  const [a,b]=gym.local(x,z);
  return [(a-course.origin[0])*gym.scale,(b-course.origin[1])*gym.scale];
}
export const skateWalk=gym.route({
  id:'skate-apron',stops:[['往滑板練習道',...skatePoint(-2.59),-Math.PI/2,-.167]],
  via:[[1.91,37.64],[3.73,36.42]],near:()=>true
});
export function boardInReach(p){
  if(p.flying||p.elevation||p.room||p.mode!=='walk')return false;
  const [s,x]=onTrack(p.x,p.z);
  return s>=-3.6&&s<=1.32&&Math.abs(x)<=1.66;
}
// Low painted chevrons and the board are traversable. Only solid gate
// feet, the sign frame and the shelter behind the finish impede walkers.
export function skateBlocked(x,z){
  const [s,u]=onTrack(x,z);
  if(s< -1.41||s>course.length+.69||Math.abs(u)>5.12)return false;
  if(u>3){
    return Math.abs(u-4.27)<.75&&course.grove.some(a=>Math.abs(a-s)<.72)||
      Math.abs(u-4.05)<.79&&course.benches.some(a=>Math.abs(a-s)<1.65);
  }
  if(Math.abs(s+.73)<.39&&Math.abs(u+2.42)<.98)return true;
  if(Math.abs(s-course.length)<.42&&Math.abs(u)<2.77)return true;
  return course.gates.some(([at,dx])=>Math.abs(s-at)<.289&&Math.abs(Math.abs(u-dx)-course.aperture)<.292);
}
