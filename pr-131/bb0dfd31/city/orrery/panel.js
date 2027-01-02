import {element} from '../reading.js?v=estuary-pilot';
import {worlds,DAY,FIRST,LAST,timeValue,parseTime} from './orbits.js';

// Keep native time entry and every keyboard target in the same scene.
// Move the existing lesson controls into the drawer and return those
// very nodes on exit, so readers, shortcuts and experiment IDs survive.
export function panel({stage,root,control,tabs,makeButton:button,read},view,actions){
  const {show,choose,step,play,adjust,scale,closeup,preset}=actions;
  const make=(tag,cls,text)=>element(tag,text,{class:'or-'+cls});
  const row=(cls,...children)=>{
    const r=make('div',cls);r.append(...children);return r;
  };
  const press=(id,title,fn)=>button(title,fn,{id:'or-'+id});
  const name=make('b','title','太陽系模型');
  const enlarged=press('visible','看得見模式',()=>scale(false));
  const exact=press('exact','真比例模式',()=>scale(true));
  const more=press('more','導覽',()=>show('guide'));
  const options=row('switch',enlarged,exact);
  options.setAttribute('role','group');options.setAttribute('aria-label','模型比例');
  const caption=make('div','caption');
  const header=row('top',row('modes',options,more),caption);
  const chooseBody=press('bodies','選行星',()=>show('pick'));
  const look=press('look','俯視',()=>preset(view.close?(view.measure?'free':'measure'):'over'));
  const detail=press('detail','近看',closeup);
  const ring=press('edge','側看環',()=>preset('edge'));
  const inner=press('inner','只看內圈',()=>preset('inner'));
  const changeClock=press('time','改時間',()=>show('clock'));
  const run=press('run','播放公轉',play);
  const stats=make('div','stats'),instruction=make('div','tip'),notice=make('span','notice');
  const core=row('field');
  const bottom=row('foot',row('legend',instruction),stats,row('buttons',chooseBody,inner,look,ring,detail),row('clock',changeClock,run));
  const picker=row('picker');
  picker.classList.add('city-study-row');
  const choices=worlds.map((p,i)=>{
    const btn=press(p.id,p.name,()=>choose(i));
    btn.style.setProperty('--tone',p.color);picker.append(btn);return btn;
  });
  const pickView=row('page',picker,make('p','small','點選天體就能近看。鍵盤按 1 到 8 選行星，0 選太陽。'));
  const input=element('input',null,{type:'datetime-local',id:'or-date',min:timeValue(FIRST),max:timeValue(LAST)});
  const label=element('label','觀測日期和時間 · UTC',{for:'or-date'});
  const bad=element('p',null,{role:'alert'});bad.hidden=true;
  const apply=()=>{
    const epoch=parseTime(input.value);
    if(epoch===null){bad.hidden=false;bad.textContent='請輸入 2000 到 2099 年間的完整日期與時間。';return;}
    adjust(epoch);show('');
  };
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();apply();}});
  input.addEventListener('input',()=>bad.hidden=true);
  const applyDate=press('apply','套用時間',apply);
  const shifts=[[-30,'−30 天'],[-1,'−1 天'],[1,'＋1 天'],[30,'＋30 天']].map(([n,name])=>{
    const btn=button(name,()=>{step(n);setInput();});
    return {btn,n};
  });
  const setInput=()=>{
    bad.hidden=true;input.value=timeValue(view.epoch);
    for(const {btn,n} of shifts)btn.disabled=view.epoch+n*DAY<FIRST||view.epoch+n*DAY>LAST;
  };
  const clockView=row('page',label,input,bad,row('line',applyDate,button('此刻',()=>{adjust(Date.now());show('');})),
    row('line',...shifts.map(({btn})=>btn)),row('line',
    press('dial','桌面日期 · 2000 年 1 月 1 日 12 時',()=>{adjust(Date.UTC(2000,0,1,12));show('');})),
    make('p','small','套用後，地面望遠鏡和下一趟太空旅程會沿用這個時間。全貌每秒走 7 天，近看每秒走 6 小時。'));
  const resource=row('read',read('讀火星為什麼是紅色的','mars.html'),read('讀地月觀察','moon.html#observe'));
  const guide=row('page',make('p','intro','拖曳或按方向鍵轉動模型。按 Enter 近看，Esc 回全貌，空白鍵播放或暫停。'),
    make('p','small','看得見模式會放大天體，分別壓縮各條軌道。切到真比例，直徑和距離就用同一把尺。1 AU 約為 1 億 4960 萬公里。'),
    make('p','small','右手四指順著自轉方向彎曲，拇指就指向金色箭頭。量傾角時，藍色虛線垂直於公轉面。太陽以黃道面作基準。'),
    tabs,control,resource,
    make('p','small','望遠鏡呈現各地的實際星空方向。模型採用日心 J2000 黃道座標。軌道線依選定時間的位置和速度畫出近似橢圓。'),
    make('p','small','Astronomy Engine 計算位置和轉軸，半徑取自 JPL 與 IAU。表面取自 NASA 模型，光照、地貌朝向與環厚為示意。'));
  const heading=make('b','heading');heading.id='or-heading';
  const dismiss=press('dismiss','收起',()=>show(''));
  const drawer=row('drawer',row('bar',heading,dismiss),pickView,clockView,guide);
  drawer.id='or-drawer';drawer.setAttribute('role','region');drawer.setAttribute('aria-labelledby',heading.id);
  const ui=row('ui',name,header,core,bottom,notice,drawer);
  const focus=el=>el.focus({preventScroll:true});
  const toggles={pick:['選天體',pickView,chooseBody],clock:['時間',clockView,changeClock],guide:['觀測指南',guide,more]};
  for(const [,,opener] of Object.values(toggles))opener.setAttribute('aria-controls',drawer.id);
  unfold('');
  stage.append(ui);
  function unfold(name,previous){
    drawer.hidden=!name;ui.classList.toggle('or-open',!!name);
    for(const [id,[title,page,opener]] of Object.entries(toggles)){
      page.hidden=name!==id;
      opener.setAttribute('aria-expanded',String(name===id));
      if(name===id)heading.textContent=title;
    }
    if(name){
      if(name==='clock')setInput();
      drawer.scrollTop=0;focus(name==='pick'?choices[view.index]:dismiss);
    }else if(previous)focus(toggles[previous][2]);
  }
  const set=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  const pressed=(el,active)=>el.setAttribute('aria-pressed',String(active));
  function update(){
    const {index,close,measure,trueScale,playing,inner:inside}=view;
    const p=worlds[index];
    choices.forEach((el,i)=>pressed(el,i===index));
    chooseBody.style.setProperty('--tone',p.color);
    set(chooseBody,p.name);
    set(detail,close?'回全貌':'近看'+p.name);
    ring.hidden=!close||p.id!=='saturn';
    inner.hidden=close||!trueScale;
    set(inner,inside?'全八顆':'內行星');
    set(look,close?(measure?'斜看':'量傾角'):view.height===Math.PI/2?'斜看':'俯視');
    pressed(enlarged,!trueScale);pressed(exact,trueScale);
    set(caption,trueScale?'大小與距離同尺'+(close?' · 近看已等比放大':' · 空心圈只標位置'):'放大天體 · 分別壓縮軌道');
    set(run,playing?'暫停':close?'播放自轉':'播放公轉');
    pressed(run,playing);
    run.disabled=!playing&&view.epoch>=LAST;
    core.ariaLabel=close?p.name+'模型':'太陽系模型';
    ui.classList.toggle('or-close',close);
    ui.classList.toggle('or-true',trueScale);
  }
  function values(p,radius,grid){
    const {close,trueScale,measure}=view;
    set(changeClock,timeValue(view.epoch).replace('T',' ')+' UTC');
    const dist=p.orbit?'距日 '+p.distance.toFixed(3)+' AU':'位於模型中心';
    const span=(Math.round(p.km*2)).toLocaleString('zh-TW')+' km';
    const tiny=radius<.0005?'< 0.001':(radius*2).toFixed(3);
    const exact=dist+'　直徑 '+tiny+' px';
    const tilt='軸傾角 '+p.tilt.toFixed(p.id==='mercury'?3:1)+'°';
    set(stats,close?tilt+'　赤道直徑 '+span:trueScale?exact:
      dist+(p.period?'　公轉約 '+p.period.toLocaleString('zh-TW',{maximumFractionDigits:0})+' 天':'　直徑 '+span));
    set(instruction,view.playing?(close?'每秒 6 小時':'每秒 7 天'):
      close?(measure?(p.retrograde?'超過 90°，逆向自轉':'金色轉軸與藍色虛線的夾角'):
        view.edge?'從環面上方約 2° 看，環像細線':grid?'金線是軸 · 青線隨球轉':'拖曳轉向 · 金線是自轉軸'):
      view.inner?'水星、金星、地球、火星':'拖曳轉向 · 點天體近看');
  }
  return {core,drawer,ui,unfold,update,values,notice,run,
    close(){root.prepend(tabs,control);ui.remove();}};
}
