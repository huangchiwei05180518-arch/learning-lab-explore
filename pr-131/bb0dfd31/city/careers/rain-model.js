// A one-event water budget. The 1 m² horizontal test area converts
// each mm of simulated precipitation to 1 litre. Remaining storage is
// a teaching control, not a capacity for the island or a real roof.
// See checks/island/rain-garden.md for references and model limits.
import {rainOptions,dryRoom,wetRoom,bedRoom} from '../architecture/rain-scale.js';
export {rainOptions,dryRoom,wetRoom,bedRoom};
export function budget(mm,wet,branch){
  if(!rainOptions.includes(mm)||typeof wet!=='boolean'||![-1,1].includes(branch))
    throw RangeError('Unknown rain tray setting');
  const roof=Math.min(mm,wet?wetRoom:dryRoom);
  const flow=mm-roof;
  const stored=branch===-1?Math.min(flow,bedRoom):0;
  const out=flow-stored;
  return {roof,flow,stored,out,overflow:branch===-1?out:0};
}
export function answers(s){
  const right=s.rain-s.out;
  const wrong=[s.out,s.flow,s.roof,s.stored,0,s.rain].filter(v=>v!==right);
  return [...new Set(wrong)].slice(0,2).concat(right).sort((a,b)=>a-b);
}
export function compare(s,past){
  if(!past)return s.route===1?'街溝直排，花園還沒用上。':
    s.overflow?'花園有上限，多的水從溢流口出去。':'花園暫時留下了進來的水。';
  const n=s.out-past.out;
  const changes=['rain','route','wet'].filter(k=>s[k]!==past[k]);
  const lead=changes.length===1?{rain:'只改雨量',wet:'只改乾濕',route:'只換流向'}[changes[0]]:
    changes.length?'多項改動':'重做同一場雨';
  return lead+'，街溝'+(n?(n>0?'多':'少')+Math.abs(n)+' L':'水量相同')+'。';
}
