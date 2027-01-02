// Opt-in commentary for the island's own services. The existing vehicle state
// owns arrivals and destinations. No parallel schedules or background vehicles.
import {nightPreview,setNightPreview} from './display.js';
import {islandStation} from './island-station.js';

const stationQuestion='想一想，為什麼站名會在樓上和樓下各出現一次？';
const people={
  bus:{role:'跟車員',name:'小禾',line:'路邊公車',entry:'shuttle-old',start:'old',tint:'#fbbe70',
    ask:'在橘色站牌旁上車。試著在車內、車外各看一次，到站時哪一側有站牌？',
    light:'找橘色站牌，沿路緣候車。',dark:'夜景中先認站棚輪廓，再看車頭的方向。'},
  rail:{role:'站務員',name:'阿澄',line:'地面火車',entry:islandStation.id,tint:'#8cd6bc',
    ask:'從候車大廳沿指標到月台。上車後先核對方向，再決定要不要改往另一站。',
    light:'沿月台雨棚找候車處。',dark:'在夜景裡找大廳入口，再對照票面站名。'},
  metro:{role:'轉乘客',name:'小岑',line:'地下捷運',entry:'metro-centre',tint:'#99cef4',
    ask:'從地面入口走下樓，到 B1 找月台。'+stationQuestion,
    light:'在街面找捷運入口，列車在地下。',dark:'地面切成夜景，地下月台仍靠站內照明辨路。'}
};

export function lineAt(s){
  if(s.rail)return s.rail.island?'rail':'metro';
  if(s.shuttle||s.busStop>=0||s.district?.startsWith('shuttle-'))return 'bus';
  if(s.trainTicket||s.stationIndoor||s.district==='island-station'||s.district==='island-sports')return 'rail';
  if(s.subway||s.district?.startsWith('metro-'))return 'metro';
  return '';
}
export function clockText(ms){
  const seconds=Math.floor(Math.max(0,ms)/1000);
  const two=n=>String(n).padStart(2,'0');
  return two(Math.floor(seconds/60))+':'+two(seconds%60);
}
export function bulletin(s,key,name){
  const person=people[key];
  const here=lineAt(s)===key;
  const service=here?(s.shuttle||s.rail):null;
  const phase=service?.phase;
  const dest=service?.to&&name(key,service.to);
  const stop=service&&(service.stop||service.at);
  const at=stop&&name(key,stop);
  let story=person.ask,act=0,title='選起點';
  if(here){
    [act,title]=[1,'找站'];
    if(key==='metro'&&s.subway==='樓梯')story='你在樓梯上。繼續往下走，到 B1 再看月台方向。';
    if(key==='rail'&&s.trainTicket?.issued)story='手上的票往'+s.trainTicket.choice.name+'。到月台後，把票和車內方向比一比。';
    if(key==='metro'&&s.metroExit){
      [act,title]=[3,'出站'];
      story='沿出口箭頭上樓，回到地面。'+stationQuestion;
    }else if(key==='metro'&&s.subway==='B1'&&!phase){
      title='找月台';
      story='已到 B1，沿青綠色標記找候車區。'+stationQuestion;
    }else if(phase){
      title='候車';
      if(phase==='ready')story='你在'+at+'。車輛已停靠，下一站是'+dest+'。上車前再看一次方向。';
      else if(phase==='approach'||phase==='waiting')story='你在'+at+'。車正往這裡來，留意到站後哪個按鈕改變了。';
      else if(phase==='no-car'||phase==='platform'||phase==='elsewhere')story='你在'+at+'。車還沒到，先看候車提示，等車輛停靠。';
      else if(phase==='boarded'){
        title='上車';
        story=key==='rail'?'看清方向再改站':'找車門上方的站名';
      }else if(phase==='riding'){
        [act,title]=[2,'行車'];
        story=key==='bus'?(service.interior?'從車窗找站牌':'從車外看靠站方向'):key==='rail'?'沿鐵軌找月台':'找地下月台的站名';
      }else if(phase==='arrived'){
        [act,title]=[3,'抵達'];
        story=key==='bus'?'站牌在車的哪邊？':key==='rail'?'對照票面和月台':'從月台找上樓的方向';
      }
    }
  }
  return {act,title,story,here,phase,person};
}

// Measure elapsed visitor time, not the simulated train's scheduled journey.
// Switching the shuttle camera or receiving duplicate frames never resets it.
export function journey(){
  let phase='',start=0,elapsed=0;
  return function read(next,now){
    if(next==='riding'&&phase!=='riding')start=now;
    if(next==='riding'||phase==='riding')elapsed=Math.max(0,now-start);
    if(next!=='riding'&&next!=='arrived')elapsed=0;
    phase=next;
    return elapsed;
  };
}

