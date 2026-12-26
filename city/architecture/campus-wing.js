// A campus door never changes the camera or the owning street. Prepare
// the close work and staff in one child. The shell keeps the sightlines.
import {roomAsset} from './interior-plan.js';
import {studio} from './studio.js';

const staff=roomAsset('./people.js');

export function campusWing(site,plan,name,file,workAt){
  const room=roomAsset(file);
  const [left,right,start]=site.lane;
  const sill=site.front;
  function fixtureAt(p,values,slides){
    if(p.elevation||!site.within(p.x,p.z))return null;
    return (plan.mounted.length&&plan.at(site.locate(p),values,slides))||workAt(p,values,slides);
  }
  return {
    name,fixtureAt,cutaway:true,
    entries:[{left,right,sill,inward:1,reach:(sill-start)*.78}],
    contains:p=>!p.elevation&&site.within(p.x,p.z),
    area:p=>plan.zones.find(z=>site.within(p.x,p.z,z.bounds))?.name,
    async load(){
      const [{rooms},people,extra]=await Promise.all([room(),staff(),plan.renderer()]);
      return {fixtureAt,*build(list){
        // Yield between fittings. Unmounting can then discard an unfinished
        // room without holding the rest of the street in memory.
        const sections=plan.mounted.length?[...rooms,extra]:rooms;
        for(const draw of sections){
          const s=studio(list,0,0,0,49);
          draw(s,people);
          s.finish();
          yield;
        }
      }};
    }
  };
}
