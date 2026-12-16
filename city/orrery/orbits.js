// Sun-centred, right-handed ecliptic J2000, in AU. No observer location,
// browser timezone, visual exaggeration or light-time correction here.
import {AstroTime,HelioState,MassProduct,RotationAxis,Rotation_EQJ_ECL,PlanetOrbitalPeriod}
  from '../../vendor/astronomy-sky-2.1.19.js';
export const AU=149597870.7,DAY=86400000,RAD=Math.PI/180;
export const FIRST=Date.UTC(2000,0),LAST=Date.UTC(2100,0)-60000;
// Equatorial radii in km from JPL Planetary Physical Parameters. Solar
// radius is the IAU 2015 nominal value. Only the last two columns concern
// the enlarged view. The Sun has no orbit around itself.
const rows=[
  ['Sun','太陽',695700,'#ffcc6e',0,.088],
  ['Mercury','水星',2440.53,'#cdc3ae',.172,.026],
  ['Venus','金星',6051.8,'#f5c182',.272,.038],
  ['Earth','地球',6378.1366,'#63d8f6',.378,.041],
  ['Mars','火星',3396.19,'#fe9161',.486,.032],
  ['Jupiter','木星',71492,'#ffd5ae',.637,.071],
  ['Saturn','土星',60268,'#f5d184',.809,.058],
  ['Uranus','天王星',25559,'#83efe9',.96,.046],
  ['Neptune','海王星',24764,'#89b4ff',1.092,.044]
];
export const worlds=rows.map(([key,name,km,color,track,size])=>({
  key,id:key.toLowerCase(),name,km,color,track,size,
  period:track?PlanetOrbitalPeriod(key):0,
  retrograde:key==='Uranus'||key==='Venus'
}));
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const mul=([x,y,z],k)=>[x*k,y*k,z*k];
export const unit=v=>mul(v,1/Math.hypot(...v));
export const combine=(u,x,v,y)=>[u[0]*x+v[0]*y,u[1]*x+v[1]*y,u[2]*x+v[2]*y];
const eq=Rotation_EQJ_ECL().rot;
const ecliptic=(x,y,z)=>[0,1,2].map(i=>eq[0][i]*x+eq[1][i]*y+eq[2][i]*z);
const eclipticPole=[0,0,1];

function instant(body,time){
  const a=RotationAxis(body.key,time);
  // IAU reports a pole north of the invariable plane. Obliquity uses the
  // angular momentum (right hand) pole, reversed for two retrograde spins.
  const north=ecliptic(a.north.x,a.north.y,a.north.z);
  const pole=body.retrograde?mul(north,-1):north;
  const spin=a.spin%360*RAD;
  const p=HelioState(body.key,time);
  const pos=ecliptic(p.x,p.y,p.z);
  let normal=eclipticPole,orbit,scale=1;
  const distance=Math.hypot(...pos);
  if(body.track){
    const velocity=ecliptic(p.vx,p.vy,p.vz);
    const momentum=cross(pos,velocity);
    normal=unit(momentum);
    const mu=MassProduct('Sun')+MassProduct(body.key);
    // The instantaneous osculating ellipse passes through the current
    // ephemeris position. Never integrate motion along this illustration.
    const x=unit(pos),y=cross(normal,x),q=dot(momentum,momentum)/mu;
    const ecc=combine(cross(velocity,momentum),1/mu,x,-1);
    const ex=dot(ecc,x),ey=dot(ecc,y);
    const semi=q/(1-ex*ex-ey*ey);
    orbit={x,y,q,ex,ey,semi};
    scale=body.track/semi;
  }
  const tilt=Math.acos(Math.max(-1,Math.min(1,dot(pole,normal))))/RAD;
  // Textures are illustrative. Only rotation rate, axis and spin direction
  // are meaningful here, not the exact surface longitude of a feature.
  const x0=unit(cross(eclipticPole,north));
  const z0=cross(x0,north);
  const x=combine(x0,Math.cos(spin),z0,-Math.sin(spin));
  const basis=[x,north,cross(x,north)];
  return {...body,pos,distance,normal,pole,basis,spin,orbit,scale,tilt};
}
export function ephemeris(epoch){
  if(!Number.isFinite(epoch)||epoch<FIRST||epoch>LAST)throw RangeError('UTC 2000–2099');
  const time=new AstroTime(new Date(epoch));
  return worlds.map(body=>instant(body,time));
}
export function onOrbit({x,y,q,ex,ey},c,s){
  const r=q/(1+ex*c+ey*s);
  return combine(x,c*r,y,s*r);
}
export function dimensions(p,trueScale){
  return {scale:trueScale?1:p.scale,radius:trueScale?p.km/AU:p.size};
}
export function timeValue(epoch){return new Date(epoch).toISOString().slice(0,16)}
export function parseTime(raw){
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(raw))return null;
  const epoch=Date.parse(raw+':00Z');
  return epoch>=FIRST&&epoch<=LAST&&timeValue(epoch)===raw?epoch:null;
}
