import {exhibitHall} from './teaching-wing.js';
import {spaceWorks} from './space-collection.js';

// Under a half turn, the shared exhibit builder's +Z is the northward
// continuation of the path along the east side of mission control.
export function portGallery(north,works=spaceWorks){
  const row=exhibitHall(works,2.382,-north+1.502,1);
  if(!row)return {};
  const {x,half,front,back,items}=row;
  const gap=.48;
  const floor=[-x-half,-x+half,-back,-front];
  const link=[-x-gap-.113,-x+gap+.113,-front,north+.13];
  const gallery={...row,floor,link,gap,north,orchard:null,props:items.map(t=>t.base),
    flags:'太空展廊',exit:'回任務大廳',turnBack:'回任務大廳  ↶',finalLabel:'到太空展廊後窗',
    raised:true,height:.1155,planted:true};
  const shoulder=half+.297;
  return {gallery,annexes:[link,floor],
    wingRoof:[[-x-shoulder,-x+shoulder,-back-.15,-front+.622,4.143],
      [link[0]-.107,link[1]+.107,-front,north,3.465]]};
}
function box([a,b,n,s],x,z,pad){
  return x>=a-pad&&x<=b+pad&&z>=n-pad&&z<=s+pad;
}
export function galleryLimit(g,x,z){
  if(!g||z>g.north+.276)return null;
  const dx=Math.abs(x+g.x);
  if(z>=-g.front){
    if(dx>g.gap+.237)return null;
    return dx<g.gap-.134;
  }
  if(!box(g.floor,x,z,.16))return null;
  if(z<=-g.end+.115||dx>=g.inside-.116)return false;
  if(z>=-g.front-g.lip-.115){
    if(dx>=g.gate-.115)return false;
    // The front of the exhibition room is wider than its link.
    if(z>=-g.front-.077&&dx>=g.gap-.134)return false;
  }
  return !g.items.some(item=>box(item.base,-x,-z,.116));
}
export function gallerySide(g,p){
  if(!g||p.elevation)return false;
  if(p.z>-g.front)return Math.abs(p.x+g.x)<g.gap&&p.z< -1.78;
  return box(g.floor,p.x,p.z,0);
}
export function portWalks(site,guide){
  const g=site.gallery;
  const core=site.route(guide);
  if(!g)return [core];
  const {x,front,items,end}=g;
  const stops=[...guide.stops],observations=new Map();
  function stop(label,note,...point){
    observations.set(label,note);stops.push([label,...point]);
  }
  for(const {work,view:[u,v,yaw,h]} of items)
    stop('看'+work.name,work.note,-u,-v,yaw+Math.PI,h);
  stop(g.finalLabel,'看看窗外，再沿中間的走道回大廳。',-x,-end+1.271,0,.081);
  stop('沿走廊回任務大廳','往西是入口，往東可以走到發射場。',-x,-.423,Math.PI,.05);
  // Retain the original equipment indices for passport, lift and guided
  // return even if a visitor requests a device from inside the collection.
  const passage=site.route({...guide,start:site.world(-x,-2.173),observations,stops,
    near:p=>gallerySide(g,p),freeStep:(_,i)=>Math.max(i,guide.stops.length),clearance:.067,
    via:[...guide.via,[-x,0],[-x,-2.231],[-x,g.north+.27],[-x,-front],[-x,-front-.475],
      ...items.map(t=>[-x,-t.z]),[-x,-end+.491]]});
  return [core,passage];
}
