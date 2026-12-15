import {busLine as site} from './architecture/sites.js';
// Original open-sided public rest shelter on the fictional city's already
// walkable forecourt. It is not part of the station hall or any service.
export const forecourtRest=Object.freeze({x:-48.8,z:49.62,left:-51.18,right:-46.42,north:48.05,south:51.18,floor:.0685});
const p=forecourtRest;
const inside=(x,z,b,m=0)=>x>=b.x-b.w/2-m&&x<=b.x+b.w/2+m&&z>=b.z-b.d/2-m&&z<=b.z+b.d/2+m;
const piece=(x,z,w,d)=>Object.freeze({x,z,w,d});
const posts=[48.26,50.94].flatMap(z=>[-50.9,-46.72].map(x=>piece(x,z,.16,.16)));
const bench=piece(p.x,50.54,3.16,.55), rear=piece(p.x,50.78,3.16,.12);
export const forecourtSolids=Object.freeze([...posts,bench,rear,piece(p.x,50.921,4.038,.095)]);
export function forecourtRestBlocked(x,z){[x,z]=site.local(x,z);return forecourtSolids.some(part=>inside(x,z,part,.10));}
export function forecourtRestCovered(x,z){[x,z]=site.local(x,z);return x>=p.left&&x<=p.right&&z>=p.north&&z<=p.south;}
export function forecourtRestAt(x,z){
  if(forecourtRestCovered(x,z)&&!forecourtRestBlocked(x,z))return 'inside';
  [x,z]=site.local(x,z);
  if(Math.abs(x-p.x)<=.90&&z>=43.28&&z<p.north)return 'approach';
  return '';
}
const texts=Object.freeze({
  approach:'教學接駁在東側橘色地標。休息棚走淺色短線，往虛構捷運仍跟紫箭頭。',
  inside:'站前休息區可歇腳，沒有公車或發車服務。從棚前沿原路回站前橫道。'
});
export const forecourtRestNote=stage=>texts[stage]??'';

export const forecourtColors=Object.freeze({roof:0x557c88, frame:0x354951, fascia:0xdeb885, seat:0x986748, cue:0xffe9c2});
export function buildForecourtRest(b){
 const {roof,frame,fascia,seat,cue}=forecourtColors,{x,z,floor}=p;
 // No floor or additional streets: the old paved forecourt remains underfoot.
 b.box(roof,x,2.29,z,4.76,.15,3.13);
 for(const side of [-1,1])b.box(fascia,x,2.15,z+side*1.51,4.68,.13,.12);
 for(const {x,z,w,d} of posts)b.box(frame,x,1.13+floor,z,w,2.26,d);
 b.box(seat,bench.x,.48+floor,bench.z,bench.w,.115,bench.d);
 b.box(seat,rear.x,.69+floor,rear.z,rear.w,.27,rear.d);
 for(const offset of [-1.32,0,1.32])b.box(frame,x+offset,.255+floor,bench.z,.085,.35,.40);
 // Simple seat pictogram under the front fascia, not a timetable or vehicle sign.
 b.box(frame,x,2.03,p.north+.09,.64,.27,.065);
 b.box(cue,x,2.04,p.north+.049,.34,.035,.02);
 b.box(cue,x,2.115,p.north+.049,.34,.027,.02);
 for(const a of [-.14,.14])b.box(cue,x+a,1.993,p.north+.049,.027,.085,.02);
 buildForecourtMarks(b);
}
export function buildForecourtMarks({box}){
 for(const z of [44.73,45.57,46.41,47.25])box(forecourtColors.cue,p.x,.0805,z,.16,.012,.35);
}
