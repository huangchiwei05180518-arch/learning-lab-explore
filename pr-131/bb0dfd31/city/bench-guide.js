// On-demand reading and spoken cues. Only text from the existing diagram
// (or a supplied transcript) enters the page. Do not mount its images,
// scripts, links or styles a second time.
let textRequest;
function excerpt(root,selector){
  const el=root.querySelector(selector);
  if(!el)throw Error('Missing diagram excerpt');
  el.querySelectorAll('br').forEach(b=>b.replaceWith('　'));
  return el.textContent.trim();
}
async function readParts(){
  const result=await fetch(new URL('../quantum-double-slit.html',import.meta.url));
  if(!result.ok)throw Error('Missing diagram');
  const template=document.createElement('template');
  template.innerHTML=await result.text();
  const root=template.content;
  return [excerpt(root,'.slits-real-text > p'),excerpt(root,'.slits-guide li:nth-child(2)'),excerpt(root,'#path-markers')];
}
// No media requests or audio elements before a deliberate press. The two
// entrances to the apparatus share a page and a playhead, never a decoder.
const bookmarks=new Map();
function trackFor(id,clip){
  if(typeof clip?.transcript!=='string'||!clip.transcript.trim()||typeof clip.src!=='string')return;
  let url;
  try{url=new URL(clip.src,document.baseURI);}catch{return;}
  if(url.origin!==location.origin||!/^https?:$/.test(url.protocol)||
      !/\.(mp3|m4a|wav|ogg)$/i.test(url.pathname))return;
  const old=bookmarks.get(id);
  if(old?.src===url.href)return old;
  const entry={src:url.href,page:0,seconds:0};
  bookmarks.set(id,entry);
  return entry;
}

// Long, unbroken lines still have to fit beside the detector on small phones.
// Preserve every supplied sentence. These are reading pages, not invented cues.
export function transcriptPages(text){
  const pages=[];
  for(const line of text.trim().split(/\r?\n+/)){
    let row='';
    for(const part of line.match(/[^。！？]+[。！？]*|[。！？]+/gu)||[]){
      if(row&&row.length+part.length>32){pages.push(row);row='';}
      for(const c of part){
        if(row.length+c.length>32){pages.push(row);row='';}
        row+=c;
      }
    }
    if(row)pages.push(row);
  }
  return pages;
}

function playOnDemand(bar,state){
  const button=bar.querySelector('button'),seek=bar.querySelector('input'),time=bar.querySelector('span');
  let audio;
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const label=s=>{button.textContent=s;};
  function standby(){
    seek.hidden=true;
    label(state.seconds?'繼續聽':'聽講解');
    time.textContent=state.seconds?'上次聽到 '+clock(state.seconds):'點播才載入';
  }
  function update(){
    if(!(audio.duration>0&&Number.isFinite(audio.duration)))return;
    const t=audio.currentTime,d=audio.duration;
    // Some embedded browsers can stream but cannot seek until they
    // receive a range response. Never offer a nonfunctional slider.
    const ready=audio.seekable.length>0&&audio.seekable.end(audio.seekable.length-1)>=d-.1;
    state.seconds=audio.ended||!ready?0:t;
    seek.hidden=!ready;
    seek.max=d;
    seek.value=t;
    seek.setAttribute('aria-valuetext',clock(t)+'，全長 '+clock(Math.round(d)));
    time.textContent=clock(t)+' / '+clock(Math.round(d));
  }
  function halt(){audio?.pause();}
  function reset(){
    if(!audio)return;
    audio.onplaying=audio.onended=audio.onerror=audio.onpause=null;
    audio.onloadedmetadata=audio.ontimeupdate=null;
    audio.pause();audio.removeAttribute('src');audio.load();audio=null;
  }
  function failure(){
    reset();seek.hidden=true;label('重試播放');time.textContent='未能播放，文字仍可讀。';
  }
  function release(){
    if(audio)update();
    reset();standby();
  }
  seek.oninput=()=>{
    if(!audio)return;
    audio.currentTime=seek.valueAsNumber;
    update();
    if(audio.paused&&!audio.ended)label('繼續聽');
  };
  standby();
  button.onclick=()=>{
    if(audio&&!audio.paused){halt();return;}
    if(!audio){
      audio=new Audio();
      audio.preload='none';
      audio.onloadedmetadata=()=>{
        if(state.seconds>0&&state.seconds<audio.duration&&audio.seekable.length)audio.currentTime=state.seconds;
        update();
      };
      audio.onplaying=()=>{label('暫停');update();};
      audio.onpause=()=>{if(!audio.ended)label('繼續聽');update();};
      audio.onended=()=>{label('再聽一次');update();};
      audio.onerror=failure;
      audio.ontimeupdate=update;
      audio.src=state.src;
    }
    const requested=audio;
    label('準備中');
    audio.play().catch(err=>{
      if(requested===audio&&err.name!=='AbortError')failure();
    });
  };
  const pause=()=>{if(document.hidden)halt();};
  document.addEventListener('visibilitychange',pause);
  window.addEventListener('pagehide',release);
  return ()=>{
    document.removeEventListener('visibilitychange',pause);
    window.removeEventListener('pagehide',release);
    release();
  };
}

