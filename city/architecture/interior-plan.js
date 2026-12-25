import {fixture,facingControl,inSight} from './fixtures.js';

// An import rejected while offline can stay rejected for the lifetime
// of the page. Keep the versioned URL on success, and give only the failed
// module a new URL on the next visit or an explicit retry.
export function roomAsset(file){
  let request,failures=0;
  return ()=>request??=import(failures?file+'?retry='+failures:file).catch(error=>{
    request=null;
    failures++;
    throw error;
  });
}

// Only spatial and device bindings live here. A bay without a module has
// no mesh, collision, visit button or progress entry. Keep layout and
// lesson records separate, and reuse the same frame for every consumer.
export function fitInterior(zones,modules,{lookAt=false}={}){
  const byId=new Map(),mounted=[],passages=[],via=[],stops=[],controls=[],observations=new Map();
  for(const zone of zones){
    via.push(...(zone.via||[]));
    for(const [id,...pose] of zone.bays){
      if(byId.has(id))throw new Error('Duplicate interior bay '+id);
      const spec=modules[id];
      byId.set(id,{zone:zone.id,pose,spec});
      if(!spec)continue;
      const {action,body,view,reach,caption,note,ports}=spec;
      const key=action[0];
      const frame=fixture(key,pose,body,{actions:{[key]:reach},views:[view],ports});
      if(observations.has(caption))throw new Error('Duplicate visit step '+caption);
      observations.set(caption,note);
      stops.push([caption,...frame.views[0]]);
      controls.push([frame,...action]);
      const bay={id,frame,spec};
      if(spec.passage)passages.push(bay);
      mounted.push(bay);
    }
  }
  for(const key of Object.keys(modules))if(!byId.has(key))throw new Error('Unknown bay '+key);
  return {
    zones,byId,mounted,stops,observations,via,
    ports:mounted.flatMap(({frame})=>frame.ports),
    blocked:(x,z,pad=.09)=>mounted.some(({frame:f,spec,open})=>{
      if(!f.within(x,z,f.footprint,pad))return false;
      return !open||Math.abs(f.local(x,z)[0])+pad>spec.passage/2;
    }),
    at(p,values,slides){
      // Keep the posts solid. Admit a person only when both leaves have
      // stopped, and keep the closing control out of the passage.
      if(values)for(const bay of passages){
        const key=bay.frame.id;
        bay.open=values.get(key)&&!slides?.has(key);
      }
      return facingControl(lookAt?controls.filter(([f])=>inSight(p,f.position)):controls,p);
    },
    // Geometry is never imported while cataloguing bays or planning a walk.
    async renderer(){
      const draws=await Promise.all(mounted.map(({spec})=>spec.load()));
      return s=>mounted.forEach(({frame},i)=>s.group(...frame.mount(),()=>draws[i](s,frame)));
    }
  };
}
