// Keep the original public module path with the existing experiment.
// All dates are instants, all coordinates are geographic. There is no
// assumed browser timezone, GPS position, DST rule or "home" latitude.
import {
  AstroTime,Body,Constellation,Equator,Horizon,Illumination,MoonPhase,Observer,Rotation_EQJ_HOR
} from '../vendor/astronomy-sky-2.1.19.js';
import {RAD,skyVector,turn} from './sky-frame.js';
export {skyVector};

export const locations=[
  {id:'north',name:'北極',latitude:90,longitude:0},
  {id:'iceland',name:'冰島',city:'雷克雅維克',latitude:64.15,longitude:-21.94},
  {id:'greenwich',name:'格林威治',latitude:51.48,longitude:0},
  {id:'equator',name:'赤道',latitude:0,longitude:0},
  {id:'sydney',name:'雪梨',latitude:-33.87,longitude:151.21},
  {id:'ushuaia',name:'烏蘇懷亞',latitude:-54.80,longitude:-68.30},
  {id:'south',name:'南極',latitude:-90,longitude:0}
];
export const equator=locations.find(item=>item.id==='equator');
export const HOUR=3_600_000,DAY=24*HOUR;
export const FIRST_TIME='2000-01-01T00:00',LAST_TIME='2099-12-31T23:59';
const MAS=RAD/3_600_000;
const MOON_RADIUS_AU=1737.4/149597870.7;
export const namedStars={
  Polaris:[5022,'北極星'],Sirius:[5069,'天狼星'],Canopus:[5068,'老人星'],Arcturus:[5067,'大角星'],
  Vega:[5065,'織女星'],Capella:[5064,'五車二'],Rigel:[5063,'參宿七'],Betelgeuse:[5061,'參宿四'],
  Altair:[5058,'牛郎星'],Antares:[5053,'心宿二'],Deneb:[5050,'天津四'],Aldebaran:[5056,'畢宿五'],
  Spica:[5054,'角宿一'],Fomalhaut:[5051,'北落師門'],Regulus:[5047,'軒轅十四'],Pollux:[5052,'北河三'],
  Acrux:[5057,'十字架二'],Gacrux:[5044,'十字架一'],'Rigil Kentaurus':[5066,'南門二'],Achernar:[5060,'水委一']
};
export const nakedEyePlanets=[
  [Body.Mercury,'水星'],[Body.Venus,'金星'],[Body.Mars,'火星'],
  [Body.Jupiter,'木星'],[Body.Saturn,'土星']
];

export const utcInputValue=date=>date.toISOString().slice(0,16);
export function parseUTC(value){
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)||value<FIRST_TIME||value>LAST_TIME)return null;
  const time=new Date(value+':00Z');
  return Number.isFinite(+time)&&utcInputValue(time)===value?time:null;
}

// Great-circle directions for the HYG epoch, with tangent velocities.
// Reuse the same buffers during a slider drag. No catalogue is on the
// ground renderer or in a save game.
function star(ra,dec,mag,pmra,pmdec){
  const p=ra*RAD,d=dec*RAD,c=Math.cos(p),s=Math.sin(p),h=Math.cos(d),z=Math.sin(d);
  return {mag,x:h*c,y:h*s,z,
    dx:(-pmra*s-pmdec*z*c)*MAS,dy:(pmra*c-pmdec*z*s)*MAS,dz:pmdec*h*MAS,
    vector:[0,0,0],id:'',label:''};
}
// Keep the source catalogue row IDs stable across both levels of detail.
// Bright rows form the tail of the source in their original order.
export const rowAt=(stars,index)=>stars.at(index-5070);
function identify(stars){
  for(const [id,[index,label]] of Object.entries(namedStars)){
    const s=rowAt(stars,index);s.id=id;s.label=label;
  }
  return stars;
}
export function prepareStars(rows){
  if(!Array.isArray(rows)||rows.length!==5070)throw new Error('Unexpected HYG catalogue');
  return identify(rows.map(item=>star(...item)));
}
export function decodeStars(data,faint=false){
  const count=faint?3231:1839,low=faint?511:-150,high=faint?600:510;
  const b=new DataView(data);
  if(b.getUint32(0)!==0x48594734||b.getUint8(4)!==49||b.getUint8(5)!==2||
     b.getUint16(6,true)!==count)throw new Error('Unknown HYG display asset');
  let pos=(9+high-low)*8;
  function take(bits){
    let n=0;
    for(let j=0;j<bits;j++,pos++)n=(n<<1)|((b.getUint8(pos>>3)>>(7-pos%8))&1);
    return n;
  }
  function rate(){
    let bits=3;
    while(!take(1))if(++bits>11)throw new Error('Invalid HYG motion');
    const n=(1<<bits)+take(bits)-8;
    if(n>2047)throw new Error('Invalid HYG motion');
    return ((n>>1)^-(n&1))*5;
  }
  const out=[],mask=0x1fffff;
  for(let mag=high;mag>=low;mag--){
    for(let n=b.getUint8(mag-low+8);n>0;n--)
      out.push(star(take(21)*360/mask,take(21)*180/mask-90,mag/100,rate(),rate()));
  }
  if(out.length!==count||Math.ceil(pos/8)!==b.byteLength)throw new Error('Incomplete HYG display asset');
  return faint?out:identify(out);
}

