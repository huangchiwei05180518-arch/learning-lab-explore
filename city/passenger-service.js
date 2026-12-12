// Small open-sided public waiting shelter. The original ground, marked aisle,
// pier slope and any water/service routes remain separate.
import {walkingHeight} from './terrain.js?v=city-seabed-2';
export const servicePlan=Object.freeze({west:93.10,east:95.43,z:60.3,half:1.84,top:2.91,clearHalf:1.05});
const p=servicePlan,cx=(p.west+p.east)/2;
export function serviceAt(x,z){return x>=p.west&&x<=p.east&&Math.abs(z-p.z)<=1.17;}
const pillars=[93.33,95.22].flatMap(x=>[-1.53,1.53].map(dz=>[x,p.z+dz]));
const benches=[-1.43,1.43].map(dz=>[cx,p.z+dz]);
export function serviceObstacle(x,z){
 return pillars.some(([X,Z])=>Math.abs(x-X)<.18&&Math.abs(z-Z)<.18)
  || benches.some(([X,Z])=>Math.abs(x-X)<.67&&Math.abs(z-Z)<.25);
}
export function buildPassengerService({box}){
 const steel=0x425d62, teal=0x28736e, honey=0xdbab66, warm=0xf2ddaf;
 box(steel,cx,p.top-.09,p.z,p.east-p.west,.18,p.half*2);
 box(teal,cx,p.top+.01,p.z,p.east-p.west-.10,.045,p.half*2-.11);
 for(const [x,z] of pillars){
   const floor=walkingHeight(x,z), underside=p.top-.18;
   box(steel,x,(floor+underside)/2,z,.14,underside-floor,.14);
   box(warm,x,floor+.035,z,.22,.07,.22);
 }
 for(const [x,z] of benches){
   const floor=walkingHeight(x,z);
   box(honey,x,floor+.45,z,1.14,.11,.32);
   for(const a of [-.45,.45])box(steel,x+a,floor+.235,z,.08,.40,.27);
 }
 // High header does not cross the walking volume. Its repeated tones follow the
 // existing green-to-pier / amber-to-city painted marks without new controls.
 box(teal,p.west+.13,2.53,p.z-.53,.15,.32,.66);
 box(honey,p.east-.13,2.53,p.z+.53,.15,.32,.66);
}
