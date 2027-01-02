// Clues refer to existing actions. Titles, sources and credit come from the
// passport itself. A hint must never create a target, a location or a stamp.
export const packs=[
  ['廣場',[
    ['electron-slits','比較','每次只發射一顆，牆上的落點會排成什麼花紋？','找兩道窄縫。打開三組比較，讓每組累積至少 400 個落點。'],
    ['city-museum-ribbon','沿著走','有條帶子扭了半圈。沿同一條邊走，何時才會回到原點？','找會扭轉的展品。到了另一側別停，繼續沿邊回到起點。'],
    ['city-power-five-stations','追到終點','一盞燈的電從哪裡來？沿著供電路線走完五站。','從發電那端開始，在每一站操作，一路走到燈具。']
  ]],
  ['街區',[
    ['fire-intake','分清楚','鈴聲響起後，報案人看見了什麼？哪一點還不知道？','找紅色車庫旁的接報桌。用通報裡的資訊完成交接。'],
    ['fire-orders','重分配','工單改版了。要怎麼分配有限的點數，才能讓三欄都過關？','先接報，再看最新一張工單。比較天候更新前後的水滴點數。'],
    ['civic-crossing','疏通','三列棋子在路口排隊。能在五回合內把隊伍清空嗎？','找到有號誌的桌上模型。留意下一回合新增的棋子。']
  ]],
  ['控制室',[
    ['weather','預報','風一直往東吹。等一會兒，雲會遮住發射場嗎？','找管天氣的那一桌，調風速和等待秒數。先猜，再跑預報。'],
    ['missionBoard','推算','引擎停了，火箭還會往上衝多高？','找往上的速度，試著改關機高度。選一個範圍再驗算。'],
    ['tracking','比對','同一個高度，飛船往前的速度夠它繞圓飛行嗎？','先推算最高點，再到另一張桌子比較水平速度和圓軌道速度。']
  ]],
  ['太空站',[
    ['hatch','量一量','一扇艙蓋隔著兩邊的空氣。哪邊推得比較用力？','停靠後找壓力表。改飛船氣壓，先猜方向再量壓差。'],
    ['air','試一天','艙裡多住一個人，處理呼出氣體的機器還忙得過來嗎？','找主走廊的濾床。改人數，選一個預測，再讓設備跑一天。'],
    ['microgravity','放手','兩顆球一起放手，哪一顆會先碰到底？','找走廊側邊的實驗艙。改 B 盒是否一起落下，先猜再試。']
  ]]
];
const letters='ABCD';
// Keep the current page while the visitor tries a clue. Reload starts fresh.
let last;
export function showDiscovery({box,note,goals,learned,station,district}){
  const group=document.createElement('div'),cards=document.createElement('div');
  group.className='pp-packs';
  group.setAttribute('role','group');group.setAttribute('aria-label','選一區找線索');
  const style=document.createElement('style');style.textContent=css;
  box.replaceChildren(style,group,cards);
  let index=last??(station?3:district==='spaceport'?2:['fire','civic'].includes(district)?1:0);
  const buttons=packs.map((pack,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.onclick=()=>{last=index=i;draw();box.scrollTop=0;};
    group.append(button);return button;
  });
  function draw(){
    const focus=document.activeElement;
    const opened=new Set(Array.from(cards.querySelectorAll('details[open]'),d=>d.dataset.hint));
    const at=box.scrollTop;
    const prev=focus?.closest('details')?.dataset.hint;
    buttons.forEach((button,i)=>{
      const [title,list]=packs[i];
      const n=list.filter(([id])=>learned(id)).length;
      button.textContent=title+' '+n+'/'+list.length;
      button.setAttribute('aria-pressed',String(index===i));
    });
    const [title,list]=packs[index];
    const n=list.filter(([id])=>learned(id)).length;
    note.textContent=title+' · '+(n===list.length?'三張都找到了。可以換一區繼續逛。': '照線索去試，完成操作就會揭曉。');
    cards.replaceChildren();
    for(const [i,[id,verb,clue,hint]] of list.entries()){
      const goal=goals.find(g=>g.id===id);
      const earned=learned(id);
      const card=document.createElement('section');
      card.className='pp-clue';card.dataset.clue=id;
      card.toggleAttribute('data-earned',earned);
      const mark=document.createElement('span');
      mark.className='pp-ticket';mark.textContent=earned?'✓':letters[index]+'0'+(i+1);
      const headline=document.createElement('strong'),text=document.createElement('p');
      headline.textContent=earned?goal.name:verb;
      text.textContent=earned?goal.source+' · 已完成':clue;
      const details=document.createElement('details'),summary=document.createElement('summary');
      details.dataset.hint=id;
      summary.textContent=earned?'回看線索':'再給我一個提示';
      details.append(summary,earned?verb+'　'+clue:hint);
      details.open=opened.has(id);
      card.append(mark,headline,text,details);
      cards.append(card);
      if(prev===id)summary.focus({preventScroll:true});
    }
    box.scrollTop=at;
  }
  draw();
  window.addEventListener('island-learned',draw);
  return ()=>window.removeEventListener('island-learned',draw);
}

const css=`
.island-passport .pp-packs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:0 0 9px}
.island-passport .pp-packs button{padding:5px 2px;line-height:1.3}
.island-passport .pp-packs button[aria-pressed=true]{color:#143e34;border-color:#4d9080;background:#daefe1}
.island-passport .pp-clue{position:relative;margin-bottom:8px;padding:12px 14px 5px 73px;border:1px solid #c8d7c9;border-radius:14px;background:#fffef8;color:#284b43}
.island-passport .pp-ticket{position:absolute;inset:14px auto auto 12px;width:47px;height:56px;display:grid;place-items:center;color:#6d501d;border:1px dashed #a57732;border-radius:22px 22px 7px 7px;font:750 16px system-ui;letter-spacing:.06em;background:#fff1d5}
.island-passport .pp-clue[data-earned]{border-color:#afd3bd;background:#edf6ef}
.island-passport [data-earned] .pp-ticket{background:#125948;color:#ffe19a;border-style:solid;border-color:transparent;font-size:24px;box-shadow:inset 0 0 0 3px #125948,inset 0 0 0 4px #eeb043}
.island-passport .pp-clue strong{font-size:17px;color:#173f34}
.island-passport .pp-clue p{margin:3px 0 1px;line-height:1.48;color:#25493f}
.island-passport .pp-clue details{border-top:1px dashed #cad7cd;color:#594f2f;font-size:14px}
.island-passport .pp-clue details[open]{padding-bottom:8px}
.island-passport .pp-clue summary{display:list-item;line-height:22px;min-height:44px;padding-block:11px;color:#176153;cursor:pointer;font-weight:700}
.island-passport .pp-clue summary:focus-visible{outline:3px solid #d58321;outline-offset:-3px}
@media(max-width:420px){
 .island-passport .pp-packs button{font-size:13px}
 .island-passport .pp-clue{padding:9px 10px 2px 59px;font-size:14px}
 .island-passport .pp-ticket{inset:11px auto auto 9px;width:39px;height:48px;font-size:14px}
}
`;
