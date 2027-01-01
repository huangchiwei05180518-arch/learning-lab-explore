// The room and the lab notebook already share these samples and their
// left-to-right orientation. Don't redraw a theoretical curve in their place.
import {countColumns,columns} from './architecture/quantum-objects.js';
import {distributionColors} from './slit-apparatus.js';
import {labKeys} from './architecture/quantum-layout.js';

const labels=['單縫','雙縫','雙縫＋標記'];
const changes=['只開一道縫','多開一道縫','記下經過哪道'];
const position=['上','中','下'];

export function mountSlits(way,legend,choose){
  const style=document.createElement('style');
  style.textContent=css;
  const rack=document.createElement('div');
  rack.id='plate-choices';
  rack.setAttribute('role','group');
  rack.setAttribute('aria-label','選板，帶到發射桌');
  const keys=labKeys.map((mode,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.rackMode=mode;
    b.setAttribute('aria-keyshortcuts',String(i+1));
    b.innerHTML='<strong><kbd aria-hidden="true">'+(i+1)+'</kbd>'+labels[i]+'</strong><span>'+changes[i]+'</span>';
    b.onclick=()=>choose(mode,true);
    rack.append(b);
    return b;
  });
  rack.hidden=true;
  way.append(style,rack);

  const panel=legend.closest('#city-lab');
  const note=document.createElement('span');
  note.id='distribution-title';
  note.textContent='直方圖 · 柱高代表點數';
  note.hidden=true;
  legend.before(note);
  legend.setAttribute('aria-label','落點直方圖，三組使用同一高度刻度');
  const plots=[...legend.children].map((li,i)=>{
    li.style.color='#'+distributionColors[i].toString(16).padStart(6,'0');
    li.innerHTML='<span><b>'+position[i]+'</b>'+labels[i]+'</span>'+
      '<svg role="img" viewBox="0 0 '+(4*columns)+' 40" preserveAspectRatio="none">'+
      '<path stroke="#88a6ad" stroke-dasharray="1 3" opacity=".55" d="M0 20H'+(4*columns)+'"/><path fill="currentColor"/></svg><small hidden></small>';
    return li.querySelector('svg');
  });
  return {
    rack(mode){
      rack.hidden=!mode;
      if(mode)keys.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rackMode===mode)));
    },
    compare(session,visible,saved){
      note.hidden=!visible;
      panel.toggleAttribute('data-histogram',visible);
      if(!visible)return;
      const {data,peak,common,counts}=countColumns(session,true);
      const totals=!!saved||counts.some(n=>n!==common);
      for(const [row,values] of data.entries()){
        const svg=plots[row],line=svg.nextElementSibling;
        line.hidden=!totals;
        if(totals){
          const now=counts[row],prior=saved?.[row];
          line.textContent=prior==null?'現在 '+now+' 點':prior===now?'已記 '+now+' 點':prior+' → '+now+' 點';
          line.title=(prior==null?'':'上次抄錄 '+prior+' 點，')+'現在 '+now+' 點';
        }
        const bars=values.map((n,i)=>n?'M'+(4*i)+' 40v-'+(40*n/peak).toFixed(2)+'h3.35V40Z':'').join('');
        svg.lastElementChild.setAttribute('d',bars);
        svg.setAttribute('aria-label',labels[row]+'，'+(common?'每欄由左到右 '+values.join('、')+' 點':'還沒有等量樣本'));
      }
    }
  };
}

