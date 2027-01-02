import {columns,openBay,orders,remaining,vector} from './flag-model.js';

// The training table is a toy. The shift is a rule on five squares,
// with no conversion to real wind speeds, water jets or street distances.
const x=n=>n*100-50;
const motion=d=>d===1?'右':'左';
const filled=(s,i)=>i<s.round?orders[i].need:i===s.round?s.filled:0;
const stock=s=>'餘 '+s.rides+' 車次 · '+s.drops+' 滴';
const drop=(u,v,k=1)=>`<g transform="translate(${u} ${v})scale(${k})">
  <path d="M0-18C-3-11-13-3-13 4a13 13 0 0 0 26 0C13-3 3-11 0-18Z" fill="#45c7fb" stroke="#edfcff" stroke-width="3"/>
  <path d="M-7 3q0 6 5 7" stroke="white" fill="none" stroke-width="3" stroke-linecap="round"/></g>`;

function truck(port){
  return `<g transform="translate(${x(port)} 234)">
    <ellipse cy="16" rx="45" ry="8" fill="#152739"/>
    <path d="M-44 11v-34q0-4 4-4h51v8h20l11 14v16Z" fill="#df482b" stroke="#732d2d" stroke-width="2"/>
    <path d="M-45-30h56v4h-56M-45-4h88v4h-88" fill="#ffc96e"/>
    <path d="M-40-23H5v17h-45Z" fill="#e4e8e3"/>
    <path d="M-38-19H3m-41 5H3m-41 5H3" stroke="#738998" stroke-width="2"/>
    <path d="M16-16h13l8 10H16Z" fill="#17394a"/>
    <rect x="16" y="-24" width="12" height="5" rx="2" fill="#8ee1e1"/>
    <path d="M36 4h6v5h-6" fill="#fffcd8"/>
    ${[-26,25].map(c=>`<circle cx="${c}" cy="11" r="10" fill="#132638"/><circle cx="${c}" cy="11" r="5" fill="#bbc6cd"/>`).join('')}
  </g>`;
}
function bucket(n,on){
  const ink=on?'#ffcb70':'#81a5ac';
  return `<g transform="translate(${x(n)} 35)">
    <ellipse cy="35" rx="37" ry="7" fill="#152c3f"/>
    <path d="M-34-12H34L25 28Q25 34 0 34T-25 28Z" fill="${on?'#f4ad48':'#3b5d70'}"/>
    <path d="M-34-8q34 15 68 0M-23 26q23 8 46 0" fill="none" stroke="${ink}" stroke-width="4"/>
    <ellipse cy="-12" rx="34" ry="9" fill="#152d40" stroke="${ink}" stroke-width="5"/>
    <text y="23" font-size="28" font-weight="900" fill="${on?'#242e3c':'#d0e8ea'}" text-anchor="middle">${n}</text>
  </g>`;
}
function board(s,busy){
  const bay=openBay(s)?.bay||s.last.bay,dir=vector(s.history.length);
  const u=x(s.port),d=dir*100;
  const path=`M${u} 183Q${u} 135 ${u+d} 77`;
  return `<svg class="flag-board" viewBox="0 0 500 265" role="img" aria-label="練習棋盤，車在 ${s.port} 號口，${bay} 號桶亮燈。">
    <rect width="500" height="265" rx="18" fill="#24465c"/>
    <path d="M0 14Q0 0 14 0H486Q500 0 500 14V76H0Z" fill="#183247"/>
    <rect x="${x(bay)-46}" y="4" width="92" height="71" rx="13" fill="#92532a" stroke="#ffdd8f" stroke-width="3"/>
    <path d="M0 78H500M0 190H500" stroke="#91aeb9" stroke-width="3"/>
    ${columns.map(n=>`<path d="M${x(n)} 87v94" fill="none" stroke="${s.port===n?'#e3f6ef':'#5d7d8d'}" stroke-dasharray="8 10" stroke-width="3"/>
        ${bucket(n,n===bay)}`).join('')}
    <g transform="translate(250 132) scale(${dir} 1)">
      <path d="M-53-19H-35M-73 0H-45M-51 20H-34" stroke="#b3dcd9" stroke-width="4" stroke-linecap="round"/>
      <path d="M-26-22C1-32 6-7 40-22L25-2 40 14C12 29 0 1-26 14Z" fill="#ffbf56"/>
      <path d="M-25-6C-7-11 8 7 18 1" fill="none" stroke="#fff3c5" stroke-width="5"/>
      <path d="M-26-29V31" stroke="#fffcdf" stroke-width="5" stroke-linecap="round"/>
      <path d="M53-16l16 16-16 16M77-16 93 0 77 16" stroke="#aff4df" stroke-width="6" fill="none"/>
    </g>
    <rect x="${u-47}" y="194" width="94" height="66" rx="11" fill="#3d6d7b" stroke="#9ae3ce" stroke-width="3"/>
    ${truck(s.port)}
    ${busy?`<path d="${path}" stroke="#e2fffd" stroke-width="4" stroke-dasharray="3 8" stroke-linecap="round" fill="none"/>
      <g class="pour" style="--drift:${d}px">${s.dose===1?drop(u,183):drop(u-14,183)+drop(u+14,183)}</g>`:''}
  </svg>`;
}
function message(s){
  const last=s.last;
  if(!last)return '四趟內補滿三桶。選車位再出車，每趟風旗換向。';
  const to=columns.includes(last.land)?last.land+' 號':'棋盤外';
  const text=last.got?'補到 '+last.got+' 滴'+(last.dose>last.got?'，多的沒存下':''):'沒投中';
  return '上一趟從 '+last.port+' 號往'+motion(last.shift)+'到 '+to+'，'+text+'。';
}
function verdict(s){
  if(s.phase==='done')return '每趟先看風旗，再從目標的反方向移一格出發。';
  const last=s.last,start=last.bay-last.shift;
  const shortage=s.reason==='rides'?'還要送 '+(orders.length-s.round)+' 桶，只剩 '+s.rides+' 車次。':
    '還缺 '+remaining(s)+' 滴，只剩 '+s.drops+' 滴。';
  return shortage+(last.got?'試試一次補足亮燈的桶。':
    '剛才旗往'+motion(last.shift)+'，從 '+start+' 號出發才到 '+last.bay+' 號。');
}
function trail(s){
  return `<div class="flag-steps">${orders.map((o,i)=>`<div class="${i<s.round?'ok':i===s.round?'now':''}">
    <span>${o.bay} 號桶</span><strong>${filled(s,i)} / ${o.need}${i<s.round?' ✓':''}</strong></div>`).join('')}</div>`;
}
function history(s){
  return `<ol class="flag-history">${s.history.map(a=>`<li>
    <span>第 ${a.turn} 趟</span><strong>${a.port} 號往${motion(a.shift)} → ${columns.includes(a.land)?a.land+' 號':'界外'}</strong>
    <span>${a.got?'補到 '+a.got+' 滴':'沒投中'}</span></li>`).join('')}</ol>`;
}
export function windView({s,busy,button,seal}){
  const done=s.phase==='done',end=s.phase!=='ready';
  const job=openBay(s),direction=motion(vector(s.history.length));
  const choose=(kind,n,label)=>button(kind,label,`data-value="${n}" aria-pressed="${s[kind]===n}"
    ${busy||kind==='dose'&&s.drops<n?'disabled':''}`);
  const flags=trail(s);
  const meter=`<div class="flag-heading"><h3>${seal.name}</h3><strong>${stock(s)}</strong></div>`;
  const aside='<aside>虛構棋盤，不能判斷火場安全。真遇火先保命，到安全處撥 119。</aside>';
  if(end)return {step:'第 3 關',body:`<section class="flag-finish">${meter}
    <div class="flag-receipt">
    <b>${done?'✓ 護照 · '+seal.name:'練習結算'}</b>
    <h3>${done?'三桶都補滿了':s.reason==='drops'?'水滴不夠了':'剩下的車次不夠'}</h3>
    <p role="status">${verdict(s)}</p></div>
    ${flags}${history(s)}</section>`,
    actions:aside+button('help','依據')+button('restart-flag',done?'再練一次':'重試','class="main"')};
  const next=`水滴往${direction}偏一格，${job.bay} 號桶還要 ${job.need-s.filled} 滴。`;
  return {step:'第 3 關',body:`<section class="flag-task">
      ${meter}
      <div class="flag-order" aria-live="polite"><strong>${busy?'水滴送出，往'+direction+'偏一格…':next}</strong>
        <p>${message(s)}</p></div>
      <div class="flag-field">${board(s,busy)}
        <div class="flag-ports" role="group" aria-label="從幾號出發">${columns.map(n=>choose('port',n,n+' 號')).join('')}</div>
      </div>
      <div class="flag-cargo" role="group" aria-label="要送幾滴"><b>這趟送</b>
        ${[1,2].map(n=>choose('dose',n,`<svg viewBox="0 0 46 32" aria-hidden="true">${n===1?drop(23,16,.8):drop(12,16,.72)+drop(34,16,.72)}</svg>${n} 滴`)).join('')}
      </div>
      ${flags}
      <div class="flag-past">${s.history.length?history(s):'<p>多送或沒投中的水滴都會用掉。</p>'}</div>
    </section>`,
    actions:aside+button('help','依據',busy?'disabled':'')+
      button('send-flag',busy?'途中':'出車','class="main" '+(busy?'disabled':''))};
}
