import {
  AstroTime, Body, Equator, Horizon, HorizonFromVector, Illumination, MoonPhase,
  Observer, RotateVector, Rotation_EQJ_HOR, Vector
} from '../vendor/astronomy-engine-2.1.19.js';

export const TAICHUNG = new Observer(24.12, 120.68, 50);
export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
export const FIRST_TIME = '2000-01-01T00:00';
export const LAST_TIME = '2099-12-31T23:59';
const RAD = Math.PI / 180;
const MAS = RAD / 3_600_000;
const MOON_RADIUS_AU = 1737.4 / 149597870.7;

export const namedStars = {
  Sirius:'天狼星', Canopus:'老人星', Arcturus:'大角星', Vega:'織女星',
  Capella:'五車二', Rigel:'參宿七', Betelgeuse:'參宿四', Altair:'牛郎星',
  Antares:'心宿二', Polaris:'北極星', Deneb:'天津四', Aldebaran:'畢宿五',
  Spica:'角宿一', Fomalhaut:'北落師門', Regulus:'軒轅十四', Pollux:'北河三'
};
export const nakedEyePlanets = [
  [Body.Mercury, '水星'], [Body.Venus, '金星'], [Body.Mars, '火星'],
  [Body.Jupiter, '木星'], [Body.Saturn, '土星']
];

export function taiwanInputValue(time) {
  return new Date(time.getTime() + 8 * HOUR).toISOString().slice(0, 16);
}

export function parseTaiwanTime(value) {
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value) || value<FIRST_TIME || value>LAST_TIME)return null;
  const time = new Date(value + ':00+08:00');
  return Number.isFinite(+time) && taiwanInputValue(time) === value ? time : null;
}

// Vectors are ordered north, east, up. Angles are measured from north towards east.
export function skyVector(azimuth, altitude) {
  const az = azimuth * RAD, alt = altitude * RAD, h = Math.cos(alt);
  return [h * Math.cos(az), h * Math.sin(az), Math.sin(alt)];
}

export function prepareStars(records) {
  return records.map(([ra, dec, mag, pmra, pmdec, name]) => {
    const p = ra * RAD, d = dec * RAD;
    const cosP = Math.cos(p), sinP = Math.sin(p), cosD = Math.cos(d), sinD = Math.sin(d);
    return {
      id:name, label:namedStars[name], mag,
      position:[cosD*cosP, cosD*sinP, sinD],
      motion:[
        (-pmra*sinP - pmdec*sinD*cosP) * MAS,
        (pmra*cosP - pmdec*sinD*sinP) * MAS,
        pmdec*cosD * MAS
      ]
    };
  });
}

function solarBody(id, label, time, observer) {
  const eq = Equator(id, time, observer, true, true);
  const {azimuth, altitude} = Horizon(time, observer, eq.ra, eq.dec, 'normal');
  return {id, label, azimuth, altitude, vector:skyVector(azimuth, altitude), distance:eq.dist};
}

export function calculateSky(date, stars=[], observer=TAICHUNG) {
  const time = new AstroTime(date), rotation = Rotation_EQJ_HOR(time, observer);
  const years = time.tt / 365.25;
  const skyStars = stars.map(({id,label,mag,position,motion}) => {
    const [x,y,z] = position.map((v,i) => v + motion[i]*years);
    const horizontal = HorizonFromVector(RotateVector(rotation, new Vector(x,y,z,time)), 'normal');
    return {id,label,mag,azimuth:horizontal.lon,altitude:horizontal.lat,vector:skyVector(horizontal.lon,horizontal.lat)};
  });
  const sun = solarBody(Body.Sun,'太陽',time,observer), moon = solarBody(Body.Moon,'月亮',time,observer);
  const targets = nakedEyePlanets.map(([id,label]) => ({
    ...solarBody(id,label,time,observer), mag:Illumination(id,time).mag, planet:true
  }));
  return {
    sun, moon, sunlit:Illumination(Body.Moon,time).phase_fraction, phase:MoonPhase(time),
    angularRadius:Math.asin(MOON_RADIUS_AU/moon.distance)/RAD,
    nearSun:sun.altitude> -3 && dot(moon.vector,sun.vector)>Math.cos(7*RAD),
    skyStars, planets:targets
  };
}

const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

export function skyProjection(azimuth, altitude, fov, width, height) {
  const forward = skyVector(azimuth, altitude);
  const right = skyVector(azimuth+90, 0);
  const up = skyVector(azimuth, altitude+90);
  const focal = (Math.min(width,height)/2) / Math.tan(fov*RAD/2);
  return {
    horizon:height/2 + focal*Math.tan(altitude*RAD),
    project(vector) {
      const depth = dot(vector,forward);
      if(depth<=.01)return null;
      return {x:width/2+focal*dot(vector,right)/depth,y:height/2-focal*dot(vector,up)/depth,depth};
    },
    radius(degrees,depth) { return focal * Math.tan(degrees*RAD) / depth; }
  };
}

export function moonSunwardAngle(moon, sun, projection, point) {
  const lift = dot(moon,sun);
  const toward = moon.map((coordinate, i) => coordinate+.01*(sun[i]-lift*coordinate));
  const edge = projection.project(toward);
  return edge ? Math.atan2(edge.y-point.y,edge.x-point.x) : 0;
}
