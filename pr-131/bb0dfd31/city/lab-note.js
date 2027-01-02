// A legible close-up of the physical panels. Read only the original experiment
// and its 36 detector bins. No second run, saved hit buffers or inferred paths.
import {labKeys} from './architecture/quantum-layout.js';
import {countColumns} from './architecture/quantum-objects.js';

const style=`
#exhibit.city-resource-dialog:has(.slit-note){
  width:min(536px,calc(100% - 22px));max-height:92dvh;background:#f7f6ec;color:#173d3a
}
#exhibit:has(.slit-note) .dialog-head{padding:8px 14px;background:#153f42;color:#fffbea}
#exhibit:has(.slit-note) .dialog-head p{color:#bdeced}
#exhibit:has(.slit-note) .dialog-head h2{font-size:1.12rem}
#exhibit:has(.slit-note) .dialog-body{padding:0}
.slit-note{padding:14px;font:500 15px/1.48 system-ui}
.slit-note p{margin:0}
.slit-note .bench-line{display:flex;align-items:center;justify-content:space-between;color:#486961;font-size:.88em}
.slit-note .bench-line span[aria-current]{color:#123c3a;font-weight:800;box-shadow:0 2px #c45829}
.slit-note .bench-line i{background:#87a29a;block-size:1px;flex:1;margin:0 6px;position:relative}
.slit-note .bench-line i::after{content:'';position:absolute;right:0;top:-2px;width:4px;height:4px;border:solid #507d73;border-width:1px 1px 0 0;transform:rotate(45deg)}
.slit-note h3{margin:16px 0 2px;font-size:1.1em}
.slit-note .ledger{display:grid;gap:5px}
.slit-note .line{display:grid;align-items:center;grid-template-columns:1.36fr 1.35fr .74fr .74fr;gap:4px;text-align:center;padding:4px 7px}
.slit-note .line>span{min-width:0}
.slit-note .line>span:first-child{text-align:left}
.slit-note .key{font-size:.86em;color:#446960}
.slit-note button{font:inherit;color:inherit;min-height:44px;border:1px solid #96afa5;border-radius:7px;background:#fff}
.slit-note button.line{line-height:1.32;width:100%;font-weight:680;font-variant-numeric:tabular-nums;text-wrap:balance}
.slit-note button.line[aria-pressed=true]{background:#e0f0e8;box-shadow:inset 0 0 0 1px #196652;border-color:#196652;color:#123e36}
.slit-note button.line[aria-pressed=true]>span:first-child::before{content:'✓ ';color:#12644c}
.slit-note svg{width:100%;border-radius:3px!important;background:#15383e}
.slit-note .note-rule{font-size:.92em;margin:10px 0;color:#294f4a}
.slit-note .bench-actions{display:flex;gap:6px}
.slit-note .bench-actions button{flex:1;padding:5px;font-weight:750}
.slit-note [data-apply]{background:#14604f;color:white;border-color:#14604f}
.slit-note .memo{display:grid;margin-top:14px;gap:4px;font-size:.9em}
.slit-note input{color:#173c36;min-height:44px;padding:4px 8px;min-width:0;width:100%;background:#fffef5;border:1px solid #8c9e93;border-radius:5px;font:500 16px system-ui}
.slit-note :focus-visible{outline:3px solid #bb5625;outline-offset:2px}
@media(max-width:404px),(max-height:660px){
 .slit-note{font-size:14px;padding:9px}
 .slit-note .line{padding:3px 5px;gap:2px;grid-template-columns:1.42fr 1.2fr .73fr .73fr}
 .slit-note h3,.slit-note .memo{margin-top:8px}
 .slit-note .note-rule{margin:6px 0}
 .slit-note .ledger{gap:3px}
 .slit-note .bench-line i{margin:0 4px}
}`;

function chart(bins,peak,row){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 108 34');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','由左到右 36 欄落點數，'+bins.join('、'));
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('fill',['#e9cb8a','#66dace','#f29874'][row]);
  path.setAttribute('d',bins.map((n,i)=>n?'M'+(i*3+.4)+' 32v-'+(n*30/peak).toFixed(2)+'h2.2V32Z':'').join(''));
  svg.append(path);
  return svg;
}
export function mount(root,session,scratch,{record,wall,detector,apply}){
  const current=countColumns(session,false);
  const equal=current.common>0;
  const {counts,common,peak,data}=equal?countColumns(session,true):current;
  let selected=session.mode;
  root.innerHTML=`<style>${style}</style>
    <div class="bench-line" aria-label="室內路線"><span>準備室</span><i></i><span>發射桌</span><i></i><span>比較台</span><i></i><span>紀錄牆</span></div>
    <h3>下一輪想試哪一組？</h3>
    <div class="ledger" role="group" aria-label="選狹縫板">
      <div class="line key"><span>狹縫板</span><span>落點分布</span><span>抄錄</span><span>現在</span></div>
    </div>
    <p class="note-rule" role="status"></p>
    <div class="bench-actions"><button type="button" data-copy>抄下讀值</button><button type="button" data-apply>換上選定的板</button></div>
    <label class="memo">備忘 · 本頁暫存，重整會清空
      <input type="text" maxlength="72" autocomplete="off" placeholder="我猜哪一組會有條紋？">
    </label>`;
  root.querySelectorAll('.bench-line span')[wall?3:detector?2:1].setAttribute('aria-current','step');
  const table=root.querySelector('.ledger');
  const memo=root.querySelector('input');
  memo.value=scratch.memo;
  memo.oninput=()=>{scratch.memo=memo.value;};
  const rows=labKeys.map((id,i)=>{
    const row=document.createElement('button');
    row.type='button';
    row.className='line';
    row.dataset.plate=id;
    row.innerHTML='<span></span><span></span><span data-record></span><span data-current></span>';
    row.firstElementChild.textContent=session.experiments[id].label;
    row.children[1].append(chart(data[i],peak,i));
    row.lastElementChild.textContent=counts[i];
    row.onclick=()=>{selected=id;paint(false);};
    table.append(row);
    return row;
  });
  function paint(copy){
    const saved=record(copy);
    for(const [i,row] of rows.entries()){
      const prior=saved?.[i]??'—';
      row.children[2].textContent=prior;
      row.setAttribute('aria-pressed',String(row.dataset.plate===selected));
      row.setAttribute('aria-label',row.firstElementChild.textContent+'，'+
        (saved?'抄錄 '+prior+' 點':'還沒抄錄')+'，現在 '+counts[i]+' 點');
    }
    const legend=equal?'最少的一組有 '+common+' 點，三列各畫前 '+common+' 點。':
      '各列先畫全部落點。三組都有點後，用相同點數比較。';
    root.querySelector('[role=status]').textContent=(copy?'已抄到牆上。':'')+legend;
  }
  root.querySelector('[data-copy]').onclick=()=>paint(true);
  root.querySelector('[data-apply]').onclick=()=>apply(selected);
  paint(false);
}
