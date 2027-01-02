import {driveSeal} from '../challenge-labels.js?v=1';
import {complete,learned} from '../learning-record.js';
import {rollDoors} from '../architecture/fire-plan.js';
import {driveView} from './drive-view.js';
import {unit,course as p,practice,clamp} from './drive-motion.js';
import {playSession} from './session.js';
import style from './drive.css';

const ink='#123745',gold='#ffbd42',green='#64ffd2';
const icon=`<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2">
  <circle cx="14" cy="14" r="11"/><path d="M4 12h20M14 12v12M10 13l4 5 4-5"/></svg>`;
// Driver-up clearance mirror. The yellow bar is at the rear axle. The
// jambs, band and parking bays are drawn from the driving coordinates.
const scope=`<svg aria-label="黃線標後輪，綠帶是轉彎位置" role="img" class="drive-mirror" viewBox="-5 -7 10 11">
  <g class="drive-road" stroke-width=".15" stroke="#fbe7ae" fill="none">
    <path d="M${unit.x-22} ${p.lane}h44" stroke-dasharray="1 .9" opacity=".45"/>
    <rect fill="#089475" stroke="${green}" x="${unit.door[0]-.66}" y="${p.line-p.zone}" width="${unit.door[1]-unit.door[0]+1.32}" height="${p.zone*2}"/>
    ${unit.door.map((x,i)=>`<path d="M${x} ${p.line-3.8}v3.6h${i?5:-5}" stroke-width=".26"/>`).join('')}
    ${[p.east,p.west].map(x=>`<rect stroke="${green}" stroke-width=".2" fill="#1e947983" x="${x-p.length}" y="${p.lane-p.width}" width="${2*p.length}" height="${2*p.width}"/>`).join('')}
    <path class="tire" stroke="${green}"/><path class="tire" stroke="${gold}"/>
  </g>
  <rect x="-1" y="-2.16" height="4.27" width="2" rx=".25" fill="#fb6550" stroke="#fff" stroke-width=".095"/>
  <path d="M-.87 -.98h1.74v-.74H-.87Zm.22 1.04h1.3V.8h-1.3Z" fill="${ink}"/>
  <path d="M-.31 -1.14 0 -1.55l.31.41" fill="none" stroke="#fff" stroke-width=".14"/>
  <path d="M-1.35 ${p.rear}h2.7" stroke="${gold}" stroke-width=".31" stroke-linecap="round"/>
</svg>`;
const markup=`
<div class="drive">
  <div class="drive-head">
    <div class="drive-speed">${icon}<output aria-live="off">水箱車</output></div>
    <button type="button" data-view aria-keyshortcuts="C">車外</button>
    <button type="button" data-pause aria-keyshortcuts="P" hidden>暫停</button>
    <button type="button" data-leave aria-keyshortcuts="Escape">回車庫</button>
  </div>
  ${scope}
  <div class="drive-dash">
    <div class="drive-tip"><strong role="status"></strong><small></small></div>
    <div class="drive-keys">
      <button type="button" data-act="left" aria-keyshortcuts="ArrowLeft A">左轉</button>
      <button type="button" data-act="trace" aria-keyshortcuts="T" hidden>看輪跡</button>
      <button type="button" data-act="go" aria-keyshortcuts="ArrowUp W">前進</button>
      <button type="button" data-act="brake" aria-keyshortcuts="ArrowDown S Space">煞車</button>
      <button type="button" data-act="right" aria-keyshortcuts="ArrowRight D">右轉</button>
    </div>
  </div>
</div>`;
const keyMap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'go',ArrowUp:'go',
  ArrowDown:'brake',KeyS:'brake',Space:'brake',KeyC:'view',KeyT:'trace',KeyP:'pause',KeyR:'reset'};
const set=(el,t)=>{if(el.textContent!==t)el.textContent=t;};
const one=v=>v.toFixed(1);
const faults={
  door:['車身會擦到門框','車頭出去了，後輪還沒過門。等黃線進綠帶再轉。'],
  bay:['旁邊還有車','先直行，等後輪離開車庫再轉。'],
  hydrant:['會碰到路旁消防栓','留意後輪走的內側，晚一點轉。'],
  kerb:['車頭會越過路緣','轉得太晚了。黃線進綠帶時就轉。'],
  past:['滑過停車框了','煞車後還會滑一段。等煞車鍵亮起就按。'],
  offset:['車身偏離停車框','轉彎位置會改變整條輪跡。等黃線進綠帶再轉。']
};

