// The story file contains data only. Routes compare scalar values, in order.
// Each turn is a snapshot, so revisiting a fork also restores its variables.
export function firstCall(episode){
  return arrive(episode,episode.start,{...episode.variables});
}

function arrive(episode,key,vars){
  const seen=new Set();
  for(;;){
    if(seen.has(key)||!Object.hasOwn(episode.nodes,key))throw Error('Missing or circular story route');
    seen.add(key);
    const node=episode.nodes[key];
    if(!node.routes){
      if(!node.end&&!node.choices?.length)throw Error('No exit from story node');
      return {key,vars};
    }
    const next=node.routes.find(r=>Object.entries(r.when||{}).every(([k,v])=>Object.hasOwn(vars,k)&&vars[k]===v));
    if(!next)throw Error('Missing fallback route');
    key=next.to;
  }
}

export function reply(episode,current,index){
  const choice=episode.nodes[current.key].choices?.[index];
  if(!Number.isInteger(index)||!choice)return current;
  const vars={...current.vars};
  for(const [k,v] of Object.entries(choice.set||{})){
    if(!Object.hasOwn(vars,k)||typeof vars[k]!==typeof v)throw Error('Invalid story variable');
    vars[k]=v;
  }
  return arrive(episode,choice.to,vars);
}
