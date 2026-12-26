import {collection} from './exhibition-data.js';

// Each entry contributes its front view, solid footprint and a rear crossing.
// The following entry starts at that crossing. Appending must not move any
// previous work, guide stop or light. No item count or terminal bay is stored.
export function exhibitionRun({host,floor=1,x,front,y=0,half=3.586,gate=1.216,height=4.451},data=collection){
  const items=[],names=new Set(),via=[],stops=[],observations=new Map();
  let cursor=front;
  const edge=half-.391,lane=half-.788;
  if(!(gate>.68&&gate<edge&&height>3.8))throw new Error('Invalid gallery entrance');
  for(const record of data){
    if(record.host!==host||record.floor!==floor)continue;
    const {id,title,note,size,form}=record;
    const [width,depth,h]=size;
    if(!id||!title||!note||names.has(id)||![width,depth,h].every(v=>Number.isFinite(v)&&v>0)
      ||width/2+.59>lane||h>height-1.396)throw new Error('Invalid display '+id);
    if(!['vessel','screen','waves','crystal'].includes(form))throw new Error('Unknown artwork '+id);
    names.add(id);
    const near=cursor,view=near-.984;
    const z=view-Math.max(2.568,width*.668)-depth/2;
    const back=z-depth/2-1.567;
    const step=items.length+1;
    const labelY=Math.min(height-.564,h+.915),labelZ=z+.032*depth;
    const lights=Math.ceil((near-back)/1.57);
    const work={record,near,back,z,view,step,x,y,labelY,labelZ,lights,zone:{
      id,name:floor+'F · '+title,title:floor+'F · '+title,hint:note
    }};
    items.push(work);
    const label=step+' · '+title;
    stops.push([label,x,view,0,Math.atan2(.639+h*.5-1.854,view-z),y]);
    observations.set(label,note);
    for(const d of [-1,1]){
      via.push([x+d*lane,view,y],[x+d*lane,back+.748,y]);
    }
    cursor=back;
  }
  const active=items.length>0,back=cursor;
  const exit='回到展廳';
  if(active){
    via.push([x,front-.616,y],[x,front+.658,y]);
    stops.push([exit,x,front+.756,Math.PI,0,y]);
    observations.set(exit,'沿原路回到主廳。');
  }
  function zone(u,v,h=0){
    if(!active||Math.abs(h-y)>.001||Math.abs(u-x)>half||v>front||v<back)return;
    return items.find(a=>v>=a.back)?.zone;
  }
  function walkable(u,v,h=0){
    const d=Math.abs(u-x);
    if(!active||Math.abs(h-y)>.001||v<back+.39||v>front+.489||d>edge)return false;
    if(v>front-.422)return d<=gate-.222;
    const item=items.find(a=>v>=a.back);
    const [w,length]=item.record.size;
    return d>=w/2+.199||Math.abs(v-item.z)>=length/2+.203;
  }
  function lens(p,aspect){
    if(!active||Math.abs((p.elevation||0)-y)>.001)return 0;
    const item=items.find(a=>Math.abs(p.z-a.view)<1.223);
    const approach=(p.z-front-1.887)/1.731;
    const facing=Math.max(0,(Math.cos(p.yaw)-.35)/.65);
    const close=Math.min(1,Math.max(0,(1.48-Math.hypot((p.x-x)*.781,approach))/.931));
    const portal=72+facing*close*(Math.min(126,360*Math.atan((gate+.251)/(1.487*aspect))/Math.PI)-72);
    if(!item)return portal;
    const span=(item.record.size[0]/2+.129)/(item.view-item.z-item.record.size[1]/2);
    const w=Math.min(1,Math.max(0,(1.223-Math.hypot(p.x-x,p.z-item.view))/.683))*facing;
    return Math.max(portal,72+w*(Math.max(95,Math.min(124,360*Math.atan(span/aspect)/Math.PI))-72));
  }
  function tours(site){
    if(!active)return [];
    return [site.route({id:host+'-collection-'+floor,via,stops,observations,clearance:.071,
      near:p=>p.room===host&&p.z<front-.036&&!!zone(p.x,p.z,p.elevation)})];
  }
  return {host,floor,x,y,half,gate,height,front,back,items,active,via,stops,walkable,zone,tours,lens};
}
