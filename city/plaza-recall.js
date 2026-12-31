// The action marks are the only prerequisites. This module loads on request,
// never at the plaza, on a street crossing, or on the fifth power stop.
import {stops,nextInPlaza} from './first-route.js?v=island-streets-1';
import {plazaSeal} from './challenge-labels.js?v=1';
import {learned,complete} from './learning-record.js';

const memories=[
  ['一顆亮點','你在哪裡逐顆發射電子，看落點慢慢累積？','想想狹縫旁的接收屏。'],
  ['一條銅邊','你在哪裡沿《迴帶》的邊繞回起點？','想想雕塑區的那座銅環。'],
  ['一盞燈','你在哪裡從發電設備一路走到亮起的檯燈？','想想輸電、變電和配電的模型。']
];

// Three small original spot illustrations. The first shows only detections
// on a screen. The dots are a memory cue, not reconstructed data or tracks.
const art=[
  `<path d="M40 37 204 17 219 29V128L48 141 40 132Z" fill="#446977" stroke="#a6ccd1" stroke-width="2"/>
   <path d="M40 37 204 17V120L40 132Z" fill="#123843" stroke="#78b4c1" stroke-width="2"/>
   <path d="M48 43 196 26V112L48 124Z" fill="#09283a"/>
   <g fill="none" stroke="#6da4b3" opacity=".35">
     <path d="M48 63 196 47M48 84 196 69M48 104 196 90M84 39V121M122 34V118M160 30V115"/>
   </g>
   <path d="M68 74h1m3 21h1m21-40h1m-5 9h1m6 18h1m-5 20h1m23 9h1m2-13h2m-4-21h1m4-18h1m-4-12h1m8 18h1m-5 27h1m6 15h1m16-29h1m-3-24h1m5 40h1m5-25h1m-4-31h1m23 17h1m-4 24h1" stroke="#85e4d4" stroke-linecap="round" stroke-width="4"/>
   <circle cx="122" cy="81" r="19" fill="url(#pr-hot)"/><circle cx="122" cy="81" r="4" fill="white"/>`,
  `<path d="M49 129 138 116 205 127 112 141Z" fill="#abc4b6" opacity=".4"/>
   <path d="M49 129V135L112 148 205 134V127L112 141Z" fill="#4b7471"/>
   <path d="M79 57C93 7 166 2 187 62 201 101 163 135 124 130L132 97C163 90 159 53 131 41Q106 30 79 57Z" fill="url(#pr-copper)"/>
   <path d="M79 57C51 90 74 134 124 130C157 129 177 109 184 93L151 81C138 122 85 106 79 57Z" fill="url(#pr-edge)"/>
   <path d="M184 93C161 143 86 139 72 102Q61 79 79 57C92 8 165 3 187 62" fill="none" stroke="#ffd595" stroke-width="2.4"/>
   <path d="M79 57C85 107 138 122 151 81" fill="none" stroke="#c57742" stroke-width="2"/>
   <circle cx="184" cy="93" r="7" fill="#1c907a" stroke="white" stroke-width="3"/>`,
  `<ellipse cx="136" cy="123" rx="89" ry="14" fill="#ffcd63" opacity=".34"/>
   <path d="M50 125H224" stroke="#e6bc78" stroke-width="2"/>
   <path d="M105 111 76 73 138 27 158 41" fill="none" stroke="#ffbb60" stroke-linecap="round" stroke-width="9"/>
   <path d="M105 111 76 73 138 27 158 41" fill="none" stroke="#815538" stroke-width="3"/>
   <path d="M76 74h1M138 27h1" stroke="#e3984e" stroke-linecap="round" stroke-width="16"/>
   <path d="M76 74h1M138 27h1" stroke="#fce5a9" stroke-linecap="round" stroke-width="7"/>
   <path d="M73 124V117Q73 109 84 109H127Q137 109 137 117V124Z" fill="#5da694" stroke="#9fdec4" stroke-width="2"/>
   <path d="M134 71 209 122 92 122 181 50Z" fill="#ffde81" opacity=".34"/>
   <circle cx="161" cy="63" r="44" fill="url(#pr-hot)"/><circle cx="161" cy="63" r="14" fill="#fff7c8"/>
   <path d="M130 76Q125 37 150 34Q174 22 191 56Z" fill="#41987e" stroke="#96dabe" stroke-width="2"/>
   <path d="M130 76 191 56" stroke="#fff2ad" stroke-linecap="round" stroke-width="5"/>`
];
function illustration(index){
  const one=index>=0;
  const objects=one?art[index]:art.map((shape,i)=>`<g transform="translate(${i*242} 0)">${shape}</g>`).join('');
  return `<svg viewBox="0 0 ${one?256:740} 160" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="pr-copper" x2=".6" y2="1"><stop stop-color="#ffca81"/><stop offset=".45" stop-color="#d57d49"/><stop offset="1" stop-color="#783121"/></linearGradient>
      <linearGradient id="pr-edge" x1="0" y1="1" x2="1" y2=".75"><stop stop-color="#d27f54"/><stop offset=".48" stop-color="#9b482e"/><stop offset="1" stop-color="#f6ab66"/></linearGradient>
      <radialGradient id="pr-hot"><stop stop-color="#ffe789"/><stop offset="1" stop-color="#ffd65e" stop-opacity="0"/></radialGradient>
    </defs>${objects}</svg>`;
}