function open({engine,root,on,q,focus,reduce}){
  const host=engine.driveHost();
  if(!host)throw Error('請回水箱車駕駛座旁');
  const game=practice(rollDoors.get(unit.id)),{s}=game;
  const pad=q('.drive'),hint=q('strong'),note=q('small'),speed=q('output');
  const look=q('[data-view]'),pause=q('[data-pause]'),go=q('[data-act=go]'),brake=q('[data-act=brake]');
  const left=q('[data-act=left]'),right=q('[data-act=right]'),road=q('.drive-road');
  const trace=q('[data-act=trace]');
  const paths=road.querySelectorAll('.tire'),touch=matchMedia('(pointer:coarse)').matches;
  const view=driveView(host,game,engine.studyAssets,reduce);
  let outside=0,drag,dirty=true,lock=0,finished,rewind,ms=0;
  function map(){
    const pose=game.pose(),deg=pose.yaw*180/Math.PI;
    road.setAttribute('transform',`rotate(${180+deg}) translate(${-pose.x} ${-pose.z})`);
    for(const [i,path] of paths.entries()){
      if(!s.side){path.removeAttribute('d');continue;}
      const start=game.pose(s.at),r=i?p.back:p.front,b=(i?0:p.base)-p.rear;
      const u=start.x+s.side*p.track,v=start.z+b;
      const x=pose.x+s.side*p.track*Math.cos(pose.yaw)+b*Math.sin(pose.yaw);
      const z=pose.z-Math.abs(p.track*Math.sin(pose.yaw))+b*Math.cos(pose.yaw);
      const after=Math.max(0,s.d-s.at-p.arc)*s.side;
      path.setAttribute('d',`M${u} ${v}A${r} ${r} 0 0 ${s.side>0?0:1} ${x-after} ${z}H${x}`);
    }
  }
  function update(){
    const leg=rewind?'rewind':s.paused?'paused':s.leg;
    const run=leg==='run',end=leg==='miss'||leg==='done',open=s.shutter===1;
    const play=run||end,turn=run&&game.green(),cue=run&&game.cue();
    const distance=game.remaining()*p.scale;
    if(pad.dataset.leg!==leg)pad.dataset.leg=leg;
    pad.toggleAttribute('data-turn',turn);pad.toggleAttribute('data-cue',cue);
    pad.toggleAttribute('data-outside',outside>0);
    pad.toggleAttribute('data-trace',outside===2);
    pad.toggleAttribute('data-steady',view.outside===outside&&!rewind);
    trace.hidden=leg!=='done';
    set(trace,outside===2?'看停車':'看輪跡');
    pad.toggleAttribute('data-rolling',run&&!s.brake);
    look.hidden=!open||!!rewind||s.paused;
    pause.hidden=!run;left.hidden=right.hidden=!run||!!s.side;
    go.hidden=run&&!!s.side&&!s.brake||!!rewind||leg==='opening';
    brake.hidden=!run;
    go.disabled=performance.now()<lock||run&&!s.brake;
    brake.disabled=s.brake;
    set(speed,play||s.paused?one(s.speed*p.scale*3.6)+' km/h':'水箱車');
    set(look,outside?'車內':'車外');
    let title,sub,action='前進';
    if(leg==='locked'){
      title='先打開車庫門';sub='門升到頂才能出車。';action='開車庫門';
    }else if(leg==='opening'){
      title='車庫門正在升起';sub='先停在原地。';
    }else if(leg==='ready'){
      title='先直行，讓後輪出車庫';
      sub=touch?'點前進就會持續開。黃線標出後輪。':'按 ↑ 前進，← → 轉彎，空白鍵煞車。';
    }else if(leg==='paused'){
      title='練習暫停';sub='保留剛剛的速度和轉向。';action='繼續';
    }else if(leg==='rewind'){
      title='沿原路回放';sub='回到原本的車位。';
    }else if(leg==='miss'){
      [title,sub]=faults[s.reason];action='再試一次';
    }else if(leg==='done'){
      title=(finished?'再次完成':'護照蓋章')+' · '+driveSeal.name;
      if(outside===2){
        title='內輪差 '+one(p.difference*p.scale)+' 公尺';
        sub='綠線是前輪，黃線是後輪。後輪轉得更靠內，白線是兩條輪跡的間距。';
      }else sub='轉彎時，內側後輪比前輪更靠近彎心。回看剛才的輪跡。';
      action='再開一次';
    }else if(s.brake){
      title=s.speed?'煞車中':'已停穩，可以再前進';
      sub=s.side?'整台車都要停進綠框。':'黃線進綠帶再選方向。';
    }else if(turn){
      title='現在轉彎，選一邊';
      sub='左往商場，右往警察局。';
    }else if(!s.side){
      title=distance>0?'後輪距綠帶 '+one(Math.max(0,distance-p.zone*p.scale))+' m':'已經越過綠帶';
      sub=distance>0?'看小圖，黃線進綠帶再轉。':'留意前方路緣。';
    }else if(!game.straight()){
      title=s.side>0?'左轉往商場':'右轉往警察局';
      sub='轉滿直角會自動回正，再找停車綠框。';
    }else if(cue){
      title='現在煞車，停進綠框';
      sub=touch?'點一下煞車。':'按空白鍵煞車。';
    }else{
      title='距停車框中心 '+one(Math.abs(distance))+' m';sub='等煞車鍵亮起。';
    }
    set(hint,title);set(note,sub);set(go,action);map();
  }
  function act(key){
    if(rewind||!root.hasAttribute('data-ready'))return;
    if(key==='view'&&!look.hidden){
      outside=outside?0:1;view.head.x=view.head.y=0;
    }else if(key==='trace'&&!trace.hidden){
      outside=outside===2?1:2;view.head.x=view.head.y=0;
    }else if((key==='pause'||s.paused&&key==='go')&&s.leg==='run')s.paused=!s.paused;
    else if(s.paused)return;
    else if((key==='go'||key==='reset')&&['miss','done'].includes(s.leg)){
      if(performance.now()<lock)return;
      rewind=view.rewind();ms=0;lock=0;
    }else if(key==='go'||key==='left'||key==='right'||key==='brake')game.action(key);
    else return;
    dirty=true;update();focus();
  }
  on(look,'click',()=>act('view'));on(pause,'click',()=>act('pause'));
  // Brake on contact. A touch click can arrive several frames after
  // the finger lands. Keep click for keyboard and assistive activation.
  on(brake,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||brake.disabled)return;
    e.preventDefault();act('brake');
  });
  for(const button of [go,left,right,brake,trace])on(button,'click',()=>act(button.dataset.act));
  on(pad,'pointerdown',e=>{
    if(outside||rewind||s.paused||e.target.closest('button')||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    pad.setPointerCapture(e.pointerId);
  });
  on(pad,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    view.head.x=clamp(view.head.x-(e.clientX-drag.x)*.006,-1.26,1.26);
    view.head.y=clamp(view.head.y-(e.clientY-drag.y)*.005,-.35,.24);
    drag.x=e.clientX;drag.y=e.clientY;dirty=true;
  });
  on(pad,'lostpointercapture',()=>{drag=null;});
  return {transition:view.transition,returnTime:view.returnTime,dispose:view.restore,
    resize(){view.resize();update();},
    pause(){if(!rewind&&!s.paused&&s.leg==='run')act('pause');},
    key(e){
      const action=keyMap[e.code];
      if(!action||e.code==='Space'&&e.target.closest('button'))return;
      e.preventDefault();
      if(!e.repeat)act(action);
    },
    tick(dt){
      if(rewind){
        ms+=dt*1000;
        if(ms<rewind.duration&&!reduce){rewind.draw(ms);return true;}
        outside=0;rewind=null;game.reset();dirty=true;
        view.head.x=view.head.y=0;
      }
      if(lock&&performance.now()>=lock){lock=0;update();}
      const moving=!s.paused&&(s.leg==='opening'||s.leg==='run'&&(!s.brake||s.speed>0));
      const change=!s.paused&&view.outside!==outside;
      if(!dirty&&!moving&&!change)return false;
      const was=s.leg;
      game.advance(dt);
      if(was!==s.leg&&(s.leg==='miss'||s.leg==='done')){
        lock=performance.now()+525;
        if(s.leg==='done'){
          finished=learned(driveSeal.id);complete(driveSeal.id,true);
        }
      }
      view.render(s.paused?0:dt,outside,moving||change);
      dirty=moving||change;update();
      return true;
    }
  };
}

export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:driveSeal.name,markup,style,open});
