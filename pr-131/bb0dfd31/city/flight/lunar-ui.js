import {element} from '../reading.js?v=estuary-pilot';
import {LAND,NEAR,FAR,RISE,stops} from './lunar-course.js';
import {notes,phases,km,clock} from './lunar-notes.js';
import {radio} from './lunar-radio.js';

const div=name=>element('div',null,{class:name});
const say=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
const focus=el=>el.focus({preventScroll:true});
function chapter(v,state,closeup){
  const {back,t}=state;
  if(v.blackout)return ['月背失聯','月球擋住了地球。按「通話」試試看，訊號能送達嗎？'];
  if(back){
    if(t>RISE)return ['離開月面','拉遠看，腳下的小石頭和遠方的山稜逐漸連成一片。'];
    if(t>=NEAR)return ['繞回近側','能再看到地球時，通訊也就恢復了。'];
    if(t>12)return ['飛回地球','里程越短，同一趟通話要等的時間越短。'];
    return ['靠近太空站','地球在眼前越來越大，準備換乘返回艙。'];
  }
  if(t<9)return ['離開太空站','「拾光號」飛往月球。看看地平線怎麼變成一整圈。'];
  if(t<17)return ['回望地球','試著呼叫地球，記住等到回覆花了幾秒。'];
  if(t<23)return ['轉向月球','飛船轉向時，星星在視野中移動，彼此的位置看起來幾乎沒變。'];
  if(t<NEAR)return ['靠近月球','離月球越近，月球在視野裡占的範圍就越大。'];
  if(t===NEAR)return ['抵達月球近側','按「通話」呼叫地球。訊號要走約 1.28 秒才到得了地球。'];
  if(t<FAR)return ['繞向月背','留意右上角。月球一旦擋住地球，直接通訊就會中斷。'];
  if(t===RISE&&closeup)return ['繞月回望地球','從軌道看地球，再回全景比較月球表面和地球的大小。'];
  if(t<=RISE)return ['地球升起','飛船繞過月球邊緣，地球又進入視線了。再試一次通話。'];
  if(t<LAND)return ['降向月面','看看月面上的凹坑，越靠近越容易看清坑緣。'];
  if(closeup)return ['從月面看地球','放大視野，按「比較盈虧」看同一時刻的地球和月球。'];
  return ['登上月球','找找天空中的地球。從這裡看，能看見多少亮面？'];
}