export function showPlazaRecall({pause,resume,visit}){
  const view=document.createElement('dialog');
  view.id='plaza-recall';
  view.setAttribute('aria-labelledby','pr-title');
  view.innerHTML=`<style>${style}</style>
    <header><h2 id="pr-title">${plazaSeal.name}</h2><button data-close type="button">關閉</button></header>
    <section><div class="pr-art"></div>
      <div class="pr-activity"><small></small><h3 tabindex="-1"></h3><div class="pr-options"></div>
        <p role="status"></p>
      </div>
    </section>`;
  const q=sel=>view.querySelector(sel);
  const choices=q('.pr-options'),prompt=q('h3'),note=q('p');
  const close=()=>view.close();
  let destination;
  function button(label,run){
    const node=document.createElement('button');
    node.type='button';
    node.textContent=label;
    node.onclick=run;
    choices.append(node);
    return node;
  }
  function draw(step,tag,title,help=''){
    view.dataset.step=step;
    q('.pr-art').innerHTML=illustration(typeof step==='number'?step:-1);
    q('small').textContent=tag;
    prompt.textContent=title;
    note.textContent=help;
    choices.replaceChildren();
  }
  function ask(i){
    const pending=nextInPlaza();
    if(pending){
      const [id,name,,action]=pending;
      draw('pending','下一站 · '+name,action,'完成三站的操作，就能回想。');
      button('前往'+name,()=>{destination=id;close();});
    }else if(i===stops.length){
      const again=learned(plazaSeal.id);
      if(!again)complete(plazaSeal.id,true);
      draw('done',again?'三站都想起來了':'已蓋章 · '+plazaSeal.name,'亮點、銅邊、燈，都找對了。');
      button('繼續自由逛',close);
    }else{
      const [clue,title,hint]=memories[i];
      draw(i,`回想 ${i+1} / ${stops.length}　${clue}`,title);
      // Keep the buttons stationary without simply numbering the answers
      // in the same order as the walk.
      for(const [id,name] of [...stops.slice(1),stops[0]]){
        const item=button(name,()=>{
          if(nextInPlaza())return ask(0);
          if(id===stops[i][0])return ask(i+1);
          item.dataset.retry='';
          note.textContent=hint+'再選一次。';
        });
        item.dataset.place=id;
      }
    }
    if(view.open)prompt.focus({preventScroll:true});
  }
  q('[data-close]').onclick=close;
  view.addEventListener('keydown',e=>e.stopPropagation());
  view.addEventListener('close',()=>{
    view.remove();
    resume();
    if(destination)visit(destination);
  },{once:true});
  ask(0);
  document.getElementById('city-scene').append(view);
  view.showModal();
  pause();
  prompt.focus({preventScroll:true});
}

