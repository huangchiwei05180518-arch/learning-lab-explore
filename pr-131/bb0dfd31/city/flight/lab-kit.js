import {record,session,showLog} from './mission-log.js';
import {errands} from '../errands.js';

// A bench runs in a panel beside its real instrument. Neither navigation
// nor time in the world depends on getting an answer right.
const skin=`
.ki-station-exp{box-sizing:border-box;color:#f2f8ff;font:500 14px/1.47 system-ui,sans-serif;overflow-wrap:anywhere;padding:8px;--lamp:#80ead9}
.ki-station-exp *,.ki-station-exp *::before,.ki-station-exp *::after{box-sizing:border-box}
.ki-station-exp [hidden],.ki-station-exp [data-rest],
.station-tour:has(.kse-guided) .station-sensor{display:none!important}
.ki-station-exp .kse-guided .kse-run:disabled{background:#254354;color:#daebf7;cursor:default}
.ki-station-exp .kse-guided .kse-control label{max-width:100%}
.kse-guided .kse-switch{display:flex;gap:.5rem;align-items:center}
.kse-guided .kse-switch select{flex:1;min-width:0;width:100%}
.kse-guided .kse-switch span{flex:none}
.kse-guided .kse-row button[aria-pressed=true]{background:#275360;border-color:#84d8d4;color:white}
.kse-guided .kse-row button[aria-pressed=true]::before{content:'✓ '}
.ki-station-exp h3{font-size:1.07em;color:white;margin:0}
.ki-station-exp button.kse-errand{width:100%;padding:5px 8px;line-height:1.3;font-size:13px;text-align:left;min-height:44px;margin-bottom:4px;border:1px dashed #e9c681;background:#24394a;color:#ffe7ac;white-space:normal}
.ki-station-exp button.kse-errand[data-ready]{background:#adedcd;color:#0a3733;border-style:solid}
.ki-station-exp p{margin:.4em 0}
.ki-station-exp .kse-bar,.ki-station-exp .kse-row{display:flex;align-items:center;gap:6px}
.ki-station-exp .kse-bar{justify-content:space-between;min-height:44px}
.ki-station-exp .kse-row>*{flex:1}
.ki-station-exp :is(button,select,input,summary){font:inherit;min-height:44px;min-width:44px;cursor:pointer;touch-action:manipulation}
.ki-station-exp :is(button,select){
  background:#18344b;border:1px solid #50718b;color:#f6fbff;
  border-radius:9px;padding:6px;font-weight:650;line-height:1.27;margin:0
}
.ki-station-exp button:is([aria-pressed=true],.kse-run){background:var(--lamp);border-color:transparent;color:#0a263d}
.ki-station-exp .kse-run{flex:1.8;background:#ffce7b}
.ki-station-exp :focus-visible{outline:3px solid #ffbd60;outline-offset:1px}
.ki-station-exp .kse-controls{display:grid;gap:5px 8px;grid-template-columns:repeat(2,minmax(0,1fr));margin-block:7px}
.ki-station-exp .kse-controls>*{grid-column:1/-1}
.ki-station-exp label{color:#dceff9;margin:0;display:block}
.ki-station-exp .kse-choice{grid-column:auto}
.ki-station-exp select{display:block;width:100%;margin-top:2px}
.ki-station-exp .kse-control{display:grid;align-items:center;grid-template-columns:auto 1fr auto;gap:0 5px}
.ki-station-exp .kse-control label{grid-column:1/3}
.ki-station-exp input[type=range]{min-width:0;width:100%;accent-color:var(--lamp);margin:0;touch-action:pan-y}
.ki-station-exp output{color:var(--lamp);font-weight:700;white-space:nowrap;justify-self:end;font-variant-numeric:tabular-nums}
.ki-station-exp .kse-result{font-variant-numeric:tabular-nums;padding:8px 10px;border-radius:8px;color:#d5fff8;background:#15394b}
.ki-station-exp .kse-unit{white-space:nowrap}
.ki-station-exp .kse-verdict{border-left:3px solid #ffce7b;padding-left:8px;margin:.6em 0}
.ki-station-exp .kse-verdict[data-correct=true]{border-color:var(--lamp)}
.ki-station-exp .kse-history{display:grid;gap:5px;margin-block:10px}
.ki-station-exp .kse-history article,.ki-station-exp .kse-log p{background:#182e42;border-radius:8px;padding:8px;color:#d4e7f6}
.ki-station-exp .kse-history strong{color:var(--lamp)}
.ki-station-exp .kse-history article img{display:block;position:static;inset:auto;pointer-events:none;max-width:100%;width:100%;height:auto;border-radius:5px;margin:5px auto}
.ki-station-exp .kse-history:has(img){grid-template-columns:repeat(2,minmax(0,1fr))}
.ki-station-exp .kse-history:has(img)>:not(article){grid-column:1/-1}
.ki-station-exp .kse-log{padding-bottom:8px}
.ki-station-exp .kse-log h3{margin-top:12px;color:var(--lamp)}
.ki-station-exp summary{display:list-item;line-height:1.45;padding:10px 2px;color:#a7d6f4}
.ki-station-exp details{border-top:1px solid #395269;margin-top:6px}
.ki-station-exp .kse-source{color:#cadce9;font-weight:450}
.ki-station-exp a{color:#92ecff;text-decoration:underline}
.ki-station-exp svg{display:block;max-width:100%;width:100%;height:auto;max-height:215px;background:#071626;border-radius:8px}
.ki-station-exp .kse-fine{color:#bfd2e3;font-size:.95em}
.ki-station-exp .kse-toolbar{gap:5px;display:flex;align-items:stretch;margin-top:6px}
.ki-station-exp :is(.kse-log-button,.kse-reset){padding-inline:9px;white-space:nowrap}
.kse-work,.ki-station-exp:has(.kse-work){display:flex;flex-direction:column;min-height:0;flex:1}
.kse-scroll,.kse-work~.kse-log{overflow:auto;overscroll-behavior:contain;scroll-padding-block:6px;min-height:0;flex:1}
.kse-work .kse-toolbar{flex:none;margin-top:4px}
.kse-work .kse-result,.kse-work .kse-verdict{flex:none;line-height:1.38;margin:4px 0 0;padding:5px 8px}
.kse-work .kse-verdict{color:white;background:#123248}
.kse-work .kse-row{margin-block:6px}
.kse-work .kse-control{margin:0}
/* Leave room for both labelled times above the 44px prediction keys. */
@container deck (max-width:353px){
  .station-card .kse-guided .kse-verdict{padding-inline:4px}
}
@media(hover:hover){.ki-station-exp button:hover{border-color:#fff;box-shadow:inset 0 0 0 1px #fff}}
`;
// UI state belongs to one instrument for this visit only, outside the log.
const activeField=new WeakMap();
let uid=0;
function node(tag,copy,cls){
  const el=document.createElement(tag);
  if(copy!=null)el.textContent=copy;
  if(cls)el.className='kse-'+cls;
  return el;
}
function button(copy,act,cls){
  const el=node('button',copy,cls);
  el.type='button';el.addEventListener('click',act);
  return el;
}
function keyed(el,key){
  el.dataset.kse=key;
  return el;
}

