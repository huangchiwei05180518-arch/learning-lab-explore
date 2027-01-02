import {fixture,facingControl,inSight} from './fixtures.js';

// An import rejected while offline can stay rejected for the lifetime
// of the page. Keep the versioned URL on success, and give only the failed
// module a new URL on the next visit or an explicit retry.
export function roomAsset(file,member){
  let request,failures=0;
  function retryURL(){
    // Resolve the import map first. Retrying the source path alone would
    // silently switch a compiled district back to its unbundled source.
    let spec=import.meta.resolve?.(file);
    if(!spec&&typeof document!=='undefined'){
      const map=document.querySelector('script[type="importmap"]');
      if(map){
        const base=document.baseURI;
        const url=new URL(file,import.meta.url).href;
        const entry=Object.entries(JSON.parse(map.textContent).imports)
          .find(([key])=>key.startsWith('.')&&new URL(key,base).href===url);
        if(entry)spec=new URL(entry[1],base).href;
      }
    }
    const url=new URL(spec||file,import.meta.url);
    url.searchParams.set('retry',failures);
    return url.href;
  }
  return ()=>request??=import(failures?retryURL():file)
    .then(module=>member?module[member]:module)
    .catch(error=>{
      request=null;
      failures++;
      throw error;
    });
}

// Only spatial and device bindings live here. A bay without a module has
// no mesh, collision, visit button or progress entry. Keep layout and
// lesson records separate, and reuse the same frame for every consumer.
export function fitInterior(zones,modules,{lookAt=false,levels=false}={}){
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
      const stop=[caption,...frame.views[0]];
      if(levels&&pose[1])stop.push(pose[1]);
      stops.push(stop);
      controls.push([frame,...action]);
      const bay={id,frame,spec,level:levels?pose[1]:0};
      if(spec.passage)passages.push(bay);
      mounted.push(bay);
    }
  }
  for(const key of Object.keys(modules))if(!byId.has(key))throw new Error('Unknown bay '+key);
  // Same x/z on two floors must not activate or block a device overhead.
  // Only opt in for stacks where a fixture mount is on the floor datum.
  const decks=new Map();
  if(levels)mounted.forEach(({level},i)=>{
    if(!decks.has(level))decks.set(level,[]);
    decks.get(level).push(controls[i]);
  });
  return {
    zones,byId,mounted,stops,observations,via,
    ports:mounted.flatMap(({frame})=>frame.ports),
    blocked:(x,z,pad=.09,y=0)=>mounted.some(({frame:f,spec,open,level})=>{
      if(levels&&Math.abs(y-level)>.001)return false;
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
      const here=levels?(decks.get(p.elevation??0)||[]):controls;
      return facingControl(lookAt?here.filter(([f])=>inSight(p,f.position)):here,p);
    },
    // Geometry is never imported while cataloguing bays or planning a walk.
    async renderer(){
      const draws=await Promise.all(mounted.map(({spec})=>spec.load()));
      return s=>mounted.forEach(({frame},i)=>s.group(...frame.mount(),()=>draws[i](s,frame)));
    }
  };
}
