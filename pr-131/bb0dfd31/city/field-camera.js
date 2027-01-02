import {azimuthFromYaw,direction} from './sky-frame.js';

// The keeper survives walking to another street, not reloading. Retain
// only the encoded Blob. Never hold onto a renderer, scene, or live camera.
let keeper=null;
const wait=6;
// One application-owned RGBA copy and tiny zero-frame probe. The current
// and saved images are each limited to 128 KiB. Only one is displayed.
const cap=220000,limitJPEG=128*1024;
const overhead=4*12*12+2*limitJPEG;
export const workingBytes=4*cap+overhead;
export function dimensions(w,h,reserved=workingBytes){
  const pixels=Math.min(cap,Math.floor((reserved-overhead)/4));
  const f=Math.min(1,1024/Math.max(w,h),Math.sqrt(pixels/(w*h)));
  return [Math.max(1,Math.floor(w*f)),Math.max(1,Math.floor(h*f))];
}
export function label({yaw,room,depth,night}){
  const deg=Math.round(azimuthFromYaw(yaw))%360;
  const light=depth?'水下':room?'館內':night?'夜景':'日景';
  return light+' · '+direction(deg)+' '+deg+'°';
}
export function elapsed(seconds,dt,visible){
  return visible?Math.min(wait,seconds+Math.max(0,Math.min(dt,.5))):seconds;
}
const limit=v=>Math.max(0,Math.min(1,v));
function sample(canvas,info,reserved){
  const shot=document.createElement('canvas');
  [shot.width,shot.height]=dimensions(canvas.width,canvas.height,reserved);
  const ink=shot.getContext('2d',{alpha:false});
  if(!ink)return;
  // Read before swap, including on browsers which clear WebGL after draw.
  ink.drawImage(canvas,0,0,shot.width,shot.height);
  // A lost canvas may silently return zeroes. Reject a black frame before
  // offering an observation card, without reading the whole texture into JS.
  const probe=document.createElement('canvas');
  probe.width=probe.height=12;
  const check=probe.getContext('2d',{willReadFrequently:true});
  check.drawImage(shot,0,0,12,12);
  const data=check.getImageData(0,0,12,12).data;
  if(!data.some((value,i)=>i%4!==3&&value>2))return;
  const {width,height}=shot;
  const blob=new Promise(resolve=>{
    function encode(quality){
      shot.toBlob(value=>{
        if(value?.size>limitJPEG&&quality>.64){encode(.64);return;}
        shot.width=shot.height=1;
        resolve(value?.size<=limitJPEG?value:null);
      },'image/jpeg',quality);
    }
    encode(.86);
  });
  return {blob,width,height,bearing:label(info),time:Math.min(wait,info.watched)};
}