export function cockpit({ui,options,assets,supplies,align,restart},act){
  const {controls,makeButton:button,leave}=options;
  const {hud}=ui;
  const main=element('div',null,{id:'lunar'});
  const bar=div('mission-bar'),reading=div('mission-reading');
  const distance=element('b'),number=document.createTextNode('0');
  distance.append(number,element('i',' km'));
  const details=div('mission-interval'),time=element('span'),eta=element('time',null,{class:'mission-eta'});
  details.append(time,eta);
  const progress=div('mission-progress'),fill=element('i');
  progress.append(fill);
  reading.append(element('small','地月里程 · 距離與時間已壓縮'),distance,details,progress);
  const right=div('lunar-link'),status=element('span',null,{role:'status'});
  const marker=element('span','地球',{class:'lunar-marker','aria-hidden':'true'});
  marker.hidden=true;
  const frame=div('mission-text'),caption=div('mission-caption');
  const title=element('strong',null,{'aria-live':'polite'}),msg=element('p'),hint=element('small');
  caption.append(title,msg,hint);frame.append(caption);
  const footer=div('mission-controls');footer.id='lunar-controls';
  const drawer=div('mission-drawer');
  drawer.hidden=true;drawer.id='lunar-panel';
  const header=element('header'),label=element('strong');
  const shut=button('關閉',()=>close(true),{id:'lunar-close'});
  header.append(label,shut);drawer.append(header);
  const exit=button('回到塔下',leave,{id:'lunar-exit'});
  const hops=div('mission-stops');
  const radioBox=radio(button,restart);
  const panels={};
  let displayed='',current,scene;
  function toggle(key){
    if(displayed===key)return close(true);
    close(false);
    displayed=key;
    const {box,prepare,open,name}=panels[key];
    label.textContent=name;
    prepare(scene,current);
    if((key==='phase'||key==='call')&&!panels[key].trial){
      const slot=element('div','準備比較工具…');
      panels[key].trial=slot;box.append(slot);
      import('./fieldwork.min.js?v=island-flightdeck-2').then(m=>{
        if(!slot.isConnected)return;
        slot.replaceChildren();
        m.addComparison(slot,key==='phase'?'pair':'call');
      }).catch(()=>{slot.textContent='比較工具暫未載入。上方的原始觀測仍可使用。';});
    }
    open.setAttribute('aria-expanded','true');
    drawer.hidden=box.hidden=false;
    drawer.scrollTop=0;align();focus(shut);restart();
  }
  function close(refocus=false){
    if(!displayed)return false;
    const panel=panels[displayed];
    panel.box.hidden=drawer.hidden=true;panel.open.setAttribute('aria-expanded','false');
    radioBox.cancel();displayed='';
    if(refocus)focus(panel.open);
    restart();
    return true;
  }
  function panel(key,action,name,content){
    const open=button(action,()=>toggle(key),{id:'lunar-'+key,'aria-controls':'lunar-panel','aria-expanded':'false'});
    panels[key]={name,open,...content};
    content.box.hidden=true;drawer.append(content.box);
    return open;
  }
  const on=fn=>()=>{close();fn();restart();};
  const choices=stops.map(([t,name])=>{
    const node=button(name,on(()=>{act.jump(t);focus(hud);}),{'data-lunar':t});
    hops.append(node);
    return [t,node];
  });
  const jump=panel('jump','跳站','快轉到下一站',{box:hops,prepare(_,s){
    for(const [t,node] of choices)node.disabled=s.t>=t;
  }});
  const info=panel('info','手冊','地月飛行手冊',notes(assets.reference,exit));
  const call=panel('call','通話','和地球通話',radioBox);
  const compare=panel('phase','比較盈虧','地球和月球的亮面',phases());
  const reset=button('跟隨',on(act.reset),{id:'lunar-reset'});
  const zoom=button('望向地球',on(act.zoom),{id:'lunar-zoom'});
  bar.append(call,info);right.append(status,reset,zoom,compare);
  const primary=button('暫停',on(act.primary),{id:'lunar-go'});
  const speed=button('加速',on(act.speed),{id:'lunar-speed'});
  const back=button('返航',on(act.back),{id:'lunar-back'});
  let experiment,failures=0;
  const base=button('月球生存',async()=>{
    if(base.disabled||base.hidden)return;
    close();base.disabled=true;say(base,'準備月面…');
    try{
      if(!experiment){
        const load=url=>import(new URL(url+(failures?'&retry='+failures:''),import.meta.url).href);
        const [task,ui,labels]=await Promise.all([
          load('./lunar-base.min.js?v=1'),load('../challenge-room.min.js?v=1'),load('../challenge-labels.js?v=1')
        ]);
        if(!base.isConnected||base.hidden)return;
        experiment=task.createBase(base,ui,labels.moonSeals);
      }
      experiment.open();say(base,'月球生存');
    }catch{
      failures++;say(base,'重試月球生存');
    }finally{base.disabled=false;}
  },{id:'lunar-base','aria-haspopup':'dialog'});
  base.hidden=true;
  footer.append(base,primary,speed,jump,back);
  main.append(marker,reading,bar,right,frame,drawer);
  hud.append(main);hud.classList.add('lunar-active');
  controls.append(footer);ui.footer.hidden=true;
  function update(v,state,{closeup,moved,flat,focus}){
    marker.hidden=!focus||closeup||moved;
    if(!marker.hidden){
      marker.style.left=(focus[0]*100).toFixed(3)+'%';
      marker.style.top=(focus[1]*100).toFixed(3)+'%';
    }
    current=state;scene=v;
    const {t,epoch,held,paused}=state;
    const landed=t===LAND&&!state.back;
    const [heading,note]=chapter(v,state,closeup);
    say(number,km(v.odometer));
    say(time,flat?'平面備援':clock(epoch).slice(5));
    say(eta,'約 '+state.remaining+' 秒');
    eta.hidden=progress.hidden=held;
    if(!held)fill.style.transform='scaleX('+state.progress.toFixed(4)+')';
    say(status,v.blackout?'月背失聯':'地球連線');
    say(title,heading);say(msg,note);
    const info=flat?'3D 暫時無法顯示，以下為平面示意。':!assets.rows?'星表未載入':
      !supplies.image||!assets.image?'部分表面圖資未載入，改用顏色示意。':
      closeup?'亮面約占 '+(100-Math.round(v.light*100))+'% · 放大觀察':moved?'按「跟隨」回正':landed?'月球生存 · 選基地，試著讓觀察儀撐過月夜':'拖曳轉向 · 飛船尺寸為示意';
    say(hint,info);
    zoom.hidden=(!landed&&!(t===RISE&&held&&!state.back))||flat;
    say(zoom,closeup?'回全景':'望向地球');
    zoom.setAttribute('aria-pressed',String(closeup));
    compare.hidden=base.hidden=!landed;
    reset.hidden=flat||!moved||closeup;
    jump.hidden=state.back||landed;
    speed.hidden=landed;
    back.hidden=landed;
    say(speed,state.skip?'快轉中':'加速 '+state.speed+'×');
    say(back,state.back?'快轉回程':'返航');
    say(primary,held?(landed?'返航回島':t===NEAR?'繞到月背':t===FAR?'看地球升起':'登上月面'):paused?'繼續':'暫停');
    if(main.dataset.blackout!==String(v.blackout))main.dataset.blackout=String(v.blackout);
    const stage=state.back?'return':!held?'cruise':landed?'land':t===RISE?'rise':t===FAR?'far':'near';
    if(main.dataset.stage!==stage)main.dataset.stage=stage;
  }
  function dispose(){
    radioBox.cancel();experiment?.dispose();
    main.remove();footer.remove();
    hud.classList.remove('lunar-active');ui.footer.hidden=false;
    ui.glass(1);
  }
  return {update,dispose,close,get menu(){return displayed;},tick:radioBox.tick};
}
