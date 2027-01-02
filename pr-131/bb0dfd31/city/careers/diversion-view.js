import {batches,lanes,placed,allowed,free,closed,size} from './diversion-model.js';
import {board} from './diversion-board.js';

function note(s,pending){
  const gate=lanes[s.gate],other=lanes[1-s.gate];
  if(pending!=null)return '第 '+(s.log.length+1)+' 批正往 '+lanes[pending]+' 支線移動…';
  switch(s.phase){
    case 'won':return '你把單枚送進 3 格的 '+gate+'，剩下的空格都能成對使用。';
    case 'closure':return '第 3 批遇上 '+gate+' 暫封，'+other+' 只剩一格。重試時替這一對保留兩格。';
    case 'split':return '兩邊各剩一格，最後一對放不下。重試時換個地方放第 2 批的單枚。';
  }
  if(s.log.length===2)return '事故卡讓 '+gate+' 暫封，先把這一對送到另一邊。';
  if(s.log.length===3)return gate+' 重開了。哪一邊還能收下這一對？';
  if(s.log.length===1)return '這是唯一的單枚。放哪裡，剩下的空格還能成對？';
  return '分配七枚車棋。每批一起走，不能拆開。';
}
function queue(s){
  return `<ol class="fork-row" aria-label="各批車棋與暫封預告">${batches.map((n,i)=>{
    const done=i<s.log.length;
    return `<li ${i===s.log.length?'aria-current="step"':''}>
      <span>第 ${i+1} 批</span>
      <b>${n} 枚${done?' → '+lanes[s.log[i]]:''}</b>
      ${i===2&&!done?`<small>${lanes[s.gate]} 暫封</small>`:''}
    </li>`;
  }).join('')}</ol>`;
}

export function diversion(s,pending,{button,seal,explain,advance}){
  const end=s.phase!=='play',won=s.phase==='won',busy=pending!=null;
  const prompt=end?(won?'七枚全到齊':'第 '+(s.log.length+1)+' 批卡住了'):'第 '+(s.log.length+1)+' 批 · '+size(s)+' 枚';
  const choices=lanes.map((k,i)=>{
    const count=free(s,i);
    const why=closed(s,i)?'暫封':count?'剩 '+count+' 格':'已滿';
    return button('send-batch',`<b>${k}</b> ${why}`,`class="fork-${k}" data-value="${i}" aria-label="${k} 支線，${why}" ${busy||!allowed(s,i)?'disabled':''}`);
  }).join('');
  const action=end?(won?advance:'')+button('try-route',won?'換邊挑戰':'重試',won?'':'class="main"'):choices;
  return {step:'第 2 關',body:`<section class="fork-game">
    <div class="fork-title"><h3>${seal.name}</h3><b>${won?'✓ 已蓋章':'已停 '+placed(s)+' / 7 枚'}</b></div>
    <div class="fork-mat">${board(s,pending)}</div>
    ${queue(s)}
    <div class="fork-note ${end&&!won?'jam':''}" role="status"><strong>${prompt}</strong><p>${note(s,pending)}</p></div>
    <div class="fork-controls">${action}</div>
  </section>`,
  actions:explain+button('route-help','依據')+button('first-game','回第一關')+(won||busy?'':advance)};
}

export function rules(button,explain){
  return {step:'分流規則',body:`<section class="ledger stack"><h3>同樣剩兩格，有什麼不同？</h3>
    <p>看左邊白色車棋。每按一次 A 或 B，整批一起移到那條支線，虛線框就是空格。第三批抵達時，標示暫封的支線不能放，下一批重開。</p>
    <p>一邊有兩格可以收一對，兩邊各一格就不行。四批共七枚，左側只顯示當批要移動的車棋。試著在換邊後保留適合成對的空格。</p>
    <p>這是知識島嶼自創的容量拼圖。事故卡與暫封順序是遊戲假設。真實道路交通安全請參閱第一關的交通部 168 連結。</p>
    </section>`,actions:explain+button('back','回分流','class="main"')};
}