export function openCamera({engine,place,canvas,closeMenu}){
  const root=document.getElementById('city-scene');
  const dialog=document.createElement('dialog');
  dialog.className='field-camera';
  dialog.setAttribute('aria-labelledby','field-heading');
  dialog.innerHTML=`<style>${css}</style>
    <header><div><small>知識島嶼　／　場景截圖</small><h2 id="field-heading">拍照觀察</h2></div>
    <button class="fc-return" autofocus>回現場</button></header>
    <div class="fc-sheet">
      <p class="fc-message" role="status">顯影中…</p>
      <section hidden class="fc-card">
        <div class="fc-meta"><h3></h3><span></span></div>
        <div class="fc-plate">
          <button class="fc-view" aria-label="在照片中標記一個細節，可用方向鍵移動" aria-describedby="fc-help">
            <img draggable="false" alt=""><b hidden></b>
          </button>
        </div>
        <div class="fc-tools"><button class="fc-zoom" aria-pressed="false">放大細節</button>
          <button class="fc-large" aria-pressed="false">看大圖</button>
          <button class="fc-swap" hidden>看對照</button>
          <span class="fc-mark" role="timer"></span></div>
        <p id="fc-help">原地或卡上看滿 6 秒，點照片標記可蓋章。</p>
        <label class="fc-write">我的發現<textarea maxlength="70" rows="2" placeholder="哪個細節讓你停下來？" autocomplete="off"></textarea></label>
        <div class="fc-actions">
          <button class="fc-keep">留作對照</button>
          <button class="fc-clear" hidden>拿掉對照</button>
        </div>
        <small class="fc-note">本頁可留一張供下次拍照比較。重整即清空。</small>
      </section>
    </div>`;
  const q=s=>dialog.querySelector(s);
  const message=q('.fc-message'),card=q('.fc-card'),mark=q('.fc-mark');
  const viewer=q('.fc-view'),img=q('img'),dot=q('b'),write=q('textarea');
  const swap=q('.fc-swap'),keep=q('.fc-keep'),clear=q('.fc-clear'),zoom=q('.fc-zoom');
  let payload;
  const reserved=engine?.photoMemory(workingBytes,4*96000+overhead);
  if(reserved){
    try{payload=engine.fieldFrame((surface,info)=>sample(surface,info,reserved));}catch{}
    if(!payload)engine.photoMemory(keeper?.blob.size||0);
  }
  if(payload){
    engine.pause(true);
    closeMenu(true);
  }
  let current,display,url,zoomed=false,timer,seen=false,last=0,swaps=0;
  const alive=new AbortController();
  const watch=new IntersectionObserver(entries=>{
    seen=entries.at(-1).intersectionRatio>=.44;
    last=performance.now();
  },{threshold:[0,.44]});
  const reset=()=>{last=performance.now();};
  for(const name of ['focus','blur','visibilitychange'])window.addEventListener(name,reset,{signal:alive.signal});
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  q('.fc-return').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    clearInterval(timer);alive.abort();watch.disconnect();
    img.removeAttribute('src');
    if(url)URL.revokeObjectURL(url);
    dialog.remove();
    if(payload){
      engine.photoMemory(keeper?.blob.size||0);
      engine.pause(false,true);
      if(!canvas.hidden){
        canvas.scrollIntoView({block:'nearest',behavior:'instant'});
        canvas.focus({preventScroll:true});
      }
    }
  },{once:true});
  root.append(dialog);
  dialog.showModal();
  function fail(){
    clearInterval(timer);watch.disconnect();
    message.hidden=false;
    message.textContent=engine&&!reserved?'這裡暫時沒有足夠空間取景。可以回到街上再拍。':
      '這一刻沒有可用的場景畫面。回到現場，等移動或載入結束後再拍。';
    card.hidden=true;
  }
  function status(){
    const earned=display.point&&display.time>=wait;
    const text=earned?'✓ 細看章':display.time<wait?'細看 '+Math.floor(display.time)+' / '+wait+' 秒':'點一下照片';
    if(mark.textContent!==text){
      mark.textContent=text;
      mark.toggleAttribute('data-stamped',!!earned);
    }
    if(display.time>=wait)clearInterval(timer);
  }
  function tick(){
    if(!display||!dialog.open)return;
    const now=performance.now();
    display.time=elapsed(display.time,(now-last)/1000,seen&&!document.hidden&&document.hasFocus());
    last=now;status();
  }
  function position(){
    const [x,y]=display.point||[.5,.5];
    img.style.transformOrigin=(x*100)+'% '+(y*100)+'%';
    img.style.transform=zoomed?'scale(2.25)':'';
    dot.hidden=!display.point;
    dot.style.left=(x*100)+'%';dot.style.top=(y*100)+'%';
    if(display.point)viewer.setAttribute('aria-label','已標在左起 '+Math.round(x*100)+'%、上起 '+Math.round(y*100)+'%。方向鍵可移動。');
    else viewer.setAttribute('aria-label','在照片中標記一個細節，可用方向鍵移動');
    zoom.setAttribute('aria-pressed',String(zoomed));
    zoom.textContent=zoomed?'看全圖':'放大細節';
  }
  function focusAt(x,y){
    display.point=[limit(x),limit(y)];
    position();status();
  }
  viewer.onclick=e=>{
    const r=viewer.getBoundingClientRect();
    const [cx,cy]=display.point||[.5,.5];
    const x=e.detail?(e.clientX-r.left)/r.width:cx;
    const y=e.detail?(e.clientY-r.top)/r.height:cy;
    focusAt(zoomed?cx+(x-cx)/2.25:x,zoomed?cy+(y-cy)/2.25:y);
  };
  viewer.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const [x,y]=display.point||[.5,.5],d=e.shiftKey ? .1 : .025;
    focusAt(x+(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0),
      y+(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0));
  };
  zoom.onclick=()=>{zoomed=!zoomed;position();};
  const large=q('.fc-large');
  large.onclick=()=>{
    const big=dialog.toggleAttribute('data-big');
    large.setAttribute('aria-pressed',String(big));
    large.textContent=big?'回卡片':'看大圖';
    q('.fc-sheet').scrollTop=0;
  };
  write.oninput=()=>{display.note=write.value;};
  function refresh(){
    const saved=display===keeper;
    swap.hidden=!keeper||keeper===current;
    swap.textContent=saved?'看新照':'看對照';
    keep.hidden=saved;
    clear.hidden=!saved;
    keep.textContent=keeper?'換這張作對照':'留作對照';
    q('.fc-note').textContent=saved?'已保留。換個角度再拍，就能比較。重整即清空。':
      keeper?'可看對照。替換後只保留這張。重整即清空。':'本頁可留一張供下次拍照比較。重整即清空。';
  }
  function show(row){
    const id=++swaps;
    clearInterval(timer);
    display=row;
    zoomed=false;
    q('.fc-meta h3').textContent=row.place;
    q('.fc-meta span').textContent=row.bearing;
    write.value=row.note;
    img.alt=row.place+' · '+row.bearing+'，島上模擬畫面';
    img.width=row.width;img.height=row.height;
    if(url)URL.revokeObjectURL(url);
    img.onload=()=>{
      if(!dialog.open||id!==swaps)return;
      message.hidden=true;
      card.hidden=false;
      watch.observe(viewer);
      last=performance.now();timer=setInterval(tick,250);
      status();
    };
    img.onerror=fail;
    position();refresh();
    img.src=url=URL.createObjectURL(row.blob);
  }
  swap.onclick=()=>show(display===current?keeper:current);
  keep.onclick=()=>{keeper=current;refresh();clear.focus({preventScroll:true});};
  clear.onclick=()=>{
    keeper=null;
    if(display!==current)show(current);else refresh();
    keep.focus({preventScroll:true});
  };
  if(!payload){fail();return;}
  payload.blob.then(blob=>{
    if(!dialog.open)return;
    if(!blob?.size){fail();return;}
    payload.blob=null;
    current={...payload,blob,place,note:'',point:null};
    show(current);
  }).catch(fail);
}

