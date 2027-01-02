// A second, local observation on the same far-field detector. The label rate
// mixes two *ensembles*, never assigning an unobserved electron to a slit.
// A and B have equal sample sizes; the original three buffers are read-only.
export const windows=[[.42,.46],[.54,.58]];
const sizes=[100,400,800],rates=[0,25,50,75,100];
const inside=([x])=>windows.some(([lo,hi])=>lo<=x&&x<hi);
const dot=trial=>[trial.sample(),.06+.88*Math.random()];

export function prepare(session,repeat=false){
  const {double,marked}=session.experiments;
  // Reuse already registered endpoints. New samples and the partially
  // marked series stay at this instrument. Sliding back restores the old
  // points instead of re-rolling the random sample at every input event.
  const bank=(source,fresh)=>Array.from({length:sizes.at(-1)},(_,k)=>
    (!fresh&&source.hits[k])||dot(source));
  const reference=bank(double,repeat),recorded=bank(marked,repeat),plain=bank(double,true);
  // Shuffle within each block so all available sizes give exact proportions.
  const rank=[];
  for(let n=0;n<reference.length;n+=100){
    const block=Array.from({length:100},(_,i)=>i);
    for(let i=99;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [block[i],block[j]]=[block[j],block[i]];
    }
    rank.push(...block);
  }
  return {reference,recorded,plain,rank};
}

export function observe(bank,size,rate){
  if(!sizes.includes(size)||!rates.includes(rate))throw new RangeError('marker controls');
  const a=bank.reference.slice(0,size);
  const b=bank.rank.slice(0,size).map((r,i)=>r<rate?bank.recorded[i]:bank.plain[i]);
  const upper=a.filter(inside).length,lower=b.filter(inside).length;
  return {size,rate,upper,lower,rows:[a,b],windows};
}

export function reading({size,rate,upper,lower}){
  return '每排 '+size+' 點，下排標記 '+rate+'%。框內上排 '+upper+'、下排 '+lower+' 點。';
}
function snapshot({size,rate,upper,lower}){return {size,rate,upper,lower};}
export function mount(root,session,trial,render,back,flat=false,onResult){
  root.innerHTML=panel;
  const find=s=>root.querySelector(s);
  const ask=find('.mb-ask'),test=find('.mb-test'),size=find('select'),rate=find('input');
  const done=find('.mb-save'),again=find('.mb-again');
  const board=find('.mb-board');
  board.hidden=!flat;
  size.value=String(trial.size??400);
  rate.value=String(trial.rate??100);
  if(flat)find('.mb-back').textContent='收起備援';
  // No path information or lower distribution is created during prediction.
  function draw(repaint=true){
    const active=!!trial.guess;
    ask.hidden=active;
    test.hidden=!active;
    // Do not even sample the probe before the visitor predicts.
    if(!active){
      const base=session.experiments.double,reference=base.hits.slice(0,400);
      while(reference.length<400)reference.push(dot(base));
      trial.reference=reference;
      const partial={rows:[reference,[]],windows};
      if(flat)plot(board,partial);
      else render(partial);
      return;
    }
    if(!trial.bank){
      trial.bank=prepare(session);
      trial.bank.reference.splice(0,trial.reference.length,...trial.reference);
      delete trial.reference;
    }
    const view=observe(trial.bank,Number(size.value),rate.valueAsNumber);
    const {upper,lower}=view;
    const result=snapshot(view);
    trial.size=result.size;trial.rate=result.rate;trial.current=result;
    find('.mb-rate').textContent=result.rate+'%';
    rate.setAttribute('aria-valuetext','下排 '+result.rate+'% 的電子留有路徑標記');
    find('.mb-upper').textContent=upper;
    find('.mb-lower').textContent=lower;
    const change=lower-upper;
    find('.mb-diff').textContent=change?'這次下排'+(change>0?'多':'少')+' '+Math.abs(change)+' 點':'這次兩排一樣多';
    find('.mb-test .mb-prompt').textContent=trial.rate===0?
      '兩排都沒標記，隨機落點仍會有差。':
      '上排不標記。標記愈多，暗帶通常愈淡。';
    const summary=find('.mb-saved'),prev=trial.previous;
    summary.textContent=prev?'已記 '+prev.size+' 點／'+prev.rate+'%　上 '+prev.upper+'、下 '+prev.lower:'預測下排'+trial.guess+'。試調標記比例。';
    summary.toggleAttribute('data-saved',!!prev);
    const match=prev&&trial.savedRound===trial.round&&prev.rate===trial.rate&&prev.size===trial.size;
    done.textContent=match?'已記下':'記一筆';
    done.setAttribute('aria-disabled',String(!!match));
    onResult?.(trial);
    if(!repaint)return;
    if(flat)plot(board,view);
    else render(view);
  }
  for(const button of ask.querySelectorAll('button'))button.onclick=()=>{
    trial.guess=button.textContent;
    draw();rate.focus({preventScroll:true});
  };
  size.onchange=rate.oninput=()=>draw();
  done.onclick=()=>{
    if(done.getAttribute('aria-disabled')==='true')return;
    trial.previous=snapshot(trial.current);trial.savedRound=trial.round;
    draw(false);
  };
  again.onclick=()=>{trial.round=(trial.round||0)+1;trial.bank=prepare(session,true);draw();};
  find('.mb-back').onclick=back;
  draw();
  (trial.guess?rate:ask.querySelector('button')).focus({preventScroll:true});
}