const style=`
#plaza-recall{
  color:#143d39;background:#fbfaf2;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;
  margin:auto;padding:0;border:1px solid #c4d6c9;border-radius:18px;
  max-width:none;max-height:calc(100dvh - 20px);width:min(610px,100% - 26px);
  box-shadow:0 24px 72px #081e2873;font:540 16px/1.5 system-ui;text-align:left
}
#plaza-recall::backdrop{background:rgba(5,30,31,.62)}
#plaza-recall :is(h2,h3,p){margin:0;color:inherit;line-height:1.42;letter-spacing:0}
#plaza-recall header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 15px;border-bottom:1px solid #c0cec6}
#plaza-recall h2{font-size:18px}
#plaza-recall h3{font-size:18px;min-height:2.85em;outline:0;text-wrap:pretty}
#plaza-recall :is(button,small){font:730 14px/1.35 system-ui}
#plaza-recall button{box-sizing:border-box;padding:6px 12px;border-radius:9px;min-height:44px;color:#163f3a;background:none;border:1px solid #92b6aa;cursor:pointer}
#plaza-recall section{display:grid;grid-template-columns:43% 1fr}
#plaza-recall .pr-art{
  display:grid;place-items:center;overflow:hidden;position:relative;
  background:radial-gradient(ellipse at 50% 66%,#25625d,#0f343d 70%);
}
#plaza-recall .pr-art:before{
  content:'';position:absolute;inset:0;
  background:radial-gradient(#99b6a440 1px,transparent 1px) 0 0/16px 16px
}
#plaza-recall svg{position:relative;width:100%;height:auto}
#plaza-recall .pr-activity{min-width:0;display:grid;align-content:center;gap:9px;padding:18px 20px}
#plaza-recall small{color:#974522;letter-spacing:.03em}
#plaza-recall .pr-options{display:grid;gap:7px}
#plaza-recall .pr-options button{display:flex;align-items:center;justify-content:space-between;background:white;font-size:16px}
#plaza-recall .pr-options button::after{content:'›';font-size:19px}
#plaza-recall .pr-options button[data-retry]{background:#f8ebd8;color:#823816;border-color:#bb8963}
#plaza-recall button:is(:focus-visible,:active),#plaza-recall button:only-child{background:#10594d;color:white;border-color:#10594d}
#plaza-recall p{color:#864221;font-size:14px}
#plaza-recall .pr-activity:has([data-place]) p{min-height:2.85em}
#plaza-recall:is([data-step=done],[data-step=pending]){width:min(432px,100% - 26px)}
#plaza-recall:is([data-step=done],[data-step=pending]) section{grid-template-columns:1fr}
#plaza-recall:is([data-step=done],[data-step=pending]) h3{min-height:0}
#plaza-recall:is([data-step=done],[data-step=pending]) .pr-art{padding:13px}
#plaza-recall .pr-activity:has(button:only-child) p:empty{display:none}
@media(hover:hover){#plaza-recall button:hover{color:white;background:#155f55}}
@media(max-width:560px){
  #plaza-recall{width:min(388px,100% - 24px)}
  #plaza-recall header{padding:5px 12px}
  #plaza-recall section{grid-template-columns:1fr}
  #plaza-recall .pr-art svg{height:clamp(104px,20dvh,172px)}
  #plaza-recall:is([data-step=done],[data-step=pending]) .pr-art svg{height:auto}
  #plaza-recall .pr-activity{padding:13px 14px;gap:7px}
}
@media(max-height:600px){
  #plaza-recall .pr-activity{padding:9px 14px;gap:5px}
  #plaza-recall h3{font-size:17px}
  #plaza-recall header{padding-block:4px}
  #plaza-recall .pr-options{gap:5px}
}
@media(min-width:561px) and (max-height:450px){
  #plaza-recall{width:min(681px,100% - 22px);max-height:calc(100dvh - 10px)}
  #plaza-recall section{grid-template-columns:37% 1fr}
  #plaza-recall header{padding-block:2px}
  #plaza-recall h3,#plaza-recall .pr-activity:has([data-place]) p{min-height:1.45em}
  #plaza-recall:is([data-step=done],[data-step=pending]) .pr-art{padding:5px}
}
`;
