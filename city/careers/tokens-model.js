// A symbol-matching puzzle, with no distances, weapons data or real tracks.
// One card in each hand matches BOTH the outline and the printed pips.
export const shapes=['圓環','菱形','三角'];
export const rounds=3,stock=4,limit=5,period=6000;
export const name=t=>shapes[t.shape]+' '+t.pips+' 點';
export function deck(pick){
  return Array.from({length:rounds},()=>{
    const shape=pick(3),pips=1+pick(3);
    const sample={shape,pips};
    const pair=[{shape,pips:1+(pips+pick(2))%3},{pips,shape:(shape+1+pick(2))%3}];
    if(pick(2))pair.reverse();
    const cards=pair.slice();
    cards.splice(pick(3),0,{...sample});
    return {sample,cards};
  });
}
export function ready(hands){
  return {hands,stage:'brief',hits:0,ammo:stock,shown:false,choice:-1,on:false,manual:false,
    heat:0,cause:'',excluded:[],text:'',scans:0,elapsed:0};
}
export const hand=s=>s.hands[s.hits];
export const canPick=(s,i)=>s.stage==='match'&&s.shown&&Number.isInteger(i)&&
  i>=0&&i<3&&!s.excluded.includes(i);
function finish(s,cause,text){
  s.on=false;
  s.stage=cause?'lost':'won';
  s.cause=cause;
  s.text=text;
}
function pulse(s){
  s.heat++;
  s.elapsed=0;
  if(s.heat>=limit){
    return finish(s,'light','雷達開得太久，曝光滿五格，被定位反擊。下次取得畫面後，可以先關雷達再慢慢看。');
  }
  s.scans++;
  if(!s.shown){
    s.shown=true;
    s.text='看輪廓，也要數亮點。';
  }else{
    const {cards,sample}=hand(s);
    const i=cards.findIndex((t,i)=>t.shape!==sample.shape&&!s.excluded.includes(i));
    if(i>=0){
      if(s.choice===i)s.choice=-1;
      s.excluded.push(i);
      s.text='再掃一次，排除 '+('ABC'[i])+'。它的輪廓不同。';
    }else s.text='曝光增加一格，這一輪已沒有新線索。';
  }
}
// The optional untimed practice uses one pulse per scan or submission with
// the light still on. Timed mode counts only visible, unpaused game time.
export function advance(s,ms){
  if(s.manual||s.stage!=='match'||!s.on||!Number.isFinite(ms)||ms<=0)return;
  s.elapsed+=ms;
  while(s.on&&s.elapsed>=period){
    const rest=s.elapsed-period;
    pulse(s);
    s.elapsed=rest;
  }
}
export function start(s,manual){
  if(s.stage!=='brief')return;
  s.stage='match';s.manual=manual;
}
export function scan(s){
  if(s.stage!=='match')return;
  s.on=true;
  pulse(s);
}
export function off(s){s.on=false;}
export function select(s,index){
  if(canPick(s,index))s.choice=index;
}
export function check(s){
  if(!canPick(s,s.choice))return;
  if(s.manual&&s.on){
    s.heat++;
    if(s.heat===limit){
      finish(s,'light','送出時雷達仍亮著，曝光滿五格，被定位反擊。下一局可以先關雷達，畫面會保留。');
      return;
    }
  }
  s.on=false;
  const {sample,cards}=hand(s);
  const t=cards[s.choice],letter='ABC'[s.choice];
  s.ammo--;
  if(t.pips!==sample.pips||t.shape!==sample.shape){
    const why=t.pips!==sample.pips?'點數不同':'輪廓不同';
    const clue=letter+' 是'+name(t)+'，卡片是'+name(sample)+'，'+why+'。';
    if(s.ammo<rounds-s.hits){
      return finish(s,'stock',clue+'還有 '+(rounds-s.hits)+' 靶，只剩 '+s.ammo+' 枚飛彈。');
    }
    s.text=clue+'耗掉一枚。再選一次。';
    s.excluded.push(s.choice);
    s.choice=-1;
    return;
  }
  s.hits++;
  if(s.hits===rounds){
    return finish(s,'','三輪都核對了輪廓和點數，成功分辨練習靶。');
  }
  s.text=letter+' 符合'+name(sample)+'，辨認正確。';
  s.stage='next';
}
export function next(s){
  if(s.stage!=='next')return;
  s.stage='match';
  s.text='';s.shown=false;s.choice=-1;s.excluded=[];s.scans=0;
}
export function retry(s){
  if(s.stage!=='lost')return;
  const manual=s.manual;
  Object.assign(s,ready(s.hands));start(s,manual);
}