// The fallback is explicitly labelled and invoked only on an unavailable
// 3D apparatus. Counts and point positions come from the same data model.
function plot(canvas,{rows,windows}){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.fillStyle='#102736';ctx.fillRect(0,0,w,h);
  for(const [a,b]of windows){
    ctx.fillStyle='#3f5761';ctx.fillRect(w*a,0,w*(b-a),h);
    ctx.strokeStyle='#fdf6e2';ctx.lineWidth=2;ctx.strokeRect(w*a,1,w*(b-a),h-2);
  }
  ctx.fillStyle='#fdf6e2';ctx.fillRect(0,h/2-1,w,2);
  for(const [i,row]of rows.entries()){
    ctx.fillStyle=i?'#ffbd76':'#85f1d8';
    for(const [x,y]of row)ctx.fillRect(w*x-1.5,(y+i)*h/2-1.5,3,3);
  }
}
const panel=`
  <style>
    .marker-bench{display:grid;gap:6px;font-size:.92rem;color:#183d39;line-height:1.4;min-width:0}
    .marker-bench [hidden]{display:none!important}
    .marker-bench :is(button,select){font:inherit;font-weight:700;min-width:44px;min-height:44px;
      color:inherit;border:1px solid #7c9990;background:#fffdf7;border-radius:6px;padding:4px 9px}
    .marker-bench button:focus-visible,.marker-bench input:focus-visible{outline:3px solid #bc5a32;outline-offset:1px}
    .marker-bench .mb-save[aria-disabled=true]{opacity:.69}
    .marker-bench .mb-prompt{font-weight:700;line-height:1.5;text-wrap:pretty}
    .marker-bench .mb-ask,.marker-bench .mb-test{display:grid;gap:7px}
    .marker-bench .mb-choices,.marker-bench .mb-head,.marker-bench .mb-counts,.marker-bench .mb-controls,
    .marker-bench .mb-actions{display:flex;gap:7px;align-items:center}
    .marker-bench .mb-head{justify-content:space-between}
    #exhibit-body:has(>.marker-bench:not([hidden]))>:not(.marker-bench){display:none}
    .marker-bench .mb-choices button{flex:1}
    .marker-bench .mb-back{font-size:.84rem;line-height:1.1;padding:4px 7px}
    .marker-bench .mb-proportion{display:flex;align-items:center;gap:8px;flex:1 0 156px;white-space:nowrap}
    .marker-bench input{min-width:50px;width:100%;height:44px;flex:1;accent-color:#185d51;margin:0;touch-action:pan-y}
    .marker-bench .mb-rate{min-width:3em;text-align:right;font-weight:750;font-variant-numeric:tabular-nums}
    .marker-bench .mb-size{display:flex;align-items:center;gap:5px}
    .marker-bench select{padding:3px}
    .marker-bench .mb-counts{background:#15333c;color:#fff9ea;padding:6px 10px;border-radius:7px;justify-content:space-between;flex-wrap:wrap;
      font-weight:620;font-variant-numeric:tabular-nums}
    .marker-bench .mb-counts b{font-size:1.14em;font-weight:800}
    .marker-bench .mb-upper{color:#8afce8}
    .marker-bench .mb-lower{color:#ffca84}
    .marker-bench .mb-saved{font-variant-numeric:tabular-nums;text-wrap:pretty}
    .marker-bench .mb-saved[data-saved]{border-left:3px solid #b87732;padding-inline-start:6px}
    .marker-bench .mb-board{display:block;position:static;max-height:30vh;width:100%;border-radius:6px}
    .marker-bench .mb-actions button:first-child,.marker-bench .mb-choices button:hover{color:white;background:#115c51}
    #city-lab[data-pair] .lab-simple-controls>:not(.lab-secondary,#lab-exit),
    #city-scene:has(#city-lab[data-pair]) .lesson-trail{display:none!important}
    #city-lab[data-pair] .lab-simple-controls{margin-top:5px}
    #city-lab[data-pair]>:is(#lab-feedback,#lab-caption){display:none!important}
    #city-lab[data-pair] .marker-bench{order:-1}
    @media(min-width:950px) and (min-height:506px){
      .marker-bench .mb-test{grid-template-columns:minmax(325px,1.5fr) minmax(290px,1fr) auto;align-items:center;gap:9px}
      .marker-bench .mb-ask{grid-template-columns:minmax(260px,1.4fr) 1fr;align-items:center}
      .marker-bench .mb-controls,.marker-bench .mb-counts{grid-column:1}
      .marker-bench .mb-actions{grid-column:3;grid-row:1 / 3}
      .marker-bench .mb-actions button{white-space:nowrap}
      .marker-bench .mb-saved{grid-column:2;grid-row:2}
      .marker-bench .mb-prompt{grid-column:2;grid-row:1}
      #exhibit .marker-bench :is(.mb-test,.mb-ask){display:grid;grid-template-columns:1fr}
      #exhibit .marker-bench .mb-test>*{grid-column:auto;grid-row:auto}
    }
    @media(max-width:949px),(max-height:505px){
      .marker-bench{font-size:14px;gap:3px}
      .marker-bench .mb-test{gap:4px}
      .marker-bench .mb-counts{gap:5px;padding:4px 6px}
      .marker-bench .mb-saved{font-size:13px}
      .marker-bench .mb-actions button{flex:1;font-size:14px;padding:3px}
      .marker-bench .mb-proportion{gap:4px;flex-basis:140px}
      .marker-bench .mb-actions{gap:4px}
      .marker-bench .mb-head{font-size:14px}
      #city-lab[data-pair]{padding:5px 7px}
      #city-lab[data-pair] .lab-simple-controls{margin-top:3px}
      #city-lab[data-pair] .lab-secondary{gap:5px}
      .marker-bench .mb-test .mb-prompt{font-size:13px}
      .marker-bench .mb-controls{gap:4px}
    }
    @media (max-width:670px) and (max-height:380px){
      .marker-bench .mb-controls{font-size:13px}
      .marker-bench .mb-proportion{flex-basis:120px}
      .marker-bench .mb-size{gap:2px}
      .marker-bench .mb-rate{min-width:2.8em}
      .marker-bench input{min-width:44px}
      .marker-bench .mb-counts{font-size:12.5px;padding:4px;gap:3px}
    }
  </style>
  <div class="mb-head"><strong>實驗二　觀測效應</strong><button type="button" class="mb-back">回雙縫</button></div>
  <canvas class="mb-board" width="600" height="282" aria-label="平面備援。上下排落點與兩條觀察區。" hidden></canvas>
  <div class="mb-ask">
    <div class="mb-prompt">白框對準上排暗帶。上排不標記，下排都留路徑標記。下排框內會有更多點嗎？</div>
    <div class="mb-choices" role="group" aria-label="先猜下排的落點"><button type="button">更多</button><button type="button">差不多</button><button type="button">更少</button></div>
  </div>
  <div class="mb-test" hidden>
    <div class="mb-controls">
      <label class="mb-proportion">下排標記<input type="range" min="0" max="100" step="25" aria-label="下排路徑標記比例"><span class="mb-rate"></span></label>
      <label class="mb-size">每排<select aria-label="每排電子數"><option>100</option><option>400</option><option>800</option></select></label>
    </div>
    <div class="mb-counts" role="status" aria-live="polite"><span>框內　上 <b class="mb-upper"></b></span><span>下 <b class="mb-lower"></b></span><span class="mb-diff"></span></div>
    <div class="mb-prompt"></div>
    <div class="mb-saved"></div>
    <div class="mb-actions"><button type="button" class="mb-save">記一筆</button><button type="button" class="mb-again">重新取樣</button></div>
  </div>`;