export function guide(root,{id,heading,note='',close},clip){
  root.innerHTML=`<style>
    .bench-guide{color:#183b39;margin:0;line-height:1.48;font-size:.92rem}
    .bench-guide .bg-header,.bench-guide .bg-foot,.bench-guide .bg-sound{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    .bench-guide button{background:#fdfdf7;color:#1c5046;padding:5px 9px;min-height:44px;min-width:44px;border-radius:7px;border:1px solid #79988e;font-weight:690}
    .bench-guide .bg-close{margin-inline-start:auto}
    .bench-guide .bg-sound button,.bench-guide .bg-close{background:#155b51;color:white}
    .bench-guide .bg-progress{font-size:.88em;color:#315f57;font-variant-numeric:tabular-nums}
    .bench-guide blockquote{padding:2px 0 2px 12px;margin:7px 0;border-left:3px solid #c88042;max-width:52em;line-height:1.55;text-wrap:pretty;font-size:inherit}
    .bench-guide .bg-sound{display:grid;grid-template-columns:max-content minmax(0,1fr) auto;column-gap:9px;min-height:44px}
    .bench-guide .bg-sound>span{font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
    .bench-guide .bg-sound input{width:100%;min-width:0;height:44px;max-width:24rem;accent-color:#126752;cursor:pointer;margin:0}
    .bench-guide .bg-sound input[hidden]+span{grid-column:2/-1}
    .bench-guide:has(.bg-sound:not([hidden])) blockquote{overflow-wrap:anywhere;text-wrap:wrap}
    @media(orientation:landscape) and (max-height:505px){
      #recall-guide:has(.bg-sound:not([hidden])){display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px}
      #recall-guide :is(.bg-header,.bg-sound){grid-column:1/-1}
      #recall-guide .bg-foot{gap:10px}
    }
    .bench-guide .bg-foot>span{font-size:.81em;flex:1}
    .bench-guide .bg-header strong{font-size:1em}
    .bench-guide :focus-visible{outline:3px solid #ab5431}
    .bench-guide [hidden]{display:none!important}
    @media(max-width:400px),(max-height:510px){.bench-guide{font-size:14px}.bench-guide blockquote{margin-block:4px}}
    </style>
    <div class="bg-header"><strong></strong><span class="bg-progress"></span>
      <button type="button" class="bg-close">收起導讀</button></div>
    <div class="bg-sound" hidden><button type="button">聽講解</button>
      <input type="range" min="0" step="0.1" value="0" aria-label="講解進度" hidden><span></span></div>
    <blockquote aria-live="polite">讀取導讀…</blockquote>
    <div class="bg-foot"><span></span><button type="button" data-again hidden>重試</button><button type="button" data-page hidden>下一段</button></div>`;
  const find=s=>root.querySelector(s),state=trackFor(id,clip);
  const hasAudio=Boolean(state);
  const sound=find('.bg-sound'),quote=find('blockquote'),foot=find('.bg-foot span'),
    next=find('[data-page]'),retry=find('[data-again]'),dismiss=find('.bg-close');
  find('strong').textContent=heading;
  let current=0,items=[],closed=false;
  sound.hidden=!hasAudio;
  const release=hasAudio?playOnDemand(sound,state):null;
  const paint=()=>{
    if(state)state.page=current;
    quote.textContent=items[current];
    foot.textContent=hasAudio?'語音逐字稿':note?'物理實驗樓・設備提示':'摘自島上電子雙縫圖解';
    next.hidden=items.length<2;
    find('.bg-progress').textContent=items.length>1?(current+1)+' / '+items.length:'';
    next.textContent=current+1<items.length?'下一段':'回第一段';
  };
  async function open(){
    retry.hidden=true;
    try{
      if(hasAudio)items=transcriptPages(clip.transcript);
      else if(note)items=[note];
      else items=await (textRequest??=readParts().catch(err=>{textRequest=null;throw err;}));
      if(closed)return;
      current=state?.page??(id==='labCompare'&&items.length===3?1:0);
      paint();
    }catch{
      if(closed)return;
      quote.textContent='導讀目前無法載入。可重試或收起繼續實驗。';
      retry.hidden=false;
    }
  }
  next.onclick=()=>{current=(current+1)%items.length;paint();};
  dismiss.onclick=close;
  retry.onclick=open;
  (hasAudio?sound.querySelector('button'):dismiss).focus({preventScroll:true});
  open();
  return ()=>{closed=true;release?.();};
}
