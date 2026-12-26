import {stance,stride,reach,target,tipForward} from '../architecture/fencing.js';

// The measured distance is the spacing of the two starting marks.
// This practice strip slows down a single exchange. It does not referee
// priority, off-target touches or competition scoring.
export const spacing=i=>2*stance-i*stride;
export const inRange=i=>spacing(i)<=reach;
// Invert the position of the tip along the piste. Stop at the jacket,
// even if the current frame would overshoot the point of contact.
function extension(i){
  const aim=spacing(i)-target;
  if(!inRange(i))return 1;
  let low=0,high=1;
  for(let n=0;n<12;n++){
    const f=(low+high)*.5;
    const x=tipForward(f);
    if(x<aim)low=f;
    else high=f;
  }
  return (low+high)/2;
}
const contact=extension(1);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const durations={prepare:1.46,incoming:1.72,retreat:.56,deflect:.53,riposte:2.93,counter:3.92,
  thrust:.38,touch:.59,short:.58,late:.51,recover:.43};
export const resting=phase=>['ready','miss','scored','award','finish'].includes(phase);

export function bout(announce=()=>{}){
  const s={phase:'ready',age:0,t:0,round:1,points:0,opponent:0,free:false,
    mark:0,step:0,move:0,left:0,armed:false,note:'',detail:'',result:''};
  let pending='',previous='',failure='',hint='';
  function change(name){
    previous=s.phase;s.phase=name;s.age=0;s.left=span();
    announce(name);
  }
  function span(){
    const d=durations[s.phase]||0;
    if(!s.free)return d;
    if(s.phase==='prepare')return [1.75,.97,1.38][(s.points+2*s.opponent)%3];
    return ['incoming','riposte','counter'].includes(s.phase)?d*.63:d;
  }
  function reset(){
    s.mark=s.round===1?0:1;
    s.step=s.move=0;s.armed=false;s.note=s.detail=s.result=pending='';
    change(s.round===1?'measure':'prepare');
  }
  function start(){
    if(!resting(s.phase))return;
    if(s.phase==='award'||s.phase==='finish'){
      s.free=true;s.round=0;s.points=s.opponent=0;
    }else if(s.phase==='scored'&&!s.free)s.round++;
    reset();
  }
  function end(win){
    s.note=win?(s.result==='dodge'?'退開再補步，碰到了！':s.result==='parry'?'擋開來劍，還擊成功':'距離剛好，碰到了！'):failure;
    s.detail=win?(s.result==='dodge'?'後退避開劍尖，再前進才夠得著。':
      s.result==='parry'?'不必退遠，擋開後可以馬上還擊。':'前進一步，讓劍尖多靠近 36 公分。'):hint;
    if(win)s.points++;
    else if(s.free)s.opponent++;
    if(s.free&&(s.points===3||s.opponent===3))change('finish');
    else if(!s.free&&s.points===3)change('award');
    else change(win?'scored':'miss');
  }
  function miss(title,detail,how='recover'){
    failure=title;hint=detail;pending='';change(how);
  }
  function act(action){
    const {phase,mark,round,step}=s;
    if(!['measure','prepare','incoming','counter','riposte'].includes(phase))return;
    if(step>0){
      if(action==='attack')pending=action;
      return;
    }
    if(action==='advance'||action==='back'){
      const shift=action==='advance'?1:-1;
      if(phase==='prepare'&&shift<0){
        miss('退得太早了','等橘燈亮起，陪練出劍時再退。');
        return;
      }
      if(mark+shift>1||mark+shift< -1){
        s.detail=shift>0?'已經夠近，試著出劍。':'到後線了，往前走。';return;
      }
      s.mark+=shift;s.step=.263;s.move=shift;s.detail='';
      return;
    }
    if(action==='guard'){
      if(phase==='prepare'){
        miss('格擋太早','等橘燈和出劍提示一起出現再擋。');return;
      }
      if(phase==='incoming'&&inRange(mark)){
        if(round===2){
          s.detail='這回練後退，往左退一步。';return;
        }
        s.result='parry';change('deflect');return;
      }
      s.detail=phase==='measure'?'陪練沒出劍，試著主動刺擊。':'來劍已避開，換你出劍。';
      return;
    }
    if(action!=='attack')return;
    if(phase==='prepare'||phase==='incoming'){
      miss(round===2?'先避開來劍':round===3?'先格擋再還擊':'陪練已經在進攻',
        '這是防守練習，等接下來的還擊提示。');
      return;
    }
    s.armed=inRange(mark);
    change('thrust');
  }
  function turn(){
    switch(s.phase){
      case 'prepare':change('incoming');break;
      case 'incoming':
        if(!inRange(s.mark)&&s.step<=.125){
          if(s.round===3){
            miss('避開了，換個方法','這回留在原地，橘燈亮時格擋。');break;
          }
          s.result='dodge';change('retreat');
        }else miss('來劍碰到了你',s.round===3?'橘燈亮起時按格擋。':'橘燈亮起就退，別急著往前。','late');
        break;
      case 'retreat':change('counter');break;
      case 'deflect':change('riposte');break;
      case 'counter':
      case 'riposte':miss('還擊慢了一點','對方收劍時，抓緊空檔出劍。');break;
      case 'thrust':
        if(s.armed)change('touch');
        else miss('還差 '+Math.round((spacing(s.mark)-reach)*100)+' 公分','先前進，讓劍尖靠近再刺擊。','short');
        break;
      case 'touch':case 'short':case 'late':change('recover');break;
      case 'recover':end(previous==='touch');break;
    }
  }
  function tick(dt){
    if(resting(s.phase))return;
    s.t+=dt;
    if(s.step>0){
      s.step=Math.max(0,s.step-dt);
      if(!s.step&&pending){const key=pending;pending='';act(key);}
    }
    s.age+=dt;
    const d=span();
    s.left=Math.max(0,d-s.age);
    if(d&&s.age>=d)turn();
  }
  function pose(reduce=false){
    const {phase,step,mark,move,age}=s;
    const arm=phase==='incoming'?age/span():0;
    const f=step?1-step/.263:1;
    const offset=(1-smooth(f))*move*stride;
    const at=-stance+mark*stride-offset;
    const first=offset-(1-smooth(f*2))*move*stride;
    const last=offset-(1-smooth(f*2-1))*move*stride;
    const player={front:move>0?first:last,rear:move>0?last:first},foe={};
    if(!reduce){
      player.bob=.011*Math.sin(s.t*5);foe.bob=-player.bob;
    }
    if(phase==='incoming'){
      foe.wind=1-smooth(arm*2.3);
      foe.lunge=.1+.53*arm;
    }
    if(phase==='late'||phase==='retreat')foe.lunge=phase==='late'?contact:1-.83*smooth(age/.56);
    if(phase==='deflect'){
      const t=smooth(age/.34);
      player.guard=t;player.foil=-.33*t;
      foe.lunge=.67;foe.foil=.56*t;
    }
    if(phase==='riposte'){player.guard=.62;foe.foil=.38;}
    if(phase==='thrust'||phase==='touch'||phase==='short'){
      player.lunge=(s.armed?contact:1)*(phase==='thrust'?smooth(age/.38):1);
      foe.foil=.34;
    }
    if(phase==='recover'){
      const t=1-smooth(age/.43);
      if(previous==='touch'||previous==='short')player.lunge=t*(s.armed?contact:1);
      if(previous==='late')foe.lunge=t*contact;
    }
    return {at,player,foe};
  }
  return {s,start,act,tick,pose,span};
}
