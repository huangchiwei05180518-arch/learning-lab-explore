// A close view of the station board and the visitor's ticket. The display
// borrows the island's existing reader. No names, notes or trips are saved.
const style=`
#exhibit:has(.rail-note){width:min(528px,calc(100% - 26px));max-height:89dvh;overflow:auto;background:#fbf8ef}
#exhibit:has(.rail-note) .dialog-body{padding:10px clamp(9px,3vw,21px) 14px}
.rail-note{--night:#143543;--tint:#22665e;color:var(--night);font:500 .94rem/1.5 system-ui}
.rail-note .rail-slip{border:1px solid #d3bc94;border-radius:11px;overflow:hidden;background:#fff5db;box-shadow:0 2px 2px #2a1d0810}
.rail-note header,.rail-note .rail-stations{display:flex;align-items:center;justify-content:space-between}
.rail-note header{background:var(--night);color:#fff9e5;padding:7px 12px;font-size:.85rem;gap:8px}
.rail-note header b{letter-spacing:.08em;display:flex;align-items:center;gap:7px}
.rail-note header b:before{content:"";width:20px;height:14px;background:#ffcf63;
  clip-path:polygon(0 57%,30% 15%,48% 37%,78% 0,100% 38%,100% 66%,77% 30%,49% 70%,31% 46%,0 87%);}
.rail-note header span{color:#ffdc88}
.rail-note .rail-stations{margin:0;padding:14px 7px 8px;list-style:none;position:relative;font-weight:690}
.rail-stations li{width:33.33%;text-align:center;position:relative;padding-top:22px;white-space:nowrap}
.rail-stations:before{content:"";position:absolute;left:17%;right:17%;top:21px;height:3px;background:#90a99b}
.rail-stations li:before{content:"";position:absolute;top:0;left:50%;transform:translateX(-50%);width:10px;height:10px;border-radius:50%;border:3px solid var(--tint);background:#fff5db}
.rail-stations li[aria-current]:before{background:var(--tint)}
.rail-stations li[data-stop]:before{background:#ffcb47;border-color:#8a4c0a;box-shadow:0 0 0 4px #edb74355}
.rail-stations li:not(:nth-child(2))[data-stop]:after{content:"";position:absolute;right:calc(50% + 9px);top:6px;width:calc(100% - 17px);height:4px;background:var(--tint)}
.rail-stations li:first-child[data-stop]:after{right:auto;left:calc(50% + 8px)}
.rail-note .rail-trip{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;font-size:1.22rem;font-weight:750;gap:.32em;padding:3px 2px 10px}
.rail-trip span{color:#9b5d11;font-size:1.1em}
.rail-stamps{position:relative}
.rail-stamps:before,.rail-stamps:after{content:"";position:absolute;top:-6px;background:#fbf8ef;border:1px solid #d3bc94;width:5px;height:10px}
.rail-stamps:before{left:0;border-left:0;border-radius:0 8px 8px 0}.rail-stamps:after{right:0;border-right:0;border-radius:8px 0 0 8px}
.rail-note .rail-stamps{display:grid;grid-template-columns:repeat(4,1fr);margin:0;padding:9px 7px;list-style:none;gap:5px;border-top:2px dashed #c0a677}
.rail-stamps li{border:1px dashed #b6a278;text-align:center;color:#635537;font-size:.86rem;font-weight:650;border-radius:5px;padding:5px 1px}
.rail-stamps li[data-ok]{border-style:solid;background:#d8eddf;color:#15493b;border-color:#27785f}
.rail-note .rail-pick:not([hidden]){display:flex;gap:7px}
.rail-pick button{flex:1;font:inherit;color:var(--tint);border-radius:7px;border:1px solid var(--tint);background:#fffcf5;min-height:44px}
.rail-pick button[aria-pressed=true]{background:var(--tint);color:white}
.rail-note p{margin:10px 0}
.rail-note label{display:block;font-size:.86rem;color:#395155;margin-top:9px}
.rail-note input{box-sizing:border-box;background:#fffdf7;color:var(--night);font:500 16px system-ui;width:100%;min-height:44px;padding:5px 9px;border:1px solid #97a9a2;border-radius:6px}
@media(max-width:365px),(max-height:420px){
 .rail-note{font-size:.84rem}
 .rail-note .rail-trip{font-size:1.04rem;padding-bottom:6px}
 .rail-note .rail-stamps{padding:6px;gap:3px}
 .rail-note .rail-stamps li{font-size:.78rem}
 .rail-note p{margin:7px 0}
}
#exhibit:has(.rail-note) .dialog-head button{min-height:44px}
@media(min-width:520px) and (max-height:500px){
 #exhibit:has(.rail-note){width:min(740px,calc(100% - 24px));max-height:94dvh}
 #exhibit:has(.rail-note) .dialog-body{padding:7px 9px 10px}
 #exhibit:has(.rail-note) .dialog-head{padding:4px 10px}
 #exhibit:has(.rail-note) .dialog-head p{display:none}
 .rail-note{display:grid;grid-template-columns:1.12fr 1fr;column-gap:10px;align-items:center}
 .rail-note .rail-slip{grid-area:1 / 1 / span 3}
 .rail-note p{margin:0 0 5px}
 .rail-note label{margin-top:4px}
 .rail-note input{min-height:40px}
}
`;
export function mount(root,ticket,{inside,at,select}){
  root.replaceChildren();
  const add=(tag,text,host=root,cls='')=>{
    const el=document.createElement(tag);
    el.textContent=text;
    if(cls)el.className=cls;
    host.append(el);
    return el;
  };
  add('style',style);
  const slip=add('div','',root,'rail-slip'),head=add('header','',slip);
  add('b','島內線',head);
  const kind=add('span','',head);
  const map=add('ol','',slip,'rail-stations');
  map.setAttribute('aria-label','島內線示意，站距未按比例');
  const nodes=ticket.stops.map(station=>{
    const node=add('li',station.name,map);
    if(station.id===(at||ticket.origin.id)){
      node.setAttribute('aria-current','location');
      node.setAttribute('aria-label',station.name+'，你在這裡');
    }
    return node;
  });
  const trip=add('div','',slip,'rail-trip');
  add('b',ticket.origin.name,trip);
  add('span','→',trip);
  const to=add('b','',trip);
  const steps=add('ol','',slip,'rail-stamps');
  const note=add('p','');
  note.setAttribute('role','status');
  const picker=add('div','',root,'rail-pick');
  picker.hidden=!inside;
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label','選擇目的地');
  const options=ticket.stops.filter(s=>s!==ticket.origin);
  const buttons=options.map(s=>{
    const b=add('button',s.name,picker);
    b.type='button';
    b.dataset.station=s.id;
    b.onclick=()=>{if(select(s.id))update();};
    return b;
  });
  const label=add('label','旅途備忘 · 重新載入就會清空');
  const entry=add('input','',label);
  entry.type='text';entry.maxLength=56;entry.value=ticket.memo;
  entry.autocomplete='off';entry.placeholder='例如，從哪一側上車？';
  entry.oninput=()=>ticket.remember(entry.value);
  function update(){
    const {choice,issued,checked,boarded,arrived,complete,origin}=ticket;
    to.textContent=choice.name;
    kind.textContent=(issued?'車票':'選站')+' · 目前在'+(ticket.stops.find(s=>s.id===at)||origin).name;
    nodes.forEach((n,i)=>n.toggleAttribute('data-stop',choice===ticket.stops[i]));
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(choice===options[i])));
    steps.replaceChildren();
    for(const [text,ok] of [['取票',issued],['驗票',checked],['上車',boarded],['到站',complete]]){
      const li=add('li',(ok?'✓ ':'')+text,steps);
      li.toggleAttribute('data-ok',ok);
      li.setAttribute('aria-label',text+(ok?'，已完成':'，未完成'));
    }
    const target=choice===options[0]?'上車後，先改往'+choice.name+'再發車。':'上車後，確認車內寫著「'+choice.name+'」再發車。';
    const away=at&&at!==origin.id;
    let copy=complete?'在'+arrived.name+'下車，與票面相同。'
      :arrived?'在'+arrived.name+'下車，票面往'+choice.name+'。'+(away?'搭回'+origin.name+'就能再試。':'已回到大廳，可再上車改方向。')
      :away&&issued?'這張票從'+origin.name+'出發。先搭車回大廳，再照票面前進。'
      :!issued?(inside?'選好目的地，回售票機列印車票。':'到知識島嶼站大廳選站。也可直接搭車。')
      :!checked&&inside?'往閘門刷票，再到'+origin.name+'。':target;
    if(inside&&issued)copy+=' 改選別站須重新取票。';
    if(away&&complete)copy+=' 可搭車回'+origin.name+'。';
    note.textContent=copy;
  }
  update();
}
