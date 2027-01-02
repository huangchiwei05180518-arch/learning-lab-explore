import {createTicket} from './rail-ticket.js';
import {railService} from './metro.js';
import {stationSite as site} from './architecture/sites.js';

// One longitudinal coordinate for the ties, swept curve, passenger eye,
// both rail heads, door openings, dispatch markers and alighting positions.
export const islandPlatforms=site.stops.map(([z,name,id])=>({id,z,name}));
const [hall,west,gym]=islandPlatforms;
hall.next=gym.id;
hall.choices=[gym.id,west.id];
export const waitZ=-4.93;
const {track,bend,radius}=site,turn=Math.PI/2;
const arcEnd=bend+turn*radius;
export function railFrame(distance,offset=0){
  if(distance<=bend)return [distance,track+offset,0];
  if(distance>=arcEnd)return [bend+radius+offset,track-radius-distance+arcEnd,turn];
  const t=(distance-bend)/radius;
  return [bend+(radius+offset)*Math.sin(t),track-radius+(radius+offset)*Math.cos(t),t];
}
const world=(across,along)=>site.world(...railFrame(along,-across-track));
export function railLanding(id){
  const stop=islandPlatforms.find(p=>p.id===id);
  const [u,v,theta]=railFrame(stop.z,waitZ-track);
  const [x,z]=site.world(u,v);
  return {x,z,yaw:site.heading+theta,pitch:-.078};
}
export function islandBoardingAt(x,z){
  const [u,v]=site.local(x,z);
  if(site.within(x,z,site.sportsPlatform)&&Math.abs(v-site.stopZ)<=1.64&&u<=site.railX+3.885)return gym;
  if(v<site.platform[2]||v> -4.06)return null;
  return [hall,west].find(p=>Math.abs(u-p.z)<=1.64)??null;
}
export function createIslandLine(){
  const line=railService({platforms:islandPlatforms,boardingAt:islandBoardingAt,
    trackX:-track,platformX:-waitZ,exitTurn:-turn,
    line:{heading:site.heading+turn,world,angle:d=>railFrame(d)[2]}});
  const act=line.act,ticket=createTicket(islandPlatforms);
  line.ticket=ticket;
  // Only successful boarding and alighting actions change this receipt.
  // Calling a train, looking at the platform and a map jump do not count.
  line.act=(x,z,y)=>{
    const stop=line.read(x,z,y);
    const pose=act(x,z,y);
    if(pose!==false){
      if(stop?.phase==='ready')ticket.board(stop.at);
      if(stop?.phase==='arrived')ticket.exit(stop.at);
    }
    return pose;
  };
  return line;
}