// read(values) is pure. It returns the current reading, correct choice,
// plain-language explanation and a compact pair of log entries.
export function bench(root,{id,name,defaults,question,picks,run,read,change,compare,play,photo,inputsFirst=false,firstVariable}){
  const test=session(id,name,defaults),v=test.values;
  const style=node('style',skin),main=node('div'),log=node('div',null,'log');
  const prompt=node('h3',question);
  const predictions=node('div',null,'row'),help=node('p',null,'fine');
  const result=keyed(node('p',null,'result'),'result');
  const verdict=keyed(node('p',null,'verdict'),'verdict');
  const controls=keyed(node('div',null,'controls'),'controls');
  const toolbar=node('div',null,'toolbar');
  const chart=node('div'),extra=node('div'),history=node('div',null,'history');
  // Keep the action, reading and explanation outside the independently
  // scrollable settings. Articles and the Moon manual keep their own flow.
  const cabin=!!root.closest('.station-card');
  const docked=cabin||!!root.closest('.port-bench');
  const simple=docked&&document.documentElement.hasAttribute('data-island-simple');
  const fields=[],which=keyed(node('select'),'variable');
  const selector=node('label',null,'switch');
  const details=node('details'),linked=keyed(node('p',null,'fine'),'linked');
  const scroller=docked?node('div',null,'scroll'):root.closest('.mission-drawer')||root;
  // Keep each measurement on one line without changing the text copied
  // into the mission log or what assistive technology reads.
  function writeReading(el,copy){
    if(el.textContent===copy)return el;
    if(cabin){
      const parts=copy.split(/((?:[AB] )?-?\d[\d,]*(?:\.\d+)? (?:m\/s²?|km|m|min|s|kg|g|kPa|N|kW)(?![A-Za-z]))/);
      el.replaceChildren(...parts.map((s,i)=>i%2?node('span',s,'unit'):s));
    }else el.textContent=copy;
    return el;
  }
  function reveal(el){
    if(root.closest('details[data-compare]'))el.scrollIntoView({block:'nearest',behavior:'instant'});
    else scroller.scrollTop=0;
  }
  const reflow=[];
  let cancel,active=false;
  const choices=picks.map((copy,i)=>{
    const b=button(copy,()=>{
      stop();test.choice=i;test.verdict=null;paint();
    });
    b.dataset.pick=String(i);return b;
  });
  prompt.id='forecast-'+(++uid);
  predictions.setAttribute('role','group');
  predictions.setAttribute('aria-labelledby',prompt.id);
  predictions.append(...choices);
  const submit=keyed(button(run,submitRun,'run'),'run');
  const reset=keyed(button('重設',()=>{
    stop();Object.assign(v,defaults);test.choice=null;test.verdict=null;paint();
    reveal(prompt);
  },'reset'),'reset');
  const logButton=keyed(button('任務紀錄',()=>{
    stop();showLog(logBody);main.hidden=true;log.hidden=false;
    if(docked)log.scrollTop=0;else reveal(back);
    back.focus({preventScroll:true});
  },'log-button'),'log');
  const logBody=node('div');
  const back=keyed(button('回到設備',()=>{
    log.hidden=true;main.hidden=false;logBody.replaceChildren();
    if(!docked)reveal(logButton);
    logButton.focus({preventScroll:true});
  }),'back');
  log.hidden=true;log.append(back,logBody);
  toolbar.append(submit,reset,logButton);
  verdict.setAttribute('role','status');
  history.dataset.kse='history';
  if(docked){
    main.className='kse-work';
    if(simple){
      main.classList.add('kse-guided');
      selector.append(node('span','調整'),which);
      which.addEventListener('change',()=>{
        showField();
        if(cabin)activeField.set(test,which.value);
      });
      controls.prepend(selector);
      scroller.append(prompt,controls,predictions);
      if(cabin){
        // A long explanation shouldn't squeeze two readings into a few lines.
        const toggle=node('summary'),rows=node('div',null,'readings');
        toggle.append(node('span','比較'),node('span','返回'));
        rows.append(node('h3','儀表、紀錄與說明'),linked,chart,history,extra);
        details.append(toggle,rows);
        main.append(details);
      }else{
        details.append(node('summary','看儀表與比較紀錄'),linked,chart,history);
        scroller.append(details);
      }
      scroller.append(help);
      if(!extra.parentNode)scroller.append(extra);
    }else scroller.append(prompt,help,predictions,controls,chart,history,extra);
    main.append(scroller,result,verdict,toolbar);
  }else{
    main.append(prompt,help,predictions,toolbar,verdict,result,chart,controls,history,extra);
    if(inputsFirst)main.insertBefore(controls,predictions);
  }
  root.append(style,main,log);
  function showTicket(){
    if(!docked)return;
    const ticket=node('button',null,'errand');
    ticket.type='button';ticket.dataset.errandOpen='';
    ticket.setAttribute('aria-haspopup','dialog');
    ticket.setAttribute('aria-live','polite');
    scroller.prepend(ticket);
    return errands.listen(order=>{
      ticket.hidden=order?.job.id!==id;
      if(ticket.hidden)return;
      ticket.toggleAttribute('data-ready',order.rest);
      ticket.textContent=order.rest?'✓ 委託達成　去歇腳 ›':
        (order.note||'委託')+' · '+order.job.aim+' ›';
      if(order.reading)scroller.scrollTop=0;
    });
  }
  // Linked height is set by the launch desk. Do not accidentally offer a
  // hidden slider, or discard a value when the active variable changes.
  function showField(){
    const options=fields.filter(({box})=>!box.hidden);
    if(!options.some(f=>f.key===which.value))which.value=options[0]?.key||'';
    selector.hidden=options.length<2;
    for(const {key,box,option,output,title} of fields){
      option.disabled=box.hidden;
      const value=output.selectedOptions?.[0]?.text??output.textContent;
      const text=key===which.value?title:title+' · '+value;
      if(option.text!==text)option.text=text;
      box.toggleAttribute('data-rest',key!==which.value);
    }
  }
  function paint(){
    const sample=read(v);
    // Another desk may have changed an input while this one was closed.
    if(sample.values&&test.verdict&&test.runs.at(-1)?.setup!==sample.setup){
      test.verdict=null;test.choice=null;
    }
    for(const [i,b] of choices.entries())b.setAttribute('aria-pressed',String(test.choice===i));
    // Main reading first. Control desks retain their common check line
    // alongside comparison history, not twice in the primary readout.
    if(simple){
      const [reading,...lines]=sample.result.split('\n');
      writeReading(result,test.verdict?reading:'');
      writeReading(linked,test.verdict?lines.join('\n'):'');
      linked.hidden=!linked.textContent;
    }else writeReading(result,sample.result);
    help.textContent=sample.help||'';help.hidden=!sample.help;
    for(const fn of reflow)fn(sample);
    verdict.hidden=!test.verdict;
    if(test.verdict){
      verdict.dataset.correct=String(test.verdict.correct);
      writeReading(verdict,test.verdict.copy);
    }
    if(simple){
      showField();
      submit.disabled=test.choice==null;
      if(!active)submit.textContent=submit.disabled?'先選預測':run;
      result.hidden=details.hidden=!test.verdict;
      help.hidden=!sample.help||!!test.verdict;
      extra.hidden=!test.verdict;
      if(!test.verdict)details.open=false;
    }
    if(!simple||test.verdict||active)change?.(sample,v);
  }
  function snapshots(){
    history.replaceChildren();
    const runs=test.runs;
    if(!runs.length)return;
    history.append(node('h3',runs.length===1?'已記下第一組，換一個條件再試':'比較兩組結果'));
    for(const [i,row] of runs.entries()){
      const article=node('article');
      article.append(writeReading(node('strong'),(i+1)+' · '+row.setup));
      const src=photo?.get(row.setup);
      if(src){
        const image=node('img');
        Object.assign(image,{width:240,height:135,alt:row.setup+' 的觀景艙模擬照片',src});
        article.append(image);
      }
      article.append(writeReading(node('div'),row.summary));
      history.append(article);
    }
    if(runs.length===2&&compare)history.append(node('p',compare(...runs)));
  }
  function stop(){
    cancel?.();cancel=null;active=false;submit.textContent=run;
  }
  function finish(){
    stop();
    const {answer,summary,setup,why,snapshot,values=v}=read(v);
    const correct=test.choice===answer;
    const note=test.choice==null?'這次的結果是「'+picks[answer]+'」。':
      correct?'猜中了！':'原先猜「'+picks[test.choice]+'」，結果是「'+picks[answer]+'」。';
    test.verdict={copy:note+why,correct};
    record(test,{setup,summary,verdict:note,snapshot,values:{...values}});
    if(docked)errands.submit(id,test.choice,correct,{summary,setup});
    photo?.take(test.runs);
    paint();snapshots();
    if(docked)return;
    // Never scroll the whole page (or the viewer) to reveal feedback.
    // Keep the prediction and the explanation together on narrow decks.
    const bounds=scroller.getBoundingClientRect();
    const area=verdict.getBoundingClientRect();
    const shift=area.bottom+14-bounds.bottom;
    if(shift>0)scroller.scrollTop+=shift;
    else if(area.top<bounds.top+56)scroller.scrollTop+=area.top-bounds.top-64;
  }
  function submitRun(){
    if(active){stop();submit.textContent='繼續';return;}
    test.verdict=null;
    if(!play)return finish();
    active=true;
    if(simple)paint();
    submit.textContent='暫停';
    cancel=play(v,paint,finish);
  }
  function set(key,value){
    stop();
    if(test.verdict&&key!=='elapsed')test.choice=null;
    if(!simple||key!=='elapsed')test.verdict=null;
    v[key]=value;
    if(key!=='elapsed'&&'elapsed' in v)v.elapsed=0;
    paint();
  }
  // A bench may opt to put categorical settings in the same picker as
  // the sliders. Keep the actual controls mounted and their values intact.
  function registerField(key,title,box,output){
    const option=new Option(title,key);
    which.add(option);
    fields.push({key,title,box,option,output});
  }
  function select(key,title,options){
    const label=node('label',title,'choice');
    const el=keyed(node('select'),key);
    for(const [value,text] of options)el.add(new Option(text,String(value)));
    el.addEventListener('change',()=>set(key,+el.value));
    if(simple&&firstVariable){
      label.textContent='';
      el.setAttribute('aria-label',title);
      registerField(key,title,label,el);
    }
    label.append(el);controls.append(label);
    reflow.push(()=>{el.value=String(v[key]);});
    return el;
  }
  function range(key,title,min,max,step,unit,decimals=0,stride=1){
    const box=node('div',null,'control');
    const label=node('label',title),output=keyed(node('output'),key+'-value');
    const slider=keyed(node('input'),key);
    Object.assign(slider,{id:'range-'+(++uid),type:'range',min,max,step});
    label.htmlFor=slider.id;output.htmlFor.add(slider.id);
    const move=d=>{
      const mark=d>0?'＋':'−';
      const b=button(mark+(stride===1?'':stride*step),()=>{slider.stepUp(d*stride);set(key,+slider.value);});
      b.setAttribute('aria-label',(d>0?'增加':'減少')+title+(stride===1?'':' '+stride*step+' '+unit));
      return b;
    };
    slider.addEventListener('input',()=>set(key,+slider.value));
    box.append(label,output,move(-1),slider,move(1));
    controls.append(box);
    if(simple)registerField(key,title,box,output);
    reflow.push(()=>{
      if(+slider.value!==v[key])slider.value=v[key];
      const text=Number(v[key]).toFixed(decimals)+' '+unit;
      output.textContent=text;slider.setAttribute('aria-valuetext',text);
    });
    return slider;
  }
  function notes(label,html,open=false){
    const d=node('details');
    d.open=open;d.append(node('summary',label));d.insertAdjacentHTML('beforeend',html);
    extra.append(d);
    return d;
  }
  return {range,select,notes,chart,controls,extra,history,main,paint,set,values:v,help,
    onPaint(fn){reflow.push(fn);},
    start(){
      if(simple){
        const field=activeField.get(test)??firstVariable;
        if(field)which.value=field;
      }
      const release=showTicket();
      paint();snapshots();
      return ()=>{release?.();stop();};
    }};
}
