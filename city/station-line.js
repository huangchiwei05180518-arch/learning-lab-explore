import {twoStopRail} from './metro.js';
import {stationSite as site} from './architecture/sites.js';

// Use the metro's longitudinal frame for the east-west line. The shared
// coordinates also drive the independent rolling stock and door marks.
export const islandPlatforms=site.stops.map(([z,name],i)=>({id:i?'isle-west':'isle-hall',z,name}));
export const waitZ=-4.93;
export function islandBoardingAt(x,z){
  const [u,v]=site.local(x,z);
  if(v<site.platform[2]||v> -4.06)return null;
  return islandPlatforms.find(p=>Math.abs(u-p.z)<=1.64)??null;
}
export function createIslandLine(){
  return twoStopRail({platforms:islandPlatforms,boardingAt:islandBoardingAt,
    trackX:-site.track,platformX:-waitZ,exitTurn:-Math.PI/2,
    line:{heading:site.heading+Math.PI/2,world:(across,along)=>site.world(along,-across)}});
}
