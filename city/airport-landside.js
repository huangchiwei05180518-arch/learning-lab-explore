// Original public waiting room within the existing fictional shell; no secure or airside access.
export const landsidePlan=Object.freeze({cx:-37.45,left:-42.2,right:-32.75,front:62.80,doorZ:63.2,doorHalf:.84,rear:69.40});
const p=landsidePlan;
export const landsideIndoor=(x,z)=>x>-41.47&&x<-33.42&&z>63.37&&z<p.rear;
export function landsideDecision(x,z){
 if(x<=p.left||x>=p.right||z<=p.front||z>=70.0)return null;
 if(z<=63.37)return Math.abs(x-p.cx)<p.doorHalf;
 if(!landsideIndoor(x,z))return false;
 if(Math.abs(x-p.cx)>1.65&&Math.abs(x-p.cx)<3.55&&z>=65.48&&z<=66.32)return false;
 return true;
}
export function buildAirportLandside(b){
 const frame=0x34454c,floor=0xc4c6b6,clear=0x8cb7bb,ink=0x364d54,teal=0x36746d,amber=0xe3ae5b;
 const center=-6.45, north=-1.8;
 b.box(floor,center,.02,1.41,8.48,.056,6.35);
 b.box(floor,center,.056,-2.02,1.84,.035,.68);
 // Two fixed panel wings preserve the old frontage without spanning the centre aperture.
 for(const side of [-1,1]){
   const dx=side*2.62;
   b.box(clear,center+dx,1.55,north,3.30,2.38,.12);
   b.box(frame,center+dx,.19,north,3.32,.28,.12);
   for(const fx of [1.00,2.46,4.20])b.box(frame,center+side*fx,1.49,north-.055,.08,2.64,.15);
   b.box(frame,center+side*4.18,1.57,1.37,.16,3.15,6.18);
 }
 b.box(frame,center,2.69,north,8.52,.20,.12);
 b.box(teal,center,2.69,-2.10,8.63,.22,.60);
 b.box(frame,center,1.57,4.55,8.45,3.14,.16);
 // Small land-side seating bays with a visible, unobstructed centre aisle.
 for(const side of [-1,1]){
   const xx=center+side*2.6;
   b.box(ink,xx,.48,1.0,1.65,.18,.62);
   b.box(teal,xx,.73,1.26,1.65,.42,.13);
   for(const t of [-.62,.62])b.box(frame,xx+t,.24,1.0,.055,.34,.45);
 }
 b.box(teal,center-.24,.051,.03,.08,.018,3.54);
 b.box(amber,center+.24,.051,.03,.08,.018,3.54);
 b.box(amber,center+.24,.053,-1.54,.39,.02,.09);
 b.box(teal,center-.24,.053,1.75,.39,.02,.09);
 b.box(clear,center,1.90,4.44,2.42,.54,.04);
}
