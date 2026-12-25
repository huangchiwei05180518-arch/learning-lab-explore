import {code,replay,extend,undo,follow} from './traffic-replay.js';
import {lanes,rounds} from './traffic-model.js';

// This controller has no reference to the game or to the stamp writer.
// Keep a branch alive while the visitor checks the original and comes back.
export function classroom({button,icon,explain,back}){
  let copy,source,who='B',notice='',query='';
  function status(s){
    const n=s.log.length;
    const surplus=follow(s,who);
    const parts=surplus.track;
    const note=surplus.leave?'第 '+surplus.leave+' 回合通過':
      n<surplus.enters?'第 '+surplus.enters+' 回合才到':'還在排隊';
    return {parts,note,wait:surplus.waiting};
  }
  function strip(label,s){
    const {parts,note,wait}=status(s);
    return `<article class="route-row">
      <div><span>${label}</span><code>${code(s)}</code><b>等 ${wait} 回合</b></div>
      <ol aria-label="${label}的五個回合">${rounds.map((round,i)=>{
        const stamp=parts[i],state=stamp==='通過'?'through':stamp==='等候'||stamp==='閉格'?'wait':'';
        return `<li class="${state}"><small>${i+1} · ${s.log[i]?.key||'–'}</small><b>${stamp||'—'}</b></li>`;
      }).join('')}</ol><p>${note}　餘 A/B/P　${s.waiting.join(' / ')}</p>
    </article>`;
  }
  function render(real){
    source??=real;copy??=source;
    const round=copy.round;
    const example=who==='B'?'接駁公車棋子':'行人棋子';
    const focus=button('watch',icon('B')+' B 公車','data-value="B" aria-pressed="'+(who==='B')+'"')+
      button('watch',icon('P')+' P 行人','data-value="P" aria-pressed="'+(who==='P')+'"');
    const prompt=round?'試走第 '+round.number+' 回合 · '+(round.open?'B 格開放':'B 閉格'):'五回合結束，退一步改選';
    const ref=status(real),alt=status(copy);
    const difference=alt.wait-ref.wait;
    const compare=real.log.length===copy.log.length?
      (difference?'試走'+(difference>0?'多':'少')+'等 '+Math.abs(difference)+' 回合。':'兩邊等候回合相同。'):'走到同一回合再比等候。';
    return {step:'課堂對照',body:`<section class="compare">
      <div class="note-line"><h3>跟著第 2 枚</h3><div class="follow" role="group" aria-label="跟隨棋子">${focus}</div></div>
      <div class="reader">
        <label for="traffic-code">情境碼</label>
        <input id="traffic-code" type="text" maxlength="12" autocomplete="off" autocorrect="off" spellcheck="false" aria-describedby="notice" placeholder="如 K1-BA">
        ${button('load','載入對照')}
      </div>
      <div id="notice" role="status" class="${notice?'alert':''}">${notice||prompt+'。'+compare}</div>
      <div class="proposals" role="group" aria-label="只改試走，不影響本局">
        ${[...lanes,'H'].map(k=>button('try',k==='H'?'全等':k,'data-value="'+k+'"'+(!round?' disabled':''))).join('')}
      </div>
      <div class="cards">${strip('試走',copy)}${strip('本局',real)}</div>
      <p class="guide">讀出本局或試走的 K1 代碼，同學輸入後可接著試。H 代表全等。只有回棋盤實際完成才會蓋章。</p>
      <p class="guide">這張卡跟著第 ${follow(copy,who).enters} 回合加入的${example}，假設同列先到先走。加入後留到回合結束算等一次。餘數不含下回合新增。</p>
    </section>`,actions:explain+
      button('undo','退一步',copy.log.length?'':'disabled')+button('origin','回起點')+back()};
  }
  function mount(panel){
    const input=panel.q('#traffic-code');
    input.value=query;
    input.oninput=()=>{query=input.value;};
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();panel.q('[data-do=load]').click();}
    };
  }
  function act(action,key,panel){
    notice='';
    if(action==='load'){
      const parsed=replay(panel.q('#traffic-code').value);
      if(parsed.error)notice=parsed.error;
      else{
        source=copy=parsed.state;query=code(copy);
        notice='已載入 '+code(copy)+'，只改試走。';
      }
    }else if(action==='try'){
      const step=extend(copy,key);
      if(step.error)notice=step.error;
      else copy=step.state;
    }else if(action==='undo')copy=undo(copy);
    else if(action==='origin'){copy=source;query=code(source);notice='回到試走起點 '+code(source)+'。';}
    else if(action==='watch'&&(key==='B'||key==='P'))who=key;
    else return false;
    return true;
  }
  return {act,mount,render};
}