// EQJ -> HOR returns North, WEST, Up. Invert Y exactly once. The inverse
// (for picking constellations) is the transpose, with that same sign.
function rotateStars(stars,rot,years){
  const [a,b,c]=rot;
  for(const s of stars){
    const x=s.x+years*s.dx,y=s.y+years*s.dy,z=s.z+years*s.dz;
    const norm=1/Math.sqrt(x*x+y*y+z*z);
    s.vector[0]=(a[0]*x+b[0]*y+c[0]*z)*norm;
    s.vector[1]=-(a[1]*x+b[1]*y+c[1]*z)*norm;
    s.vector[2]=(a[2]*x+b[2]*y+c[2]*z)*norm;
    if(s.label)Object.assign(s,horizontal(s.vector));
  }
}
export function horizontal([n,e,u]){
  return {azimuth:turn(Math.atan2(e,n)/RAD),altitude:Math.atan2(u,Math.hypot(n,e))/RAD};
}
export function regionAt(rot,[n,e,u]){
  const [x,y,z]=rot.map(a=>a[0]*n-a[1]*e+a[2]*u);
  return Constellation(turn(Math.atan2(y,x)/RAD)/15,Math.atan2(z,Math.hypot(x,y))/RAD).symbol;
}

// A geometric horizon is intentional. Use the same horizon for the disk,
// readouts, stars, poles and the meridian. No atmospheric refraction.
function solarBody(id,label,time,observer){
  const eq=Equator(id,time,observer,true,true);
  const {azimuth,altitude}=Horizon(time,observer,eq.ra,eq.dec);
  return {id,label,azimuth:turn(azimuth),altitude,vector:skyVector(azimuth,altitude),distance:eq.dist};
}
export function observerAt({latitude,longitude,elevationMeters=0}){
  if(!Number.isFinite(latitude)||Math.abs(latitude)>90||!Number.isFinite(longitude)||Math.abs(longitude)>180)
    throw new RangeError('Invalid observation site');
  if(!Number.isFinite(elevationMeters))throw new RangeError('Invalid observer height');
  return new Observer(latitude,longitude,elevationMeters);
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function calculateSky(date,stars=[],location=equator,includePlanets=true){
  const observer=observerAt(location),time=new AstroTime(date);
  const rotation=Rotation_EQJ_HOR(time,observer).rot;
  rotateStars(stars,rotation,time.tt/365.25);
  const sun=solarBody(Body.Sun,'太陽',time,observer),moon=solarBody(Body.Moon,'月亮',time,observer);
  const planets=includePlanets?nakedEyePlanets.map(([id,label])=>({
    ...solarBody(id,label,time,observer),mag:Illumination(id,time).mag,planet:true
  })):[];
  return {sun,moon,rotation,planets,skyStars:stars,
    sunlit:Illumination(Body.Moon,time).phase_fraction,phase:MoonPhase(time),
    angularRadius:Math.asin(MOON_RADIUS_AU/moon.distance)/RAD,
    nearSun:sun.altitude> -3&&dot(moon.vector,sun.vector)>Math.cos(7*RAD)};
}

// Only move the clock when asked. Polar day and the end of the supported
// range are valid "no result" outcomes. Use a bounded 30 min sample, not
// a predicted rise or set time.
export function nextMoonView(date,location){
  const observer=observerAt(location);
  const end=Math.min(+date+7*DAY,+parseUTC(LAST_TIME));
  for(let m=+date+HOUR/2;m<=end;m+=HOUR/2){
    const time=new AstroTime(new Date(m));
    if(solarBody(Body.Sun,'',time,observer).altitude< -6&&
       solarBody(Body.Moon,'',time,observer).altitude>5&&Illumination(Body.Moon,time).phase_fraction>.02)
      return new Date(m);
  }
  return null;
}

// Stereographic projection preserves local angles and circles (lunar
// limb, horizon). All overlays use this same view, including the compass.
export function skyProjection(azimuth,altitude,fov,width,height){
  const forward=skyVector(azimuth,altitude);
  const right=skyVector(azimuth+90,0);
  const up=skyVector(azimuth,altitude+90);
  const cx=width/2,cy=height/2,f=Math.min(cx,cy)/Math.tan(fov*RAD/4);
  return {
    forward,cx,cy,f,altitude,
    horizon:cy+f*Math.tan(altitude*RAD/2),
    project(vector){
      const depth=dot(vector,forward);
      if(depth<=-.998)return null;
      const scale=f/(1+depth);
      return {x:cx+scale*dot(vector,right),y:cy-scale*dot(vector,up),depth};
    },
    radius(degrees,depth){return f*degrees*RAD/(1+depth);}
  };
}

export function moonSunwardAngle(moon,sun,projection,point){
  const lift=dot(moon,sun);
  const toward=moon.map((v,i)=>v+.0001*(sun[i]-lift*v));
  const edge=projection.project(toward);
  return edge?Math.atan2(edge.y-point.y,edge.x-point.x):0;
}