const css=`
#campus-wayfinding:has(#plate-choices:not([hidden])){
  display:flex;align-items:center;justify-content:center;gap:16px;
  padding:7px 12px;background:#f6f3e8;border-inline-start:0
}
#plate-choices:not([hidden]){
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;flex:1;max-width:575px
}
#plate-choices button{
  display:grid;place-items:center;gap:2px;min-width:0;min-height:50px;
  background:#fffdf4;border:1px solid #8da49e;border-radius:8px;padding:5px;
  color:#153f3a;line-height:1.28;font-size:14px;touch-action:manipulation
}
#plate-choices kbd{font:inherit;font-size:.9em;margin-right:.6em;opacity:.82}
#plate-choices button[aria-pressed=true]{background:#124c46;color:#fff;border-color:#124c46}
#plate-choices button span{font-size:13px}
#plate-choices button:hover{box-shadow:inset 0 0 0 2px #e4af47}
#plate-choices button:focus-visible{outline:3px solid #bd500b;outline-offset:1px}
#campus-wayfinding:has(#plate-choices:not([hidden])) #walk-lines{display:block;min-height:0}
#campus-wayfinding:has(#plate-choices:not([hidden])) #walk-next{border:0;padding:0}
#viewer.lab-active>.lesson-trail{display:none}
#city-lab[data-histogram]:not([data-pair],[data-reading]) .lab-simple-controls{align-items:center;gap:6px}
#city-lab[data-histogram] #distribution-title{order:-4;font-size:14px;font-weight:680}
#city-lab #lab-tally{display:grid;align-content:center;line-height:1.4;white-space:nowrap}
#lab-tally #lab-count{margin:0}
#lab-prior{font-size:13px;color:#385651;font-variant-numeric:tabular-nums}
#city-lab #lab-record{background:transparent;border-color:#94aba2;font-weight:620;min-width:4.1em}
#city-lab #lab-record:enabled{border-color:#54796b;color:#103e34}
@media(orientation:portrait) and (max-width:700px){
  #city-scene:is(:fullscreen,.scene-expanded) #city-lab:not([data-reading],[data-pair]){
    max-height:min(61dvh,calc(100dvh - 224px));
    padding-bottom:max(6px,env(safe-area-inset-bottom))
  }
}
#city-lab[data-histogram] #lab-tally{order:-3;margin-left:auto}
#lab-comparison-legend small{color:#dcebe9;font-size:12px;line-height:1.28;text-align:center;font-variant-numeric:tabular-nums}
#city-lab[data-histogram] #lab-comparison-legend:not([hidden]){
  order:-2;width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;
  background:#466167;border:1px solid #152e34;border-radius:8px;overflow:hidden;
  font-size:14px;line-height:1.25
}
#lab-comparison-legend li{display:grid;gap:4px;background:#102732;padding:6px 10px}
#lab-comparison-legend li span{font-weight:670;text-align:center}
#lab-comparison-legend b{font-size:.9em;font-weight:450;color:#e7f3ee;margin-right:.52em}
#lab-comparison-legend svg{display:block;width:100%;height:clamp(36px,6.1vh,64px);border-bottom:1px solid #789599}
#city-lab[data-histogram] #lab-feedback{order:-1;font-weight:590;line-height:1.45;max-width:none;text-align:left}
@media(max-width:760px),(max-height:515px){
  #campus-wayfinding:has(#plate-choices:not([hidden])){gap:5px;padding:6px 8px}
  #plate-choices{gap:4px}
  #plate-choices kbd{display:none}
  #plate-choices button{padding:4px 1px;font-size:13px}
  #plate-choices button span{font-size:12.5px}
  #city-lab[data-histogram] #distribution-title,#city-lab[data-histogram] #lab-count{font-size:13px}
  #city-lab[data-histogram] #lab-comparison-legend:not([hidden]){font-size:13px}
  #lab-comparison-legend li{padding:5px;gap:3px}
  #lab-comparison-legend b{margin-right:4px}
  #lab-comparison-legend svg{height:36px}
}
@media(max-width:570px){
  #campus-wayfinding:has(#plate-choices:not([hidden])){display:grid;grid-template-columns:1fr}
  #campus-wayfinding:has(#plate-choices:not([hidden])) #walk-lines{
    display:flex;flex-direction:row;gap:6px;justify-content:space-between;align-items:center;font-size:13px
  }
  #campus-wayfinding:has(#plate-choices:not([hidden])) #walking-cue{min-width:0}
  #plate-choices:not([hidden]){width:100%;gap:4px}
}
@media(max-width:370px),(orientation:landscape) and (max-height:505px) and (max-width:870px){
  #city-lab[data-histogram]:not([data-pair],[data-reading]) .lab-simple-controls{gap:4px}
  #lab-comparison-legend li{padding:5px 3px}
  #lab-comparison-legend b{font-size:11px;margin-right:2px}
  #city-lab[data-histogram] #lab-marker{padding-inline:5px}
  #city-lab:not([data-pair]) .lab-secondary{gap:3px}
  #city-lab:not([data-pair]) .lab-secondary :is(button,a){padding-inline:1px}
  #city-lab[data-histogram] button{padding-inline:5px}
}
@media(orientation:landscape) and (max-height:505px){
  #city-scene:has(#plate-choices:not([hidden])) #viewer:not(.lab-active){max-height:calc(100svh - 68px)}
  #campus-wayfinding:has(#plate-choices:not([hidden])){display:flex}
  #campus-wayfinding:has(#plate-choices:not([hidden])) #walk-lines{display:block;font-size:13px}
  #city-lab[data-histogram] #lab-feedback{font-size:13px}
  #city-lab[data-histogram] #lab-count{font-size:12px}
  #lab-comparison-legend svg{height:30px}
}
@media(orientation:landscape) and (max-height:505px) and (max-width:640px){
  #city-lab[data-histogram] #distribution-title{font-size:12px;letter-spacing:0}
  #city-lab[data-histogram] #lab-comparison-legend:not([hidden]){font-size:12px}
  #lab-comparison-legend li{padding:3px 0;gap:2px}
  #city-scene:has(>#viewer.lab-active) #city-lab[data-histogram]{padding-inline:6px}
  #lab-comparison-legend b{margin-right:1px}
  #city-lab[data-histogram] #lab-feedback{line-height:1.36}
}
`;
