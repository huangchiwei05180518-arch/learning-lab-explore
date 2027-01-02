import {stops,price,budget} from './patrol-model.js';
import {mapBoard} from './patrol-board.js';

function advice(s,pending){
  if(pending!==null)return '前往'+stops[pending][0]+'，走 '+price(s,pending)+' 步。';
  if(s.phase==='won')return '經公園的兩段共 2 步。比哪條路省，要加步數，不能只數路段。';
  if(s.phase==='miss'){
    if(s.remaining)return '離開'+stops[s.at][0]+'至少要兩步，剩一步走不了。改道後，試試早點到學校。';
    if(s.visits===4)return '四站都到了，卻沒留回程。試試從公園抄近路。';
    return '還差 '+(4-s.visits)+' 站。走過的站有勾，重訪也會花步數。';
  }
  if(s.visits===4)return price(s,0)&&price(s,0)<=s.remaining?
    '四站到齊，點警察局回去。':'四站到齊。繞過公園，還夠回局嗎？';
  if(s.path.length===1)return s.detour?'公園到學校封路了。這次哪條路回局最省？':'點白框走遍四站再回局。數字是步數。';
  if(s.path.slice(0,-1).includes(s.at))return '這站走過了，也花了步數。下一站選哪裡？';
  if(s.remaining<=2)return '只剩 '+s.remaining+' 步。最後還得回局。';
  return '你在'+stops[s.at][0]+'。想好最後從哪裡回局了嗎？';
}
const note='<aside>島上路線拼圖，步數和路況是遊戲設定。</aside>';
export function patrolView(s,pending,{button,seal}){
  const playing=s.phase==='play',won=s.phase==='won';
  const label=won?'✓ 已蓋章':playing?s.visits+' / 4 站':s.remaining?'步數不夠':'步數用完了';
  const submit=playing?'':button('patrol-again',won?'換張圖再走':'重試','class="main"');
  const trail=s.path.map(k=>stops[k][0]).join(' → ');
  const units=Array.from({length:budget},(_,i)=>'<i'+(i<s.remaining?' class="filled"':'')+'></i>').join('');
  const info=button('patrol-help','看路線',pending!==null?'disabled':'');
  const back=button('second-game','回第二關',pending!==null?'disabled':'');
  return {step:s.detour?'第 3 關 · 改道':'第 3 關',body:`<section class="patrol">
    <div class="patrol-title"><h3>${seal.name}</h3><b class="${s.phase}">${label}</b></div>
    ${mapBoard(s,pending,button)}
    <div class="route-budget">
      <strong>剩 ${s.remaining} 步</strong>
      <div aria-hidden="true">${units}</div>
    </div>
    <div class="patrol-status" role="status"><p>${advice(s,pending)}</p>
      <span class="route-history"><b>這次怎麼走</b>${trail}</span>
    </div>
    <div class="patrol-end">${submit}</div>
  </section>`,actions:note+info+back};
}

export function trailView(s,button){
  return {step:'行程紀錄',body:`<section class="ledger stack">
    <h3>這趟怎麼走？</h3>
    <p class="route-tally">${s.path.map((v,i)=>{
      const cost=i?price({...s,at:s.path[i-1]},v):0;
      return (cost?'<b> ＋'+cost+' → </b>':'')+stops[v][0];
    }).join('')}。已走 ${budget-s.remaining} 步，剩 ${s.remaining} 步。</p>
    <p>地圖上的地點是「點」，道路是「邊」，數字代表走這條邊需要幾步。從車棋出發，點亮框到相鄰地點。打勾表示來過。叉號代表封路。</p>
    <p>用七步走遍四個地點，再回警察局。先挑一條回程路，扣掉它的步數，看看還能怎麼走。有時多走一段，反而能省下步數。</p>
    </section>`,actions:note+button('back','回棋盤','class="main"')};
}