let tracking='',reached=false,lastPhase='',lastCopy='',timer,riding,lastRide;
const elapsed=journey();
export function syncRide(s,strip,name){
  if(!tracking)return;
  const current=bulletin(s,tracking,name);
  if(current.here)reached=true;
  if(reached&&!current.here&&s.mode==='overview')tracking='';
  const {phase,person,act,title,story}=current;
  const active=!!tracking&&(phase==='riding'||phase==='arrived'||phase==='boarded');
  const key=active?[tracking,phase,story,nightPreview].join('|'):'';
  if(lastPhase===phase&&lastCopy===key)return;
  const previous=lastPhase;
  lastPhase=phase;lastCopy=key;
  clearInterval(timer);
  const now=elapsed(phase,performance.now());
  if(phase==='riding'&&previous!=='riding'){
    const service=s.rail||s.shuttle;
    riding={line:tracking,from:name(tracking,service.stop||service.at),to:name(tracking,service.to)};
  }
  if(phase==='arrived'&&previous==='riding'&&riding?.line===tracking){
    lastRide={...riding,time:clockText(now)};
  }
  if(phase!=='riding')riding=null;
  strip.hidden=!active;
  if(!active){strip.replaceChildren();return;}
  const headline=document.createElement('strong');
  headline.textContent=person.name+' · 第'+act+'幕 '+title;
  const clock=document.createElement('time');
  clock.textContent=clockText(now);
  clock.title='本段用時（分、秒）';
  if(phase!=='arrived')clock.setAttribute('aria-hidden','true');
  const copy=document.createElement('span');
  copy.textContent=(nightPreview?'夜景':'日景')+'｜'+story;
  strip.replaceChildren(headline,clock,copy);
  if(phase==='riding')timer=setInterval(()=>{
    const text=clockText(elapsed('riding',performance.now()));
    if(clock.textContent!==text)clock.textContent=text;
  },500);
}

const style=`
#exhibit:has(.traffic-news){width:min(475px,calc(100% - 22px));max-height:92dvh;background:#f6f6ec}
#exhibit:has(.traffic-news) .dialog-head{padding:8px 12px;background:#133a3a;color:#fff}
#exhibit:has(.traffic-news) .dialog-head h2{font-size:1.12rem}
#exhibit:has(.traffic-news) .dialog-head button{min-height:44px}
#exhibit:has(.traffic-news) .dialog-head p{color:#c1e7d9}
#exhibit:has(.traffic-news) .dialog-body{padding:12px}
.traffic-news{font:500 15px/1.55 system-ui;color:#143938}
.traffic-news .cast-tabs{display:flex;gap:4px}
.traffic-news button{min-height:44px;border:1px solid #87a59c;color:inherit;font:700 15px/1.35 system-ui;border-radius:8px;padding:6px;background:#fffef9}
.traffic-news .cast-tabs button{flex:1;font-size:clamp(14px,3.9vw,16px)}
.traffic-news button[aria-pressed=true]{background:#184f48;color:#fffcf1}
.traffic-news .cast-story{display:flex;align-items:center;gap:12px;padding:13px;background:#e1eeea;border-radius:12px 12px 0 0;margin-top:12px}
.traffic-news .cast-story svg{width:64px;flex:none;align-self:flex-start}
.traffic-news .cast-story strong{font-size:1.06em}
.traffic-news .cast-story p,.traffic-news .cast-tip{margin:4px 0 0}
.traffic-news .cast-light{display:flex;align-items:center;gap:10px;margin:10px 0}
.traffic-news .cast-light button{flex:none}
.traffic-news .cast-tip{font-size:14px;line-height:1.5}
.traffic-news .cast-log{margin:8px 0;padding:7px;border-left:3px solid #396a61;font:600 14px/1.5 system-ui;background:#e3ede7}
.traffic-news .cast-stop{width:100%;font-size:14px}
.traffic-news .cast-go{position:relative;display:block;width:100%;overflow:hidden;border:0;border-radius:0 0 12px 12px;background:#123538;color:#fff;line-height:1.6;text-align:left;padding:10px 12px}
.traffic-news .cast-go small{display:flex;align-items:center;justify-content:space-between;gap:4px;color:#fbd886;font:600 13px/1.6 system-ui;font-variant-numeric:tabular-nums}
.traffic-news .cast-go strong{display:block;font-size:17px;margin-top:4px}
.traffic-news .cast-go:focus-visible{outline:3px solid #b35c00;outline-offset:2px}
.traffic-news .cast-go strong:after{content:' →'}
.traffic-news .cast-foot{display:block;font-size:13px;color:#49625c;padding-top:6px}
@media (prefers-reduced-motion:no-preference){
 .traffic-news .cast-go strong{animation:cast-arrive .46s ease-out both}
 @keyframes cast-arrive{from{opacity:.35;transform:translateX(20px)}}
}
@media(max-height:640px), (max-width:350px){
 #exhibit:has(.traffic-news) .dialog-body{padding:8px}
 .traffic-news .cast-story{padding:8px;gap:8px;margin-top:8px}
 .traffic-news .cast-story svg{width:44px}
 .traffic-news .cast-light{margin:6px 0}
 .traffic-news .cast-go{padding:8px}
 .traffic-news .cast-go strong{font-size:16px}
 .traffic-news .cast-tabs button{padding-inline:2px}
}
`;