const css=`
#city-scene .field-camera{
 position:fixed;inset:0;margin:auto;box-sizing:border-box;padding:0;max-width:96vw;width:556px;
 max-height:94dvh;border:none;border-radius:18px;overflow:hidden;color:#183e36;background:#f9f7ea;
 box-shadow:0 19px 90px #061e3288;font:500 15px/1.42 system-ui,sans-serif
}
.field-camera[open]{display:flex;flex-direction:column}
.field-camera::backdrop{background:#021b23ad}
.field-camera *{box-sizing:border-box}
.field-camera [hidden]{display:none!important}
.field-camera header,.field-camera .fc-meta,.field-camera .fc-tools,.field-camera .fc-write{display:flex;align-items:center;gap:8px}
.field-camera header{flex:none;justify-content:space-between;background:#123b36;color:white;padding:12px 16px}
.field-camera header small{font-size:12px;color:#afebd4;letter-spacing:.08em}
.field-camera h2{font:780 23px/1.33 system-ui;margin:0;color:white}
.field-camera button,.field-camera textarea{font:700 14px/1.24 system-ui;padding:8px 11px;min-height:44px;min-width:44px;border:1px solid #85a392;border-radius:10px;color:#124538;background:#fcfbf3}
.field-camera button{cursor:pointer}
.field-camera button:focus-visible,.field-camera textarea:focus{outline:3px solid #df9e37;outline-offset:-3px}
.field-camera .fc-sheet{padding:13px 16px;overflow:auto;overscroll-behavior:contain}
.field-camera .fc-card{padding:0;margin:0}
.field-camera .fc-meta{justify-content:space-between;margin:0 0 9px;line-height:1.35}
.field-camera .fc-meta h3{font:760 17px/1.42 system-ui;color:#17392f;margin:0}
.field-camera .fc-meta span,.field-camera .fc-mark{flex:none;font-size:13px;font-weight:720;font-variant-numeric:tabular-nums;color:#4b6354}
.field-camera .fc-plate{display:flex;align-items:center;justify-content:center;overflow:hidden;background:#133331;border-radius:10px}
.field-camera .fc-view{display:block;padding:0;min-width:0;min-height:0;border:0;border-radius:0;overflow:hidden;position:relative;cursor:crosshair;outline-offset:-4px}
.field-camera .fc-view:focus-visible::after{position:absolute;inset:0;content:'';border:3px solid #ffd46a;pointer-events:none}
.field-camera img{display:block;margin:0;width:auto;height:auto;max-width:100%;max-height:min(40dvh,365px);user-select:none;pointer-events:none}
.field-camera .fc-view b{position:absolute;width:28px;height:28px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid #ffe271;box-shadow:0 0 0 1.5px #072626, inset 0 0 0 1px #072626;pointer-events:none}
.field-camera .fc-tools{margin:8px 0 5px;flex-wrap:wrap}
.field-camera .fc-mark{margin-left:auto}
.field-camera [data-stamped]{padding:5px 10px;background:#f7e6ae;color:#6d4612;border:1px solid #ae822a;border-radius:16px}
.field-camera .fc-tools [aria-pressed=true]{background:#dfede4}
.field-camera p{font-size:14px;margin:4px 0 9px;color:#385746;line-height:1.5}
.field-camera .fc-write{font-size:14px;font-weight:700}
.field-camera textarea{font:500 16px/1.25 system-ui;flex:1;min-width:0;color:#193b34;background:white;padding:5px 8px;resize:vertical;overflow-wrap:anywhere;field-sizing:content;max-height:7em}
.field-camera .fc-actions{margin-top:10px}
.field-camera .fc-actions button{width:100%;background:#175845;color:#fff;border-color:#175845;font-size:15px}
.field-camera .fc-actions .fc-clear{color:#5b4920;background:#faf0cd;border-color:#9b864d}
.field-camera .fc-note{display:block;margin-top:5px;text-align:center;font-size:12px;color:#456355}
@media(max-width:430px){
 .field-camera header{padding:8px 11px}
 .field-camera .fc-sheet{padding:9px 11px}
 .field-camera h2{font-size:21px}
 .field-camera .fc-tools button{padding-inline:6px;font-size:13px}
 .field-camera .fc-meta h3{font-size:16px}
 .field-camera .fc-tools{gap:5px;margin-block:5px}
 .field-camera .fc-actions{margin-top:7px}
 .field-camera .fc-mark{padding-inline:5px}
 .field-camera img{max-height:max(115px,min(41dvh,calc(94dvh - 365px)))}
}
@media(max-width:430px) and (max-height:680px){
 .field-camera header{padding:5px 11px}
 .field-camera header small{display:none}
 .field-camera .fc-sheet{padding:6px 10px}
 .field-camera .fc-meta{margin:0 0 6px}
 .field-camera .fc-tools{margin:0;flex-direction:column;gap:6px;align-items:stretch;justify-content:center}
 .field-camera .fc-tools button{padding-inline:4px;font-size:14px}
 .field-camera .fc-mark{text-align:center;margin:0;padding:6px 1px}
 .field-camera .fc-card{display:grid;grid-template-columns:minmax(0,1fr) 86px;column-gap:8px}
 .field-camera .fc-card>:not(.fc-plate,.fc-tools){grid-column:1/-1}
 .field-camera img{max-height:max(158px,min(45dvh,calc(94dvh - 288px)))}
 .field-camera p{font-size:13px;margin:5px 0}
 .field-camera .fc-note{line-height:1.35}
}
@media(min-width:480px) and (max-height:580px){
 #city-scene .field-camera{width:770px;max-height:96dvh}
 .field-camera header{padding:4px 11px}
 .field-camera header small{display:none}
 .field-camera .fc-sheet{padding:6px 10px}
 .field-camera .fc-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(288px,43%);column-gap:12px}
 .field-camera .fc-meta{grid-column:1;align-self:end;margin-bottom:5px}
 .field-camera .fc-plate{grid-column:1;grid-row:2/6;align-self:start}
 .field-camera .fc-card>:not(.fc-plate,.fc-meta){grid-column:2}
 .field-camera .fc-tools{grid-row:1;gap:4px;margin:0;align-self:start}
 .field-camera .fc-tools button{padding-inline:4px;font-size:13px}
 .field-camera .fc-mark{padding-inline:3px;font-size:12px}
 .field-camera .fc-actions,.field-camera p,.field-camera .fc-note{margin-block:4px}
 .field-camera img{max-height:calc(93dvh - 112px)}
}
#city-scene .field-camera[data-big]{width:96vw;max-height:96dvh;background:#0e2929}
.field-camera[data-big] header{padding-block:4px}
.field-camera[data-big] .fc-card{display:block}
.field-camera[data-big] :is(.fc-write,.fc-actions,.fc-note,.fc-meta,#fc-help,header small){display:none}
.field-camera[data-big] .fc-sheet{padding:6px 8px}
.field-camera[data-big] .fc-plate{background:#0e2929}
.field-camera[data-big] img{max-height:calc(96dvh - 127px);width:auto;height:auto}
.field-camera[data-big] .fc-tools{display:flex;flex-direction:row;gap:5px;margin:5px 0 0;align-items:center;justify-content:center}
.field-camera[data-big] .fc-tools button{font-size:13px;padding-inline:6px}
.field-camera[data-big] .fc-mark{margin:0;font-size:12px;padding-inline:3px}
.field-camera[data-big] .fc-mark:not([data-stamped]){color:#f5f6e3}
`;
