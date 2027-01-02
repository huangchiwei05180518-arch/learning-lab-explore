export const overlaySpecs=Object.freeze({min:-9,max:9,initial:-7,padWidth:8,contactWidth:4});
const {min,max,initial,padWidth,contactWidth}=overlaySpecs;

export function evaluateOverlay(raw){
 const n=typeof raw==='number'||typeof raw==='string'&&raw.trim()?Number(raw):NaN;
 const offset=Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):initial;
 const pad=[-padWidth/2,padWidth/2], contact=[offset-contactWidth/2,offset+contactWidth/2];
 const from=Math.max(pad[0],contact[0]),to=Math.min(pad[1],contact[1]),overlap=Math.max(0,to-from);
 const match=overlap===contactWidth?'full':overlap>0?'partial':'miss';
 return {offset,pad,contact,overlap,coverage:Math.round(100*overlap/contactWidth),match,connectedInModel:match==='full'};
}
const gridScale=18, mid=220;
let seq=0;
const x=position=>mid+position*gridScale;
const dir=offset=>offset===0?'零偏移':offset<0?'向左 '+(-offset)+' 格':'向右 '+offset+' 格';
const states={
 full:['完整覆蓋','示意接通','上層接點完全落在下層焊墊內，符合這個模型的接通規則。'],
 partial:['部分重疊','模型未判接通','上層接點有一部分落在焊墊外；有重疊不代表符合本模型的完整覆蓋規則。'],
 miss:['沒有重疊','模型未判接通','兩層沒有重疊面積。即使只碰到邊緣，這個模型也不算重疊。']
};
function diagram(tag){
 return `<svg viewBox="0 0 440 225" role="img" aria-labelledby="${tag}-art-label ${tag}-art-desc">
 <title id="${tag}-art-label">兩層接點的俯視位置</title>
 <desc id="${tag}-art-desc" data-wf="desc"></desc>
 <defs><pattern id="${tag}-grid" width="18" height="18" patternUnits="userSpaceOnUse" x="4" y="0"><path d="M 18 0 H 0 V 18" fill="none" stroke="#233e4b" stroke-width="1"/></pattern>
 <pattern id="${tag}-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M 2 0 V 7" stroke="#fef3bb" stroke-width="2.2"/></pattern></defs>
 <rect width="440" height="225" rx="15" fill="#122a37"/>
 <rect x="22" y="32" width="396" height="156" rx="8" fill="url(#${tag}-grid)" stroke="#2b4956"/>
 <line x1="220" y1="37" x2="220" y2="183" stroke="#b7c6c8" stroke-dasharray="4 5"/>
 <rect x="148" y="65" width="144" height="91" rx="4" fill="#2c8f85" stroke="#8fe0d0" stroke-width="2.4"/>
 <rect data-wf="intersection" x="0" y="80" width="0" height="61" fill="url(#${tag}-hatch)"/>
 <rect data-wf="contact" x="0" y="80" width="72" height="61" rx="4" fill="#e8b458" fill-opacity=".22" stroke="#ffd679" stroke-width="3" stroke-dasharray="8 4"/>
 <text x="220" y="207" fill="#d5e7ea" text-anchor="middle" font-size="15" font-family="system-ui,sans-serif">焊墊中心</text>
 </svg>`;
}
export function mountWaferOverlay(host,{onChange,initialOffset=initial}={}){
 if(!host?.ownerDocument)throw new TypeError('A host Element is required');
 const tag='wf-overlay-'+(++seq), root=host.ownerDocument.createElement('section');
 root.className='wf-overlay';root.setAttribute('aria-labelledby',tag+'-title');
 root.innerHTML=`<header><p class="wf-kicker">知識島嶼 · 半導體教學</p><h1 id="${tag}-title">晶圓對位</h1>
 <p>晶片一層一層製作。下一層的位置偏了，接點就可能落不到預定的焊墊上。</p></header>
 <div class="wf-work"><div class="wf-figure">${diagram(tag)}
 <ul class="wf-key" aria-label="圖例"><li><i class="wf-pad" aria-hidden="true"></i>下層焊墊</li><li><i class="wf-contact" aria-hidden="true"></i>上層接點</li><li><i class="wf-overlap" aria-hidden="true"></i>重疊區</li></ul></div>
 <div class="wf-operate"><p class="wf-task" id="${tag}-help"><strong>試一試：</strong>先讓接點完全落在焊墊內，再移到只重疊一小部分。兩種情況的判定一樣嗎？</p>
 <div class="wf-value"><label for="${tag}-range">上層左右偏移</label><span class="wf-readout" data-wf="display"></span></div>
 <input data-wf="slider" id="${tag}-range" aria-describedby="${tag}-help" type="range" min="${min}" max="${max}" step="1">
 <div class="wf-ticks" aria-hidden="true"><span>左 9 格</span><span>0</span><span>右 9 格</span></div>
 <div class="wf-result" data-wf="result" role="status" aria-live="polite" aria-atomic="true"><b data-wf="verdict"></b><small data-wf="reason"></small></div>
 <button type="button" data-wf="reset">回到起始位置</button></div></div>
 <footer><p>水平單軸、等比例矩形，是教學模型而非實際製程。格數不是真實尺寸；不代表電氣量測、製程容差或良率。</p>
 <details><summary>參考資料與模型限制</summary><p>教育情境參考<a href="https://www.nmns.edu.tw/ch/exhibitions/galleries/science-center/the-world-of-semiconductors/">科博館《半導體的世界》</a>；層與層之間的位置對準概念參考 <a href="https://www.asml.com/en/technology/lithography-principles/measuring-accuracy">ASML 的曝光量測說明</a>。此為原創模型，不是科博館展品復刻、聯名或實際晶圓廠配置。</p></details></footer>`;
 host.replaceChildren(root);
 const nodes=Object.fromEntries([...root.querySelectorAll('[data-wf]')].map(n=>[n.dataset.wf,n]));
 const resetOffset=evaluateOverlay(initialOffset).offset;
 let state,disposed=false;
 function setOffset(value){
  if(disposed)return null;
  const next=evaluateOverlay(value),dirty=next.offset!==state?.offset;
  if(!dirty)return next;
  state=next;
  const label=dir(state.offset);
  nodes.slider.value=String(state.offset);
  nodes.slider.setAttribute('aria-valuetext',label+'；'+states[state.match][0]);
  nodes.display.textContent=label;
  nodes.contact.setAttribute('x',String(x(state.contact[0])));
  nodes.intersection.setAttribute('x',String(x(Math.max(state.pad[0],state.contact[0]))));
  nodes.intersection.setAttribute('width',String(state.overlap*gridScale));
  nodes.desc.textContent='上層接點'+label+'，'+states[state.match][0]+'。';
  const [title,verdict,reason]=states[state.match];
  nodes.result.dataset.state=state.match;
  nodes.verdict.textContent=title+'｜'+verdict;
  nodes.reason.textContent=reason;
  onChange?.(evaluateOverlay(state.offset));
  return next;
 }
 const input=()=>setOffset(nodes.slider.value),reset=()=>setOffset(resetOffset);
 nodes.slider.addEventListener('input',input);nodes.reset.addEventListener('click',reset);
 setOffset(resetOffset);
 return {getState:()=>disposed?null:evaluateOverlay(state.offset),setOffset,reset,destroy(){
  if(disposed)return;
  disposed=true;
  nodes.slider.removeEventListener('input',input);nodes.reset.removeEventListener('click',reset);root.remove();
 }};
}
