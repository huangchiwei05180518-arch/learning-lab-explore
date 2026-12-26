// A paper delivery board, with a fixed one-cell drift. Its counters
// are unrelated to dispatch vehicles, water quantities or real wind.
export const columns=Object.freeze([1,2,3,4,5]);
export const orders=Object.freeze([
  Object.freeze({bay:3,need:1}),
  Object.freeze({bay:4,need:2}),
  Object.freeze({bay:2,need:1})
]);
export const stock=Object.freeze({rides:4,drops:5});
export const vector=turn=>turn%2?-1:1;
export function start(){
  return {...stock,port:3,dose:1,round:0,filled:0,spent:0,
    last:null,history:[],phase:'ready',reason:''};
}
export const openBay=s=>orders[s.round];
export const remaining=s=>orders.slice(s.round).reduce((sum,row)=>sum+row.need,0)-s.filled;
export function select(s,key,n){
  if(s.phase!=='ready')return s;
  if(key==='port'&&columns.includes(n)||key==='dose'&&(n===1||n===2)&&n<=s.drops)
    return {...s,[key]:n};
  return s;
}
export function send(s){
  if(s.phase!=='ready'||s.rides<1||!openBay(s)||!columns.includes(s.port)||
     ![1,2].includes(s.dose)||s.dose>s.drops)return s;
  const {bay,need}=openBay(s),shift=vector(s.history.length),land=s.port+shift;
  const got=land===bay?Math.min(s.dose,need-s.filled):0;
  const item={turn:s.history.length+1,port:s.port,dose:s.dose,shift,land,got,bay};
  const filled=s.filled+got;
  const next={...s,rides:s.rides-1,drops:s.drops-s.dose,
    history:[...s.history,item],last:item,spent:s.spent+s.dose-got,
    filled:filled===need?0:filled,round:s.round+(filled===need?1:0),dose:1};
  if(!openBay(next)){
    next.phase='done';
    return next;
  }
  // Do not force a dead turn. Every open tub still needs at least one
  // trip and at least as many tokens as there are unfilled spaces.
  if(remaining(next)>next.drops)next.reason='drops';
  else if(orders.length-next.round>next.rides)next.reason='rides';
  if(next.reason)next.phase='miss';
  return next;
}
