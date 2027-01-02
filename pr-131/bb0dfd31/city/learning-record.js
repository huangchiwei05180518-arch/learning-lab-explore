// A separate browser-local record of actions, keyed by the existing
// experiment IDs. Arriving at a place never adds a measurement.
import {remember} from './review-clock.js';
const key='knowledge-island:learned:1';
function read(){
  try{return new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch{return new Set();}
}
const marks=read(),observed=new Set();
export const learned=id=>marks.has(id);
// The existing Set retains the order of first completion, including in
// private browsing. Return a copy so the passport cannot write stamps.
export const newestMarks=()=>[...marks].reverse();
export function complete(id,correct){
  // A live counter may repaint after the same measurement many times.
  if(correct!=null||!observed.has(id)){
    observed.add(id);remember(id,correct);
  }
  if(learned(id))return;
  marks.add(id);
  try{localStorage.setItem(key,JSON.stringify([...new Set([...read(),...marks])]));}catch{}
  globalThis.dispatchEvent?.(new Event('island-learned'));
}
globalThis.addEventListener?.('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  marks.clear();for(const id of read())marks.add(id);
  globalThis.dispatchEvent?.(new Event('island-learned'));
});
