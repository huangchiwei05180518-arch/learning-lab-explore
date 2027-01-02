import {board,lanes,rounds} from './traffic-model.js';

// Only the order of committed moves belongs in a classroom code. Never
// deserialize totals, passport marks, UI state or an untrusted HTML fragment.
export const sequence=s=>s.log.map(m=>m.key).join('');
export const code=s=>'K1-'+(sequence(s)||'0');
export function replay(input){
  const value=String(input).normalize('NFKC').toUpperCase().trim();
  if(!/^K1-(0|[ABPH]{1,5})$/.test(value))
    return {error:'輸入 K1-0 或 K1- 加 1 到 5 個 A、B、P、H。'};
  const model=board();
  for(const key of value==='K1-0'?'':value.slice(3)){
    const turn=model.choose(key);
    if(turn.error)return {error:'第 '+model.view().round.number+' 回合 B 閉格，代碼需要核對。'};
    model.finish(turn);
  }
  return {state:model.view()};
}
// The illustration follows the second arrival in each column. FIFO names
// the counters on this card only; the game still counts anonymous pieces.
export function follow(s,key){
  const i=lanes.indexOf(key),witness=2;
  const enters=rounds.find(r=>r.add[i])?.number;
  const track=[];
  let passed=0,leave=0,waiting=0;
  for(const m of s.log){
    const n=m.round.number;
    passed+=m.moved[i];
    let stamp='未到';
    if(n>=enters){
      if(leave)stamp='已過';
      else if(passed>=witness){leave=n;stamp='通過';}
      else{stamp=key==='B'&&!m.round.open?'閉格':'等候';waiting++;}
    }
    track.push(stamp);
  }
  return {enters,leave,waiting,track};
}
export function extend(s,key){
  if(!s.round)return {error:'已走完五回合。可退一步，改選另一列。'};
  if(key==='B'&&!s.round.open)return {error:'第 '+s.round.number+' 回合 B 閉格，改選其他列或全等。'};
  if(!['A','B','P','H'].includes(key))return {error:'請選一列或全等。'};
  return replay('K1-'+sequence(s)+key);
}
export function undo(s){
  return replay('K1-'+(sequence(s).slice(0,-1)||'0')).state;
}
