// Paint and checkpoints follow the public terminal, even after moving the site.
import {airfield} from './architecture/sites.js';
export const aviationRoute=[[-31,56.8],[-31,57.8],[-31,61.8],[-37.45,61.8],[-37.45,62.55]];
export function aviationCheckpoint(x,z){
 if(airfield.shifted)[x,z]=airfield.local(x,z);
 if(Math.hypot(x+37.45,z-62.49)<.52)return 'door';
 if(Math.hypot(x+31,z-57.8)<1)return 'waiting';
 return '';
}
export function drawAviationWalk({box}){
 const teal=0x127770, amber=0xc27a2e, white=0xf9f0cb;
 for(const [side,c] of [[1,teal],[-1,amber]]){
  box(c,-31-side*.29,.106,59.3,.16,.022,5.24);
  box(c,-34.24,.106,61.8+side*.25,6.48,.022,.14);
  box(c,-37.45-side*.25,.106,62.09,.15,.022,.90);
 }
 function arrow(cx,z,angle){
  const point=(x,Z)=>[cx+x*Math.cos(angle)+Z*Math.sin(angle),z-x*Math.sin(angle)+Z*Math.cos(angle)];
  function beam(x,Z,X,z2){
   const [a,d]=point(x,Z),[A,D]=point(X,z2);
   box(white,(a+A)/2,.129,(d+D)/2,Math.hypot(a-A,d-D),.021,.074,0,-Math.atan2(D-d,A-a),0);
  }
  beam(0,-.22,0,.12);beam(-.14,-.06,0,-.22);beam(0,-.22,.14,-.06);
 }
 arrow(-31.29,59.25,Math.PI);arrow(-30.71,60,0);
 arrow(-34.95,62.05,Math.PI/2);arrow(-34.18,61.55,-Math.PI/2);
 box(0x37675f,-31,.103,57.81,1.19,.022,.82);
 for(const x of [-31.48,-30.52])box(white,x,.125,57.81,.046,.02,.72);
 for(const x of [-37.76,-37.45,-37.14])box(amber,x,.121,62.55,.16,.021,.13);
 box(teal,-31.67,.106,57.70,.17,.02,.48);
 box(white,-31.67,.126,57.70,.075,.02,.34);
}
