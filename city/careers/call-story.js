import {firstCall,reply} from './call-model.js';
import {illustration} from './radio-views.js';
import theme from './call-story.css';

// Data strings are text, never markup, expressions or script.
function text(value){
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
const dial='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h2m2-4v8m3-12v16m3-13v10m3-8v6m3-10v14m3-9v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const chevron='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function beginStory({episode,panel,button}){
  const initial=firstCall(episode),path=[initial];
  const sheet=document.createElement('style');
  sheet.textContent=theme;
  const previous=()=>button('rewind','上一步');
  const back=button('resume','回接報桌');
  function render(){
    const {key,vars}=path.at(-1);
    const node=episode.nodes[key];
    const ending=Boolean(node.end);
    const item=(k,title)=>vars[k]?`<div><dt>${title}</dt><dd>${text(episode.labels[k][vars[k]])}</dd></div>`:'';
    const summary=vars.place?`<dl class="logbook">${item('place','煙的位置')}${item('person','小羽')}</dl>`:
      '<p class="handoff">你是這班的紀錄員。用來電者的話，替下一班留下線索。</p>';
    const left=`<div class="broadcast">
      <div class="episode"><span>值班故事　${text(episode.episode)}</span><h3>${text(episode.title)}</h3></div>
      <div class="view">${illustration(node.scene)}</div>
      ${summary}
    </div>`;
    const right=ending?`<div class="conclusion">
      <div class="source">${dial}<b>交班回看</b> <span>${node.tone==='clear'?'紀錄清楚':'再核對一次'}</span></div>
      <h4>${text(node.end)}</h4><p>${text(node.line)}</p>
      ${vars.corrected?'<strong>你在交班前更正了紀錄。</strong>':''}
      ${button('repeat','再接一次','class="main"')}
    </div>`:`<div class="conversation">
      <div class="source">${dial}<b>${text(node.speaker)}</b><time>${text(node.time)}</time></div>
      <p>${text(node.line)}</p>
      <h4>${text(node.ask)}</h4>
      <div class="answers">${node.choices.map((c,i)=>button('say',
        `<b>${String.fromCharCode(65+i)}</b><span>${text(c.text)}</span>${chevron}`,'data-value="'+i+'"')).join('')}</div>
    </div>`;
    panel.draw({page:'story',step:'情境演練',
      body:`<article class="episode-page" aria-label="值班故事">${left}${right}</article>`,
      actions:`<aside>模擬來電。真遇火先保命，在安全處撥 119，聽從指示。</aside>${path.length>1?previous():''}${back}`});
  }
  panel.root.append(sheet);
  try{render();}catch(error){sheet.remove();throw error;}
  return {
    act(action,value){
      if(action==='say'){
        const next=reply(episode,path.at(-1),Number(value));
        if(next===path.at(-1))return;
        path.push(next);
      }else if(action==='repeat')path.splice(1);
      else if(action==='rewind'&&path.length>1)path.pop();
      else return;
      render();
    },
    dispose(){sheet.remove();}
  };
}
