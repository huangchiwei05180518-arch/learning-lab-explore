// Both entrances look north onto the shopping street. All calculations use
// the building's plan so a turn of the street turns the door and stations.
import {teachingAccess} from './teaching-wing.js';
import {contains} from './mall-plan.js';

export function galleryPlan(site){
  const [left,right,front,back]=site.footprint;
  const x=(left+right)/2,doorHalf=site.door[1]-x;
  const [a,b]=site.approach;
  return Object.freeze({left,right,front,back,x,doorHalf,wall:.18,centerZ:(front+back)/2,
    approachFrom:site.approach[2],approachHalf:(b-a)/2,observationZ:front+2.05});
}

export function galleryAccess(site,obstacle){
  const [l,r,n,f]=site.footprint,[a,b]=site.door;
  return function decision(x,z){
    if(site.extension){
      const answer=teachingAccess(site.extension,...site.local(x,z));
      if(answer!==null)return answer;
    }
    if(!site.within(x,z,site.approach,.088))return null;
    const [u,v]=site.local(x,z);
    if(v<n-.126)return contains(u,v,site.approach)?true:null;
    if(v<=n+.14)return u>a+.103&&u<b-.103;
    if(v>=f-.256||u<=l+.264||u>=r-.264)return false;
    return !obstacle(u,v);
  };
}

export function galleryRoom(site){
  const [id]=Object.keys(site.entrances);
  const [cx,cz]=site.world(site.origin[0],(site.front+site.back)/2);
  return {
    id,kind:'urban',districtGroup:'教學展館',x:cx,z:cz,
    entry:site.pose(site.entrances[id]),observations:[],
    fallbackPoster:'city/'+id+'.svg'
  };
}