function portrait(key){
  const accent=people[key].tint;
  const cap=key!=='metro';
  return `<svg viewBox="0 0 76 76" aria-hidden="true">
    <circle cx="38" cy="38" r="38" fill="${accent}"/>
    <path d="M12 63 Q19 49 37 49 Q56 49 64 63 Q40 87 12 63" fill="#225154"/>
    <path d="M28 51 L38 67 L49 51" fill="#fffdf1"/>
    <path d="M18 39 Q13 8 37 9 Q63 7 58 40 L54 49 H21Z" fill="#2e3538"/>
    <ellipse cx="38" cy="35" rx="17" ry="19" fill="${key==='rail'?'#cb916b':'#edb488'}"/>
    <path d="M20 34 Q30 31 36 21 Q44 30 56 30 L54 18 L33 13 L23 20Z" fill="#303739"/>
    <path d="M31 36v2m14-2v2 M34 44q4 4 8 0" fill="none" stroke="#3c3630" stroke-width="2" stroke-linecap="round"/>
    ${cap?'<path d="M17 23 Q17 6 38 6 Q58 6 59 23 L64 27 H18 Z" fill="#21484c"/><path d="M18 21H58" stroke="#faf1c9" stroke-width="3"/><circle cx="39" cy="14" r="4" fill="#ffca6b"/>':'<path d="M20 35L56 35 M25 34h11v6H25zM40 34h11v6H40z" fill="none" stroke="#315554" stroke-width="1.6"/>'}
  </svg>`;
}
export function mount(root,state,name,follow,canRide){
  const initial=lineAt(state);
  let line=initial||tracking||'bus';
  root.innerHTML=`<style>${style}</style>
    <div class="cast-tabs" role="group" aria-label="選一條線跟看"></div>
    <section class="cast-story" aria-live="polite"></section>
    <button type="button" class="cast-go"><small><span></span><span data-day></span></small></button>
    <p class="cast-log" hidden></p>
    <div class="cast-light"><button type="button"></button><p class="cast-tip"></p></div>
    <button type="button" class="cast-stop" hidden>結束跟看</button>
    <small class="cast-foot">角色是島上導覽。日夜由你切換，搭車時計本段用時。螢幕時間來自裝置，與班表無關。</small>`;
  const get=s=>root.querySelector(s);
  const report=get('.cast-story'),go=get('.cast-go'),time=get('[data-day]');
  const switcher=get('.cast-light button');
  const dialog=root.closest('dialog');
  const header=dialog.querySelector('.dialog-head p');
  const deviceTime=()=>{
    const now=new Date();
    header.textContent='島上導覽 · 裝置 '+[now.getHours(),now.getMinutes(),now.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':');
  };
  deviceTime();
  const tick=setInterval(()=>{
    if(!root.isConnected||!dialog.open){clearInterval(tick);return;}
    deviceTime();
  },1000);
  dialog.addEventListener('close',()=>clearInterval(tick),{once:true});
  const tabs=Object.entries(people).map(([id,person])=>{
    const tab=document.createElement('button');
    tab.type='button';tab.dataset.service=id;tab.textContent=person.line;
    tab.onclick=()=>{line=id;update();};
    get('.cast-tabs').append(tab);
    return tab;
  });
  function update(){
    for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.service===line));
    const {person,story,here,act,title}=bulletin(state,line,name);
    report.innerHTML=portrait(line)+'<div><strong></strong><p></p></div>';
    get('.cast-story strong').textContent=person.role+' · '+person.name;
    get('.cast-story p').textContent=story;
    get('.cast-go small span').textContent=act?'第'+act+'幕 · '+title:'序幕 · '+title;
    time.textContent=nightPreview?'地面夜景':'地面日景';
    const action=document.createElement('strong');
    const stop=line==='rail'?islandStation.name:name(line,person.start||person.entry);
    action.textContent=!canRide?'看'+stop+'平面介紹':here?'原地跟看'+person.line:'到'+stop+'跟看';
    get('.cast-go strong')?.remove();go.append(action);
    switcher.textContent=nightPreview?'換日景':'換夜景';
    const day=here&&line==='metro'&&state.subway
      ?(state.metroExit?'走出站口，回頭看街面上的站名。':'在站內找 B1 月台的標記。'):person.light;
    get('.cast-tip').textContent=nightPreview?person.dark:day;
    get('.cast-stop').hidden=tracking!==line;
    const log=get('.cast-log');
    log.hidden=lastRide?.line!==line;
    if(!log.hidden)log.textContent='上一程 · '+lastRide.from+' → '+lastRide.to+' · '+lastRide.time;
  }
  get('.cast-stop').onclick=()=>{
    tracking='';reached=false;
    update();go.focus({preventScroll:true});
  };
  if(!canRide){
    switcher.hidden=true;
    get('.cast-foot').textContent='3D 尚未啟用。可先閱讀平面路線，回到 3D 後再跟車。';
  }
  switcher.onclick=()=>{setNightPreview(!nightPreview);update();};
  go.onclick=()=>{
    if(!canRide){follow(people[line].entry);return;}
    tracking=line;
    reached=line===initial;
    follow(reached?null:people[line].entry);
  };
  update();
}
