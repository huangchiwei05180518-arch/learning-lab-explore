// On-demand reading and spoken cues. Only text from the existing diagram
// (or a supplied transcript) enters the page. Do not mount its images,
// scripts, links or styles a second time.
import {narration} from './physics-cues.js';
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
function playOnDemand(button,clip,time){
  let audio,finished=false;
  const label=s=>{button.textContent=s;};
  const halt=()=>{if(audio&&!audio.paused)audio.pause();};
  function reset(){
    if(!audio)return;
    audio.onplaying=audio.onended=audio.onerror=audio.onpause=audio.ontimeupdate=null;
    audio.pause();audio.removeAttribute('src');audio.load();audio=null;
  }
  function failure(){
    reset();label('重試播放');time.textContent='未能播放，文字仍可讀。';
  }
  button.onclick=()=>{
    if(audio&&!audio.paused){halt();return;}
    if(!audio){
      const file=new URL(clip.src,document.baseURI);
      if(file.origin!==location.origin){failure();return;}
      audio=new Audio();
      audio.preload='none';
      audio.src=file.href;
      audio.onplaying=()=>label('暫停');
      audio.onpause=()=>label('繼續聽');
      audio.onended=()=>label('再聽一次');
      audio.onerror=failure;
      audio.ontimeupdate=()=>{
        if(!Number.isFinite(audio.duration))return;
        time.textContent=Math.floor(audio.currentTime)+' / '+Math.round(audio.duration)+' 秒';
      };
    }
    const requested=audio;
    label('準備中');
    audio.play().catch(err=>{
      if(!finished&&requested===audio&&err.name!=='AbortError')failure();
    });
  };
  return {halt,destroy(){finished=true;reset();}};
}

export function guide(root,{id,heading,note='',close}){
  root.innerHTML=`<style>
    .bench-guide{color:#183b39;margin:0;line-height:1.48;font-size:.92rem}
    .bench-guide .bg-header,.bench-guide .bg-foot,.bench-guide .bg-sound{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    .bench-guide button{background:#fdfdf7;color:#1c5046;padding:5px 9px;min-height:44px;min-width:44px;border-radius:7px;border:1px solid #79988e;font-weight:690}
    .bench-guide .bg-close{margin-inline-start:auto}
    .bench-guide .bg-sound button,.bench-guide .bg-close{background:#155b51;color:white}
    .bench-guide .bg-progress{font-size:.88em;color:#315f57;font-variant-numeric:tabular-nums}
    .bench-guide blockquote{padding:2px 0 2px 12px;margin:7px 0;border-left:3px solid #c88042;max-width:52em;line-height:1.55;text-wrap:pretty;font-size:inherit}
    .bench-guide .bg-sound>span{font-size:.86em}
    .bench-guide .bg-foot>span{font-size:.81em;flex:1}
    .bench-guide .bg-header strong{font-size:1em}
    .bench-guide :focus-visible{outline:3px solid #ab5431}
    .bench-guide [hidden]{display:none!important}
    @media(max-width:400px),(max-height:510px){.bench-guide{font-size:14px}.bench-guide blockquote{margin-block:4px}}
    </style>
    <div class="bg-header"><strong></strong><span class="bg-progress"></span>
      <button type="button" class="bg-close">收起導讀</button></div>
    <div class="bg-sound" hidden><button type="button">聽講解</button><span></span></div>
    <blockquote aria-live="polite">讀取導讀…</blockquote>
    <div class="bg-foot"><span></span><button type="button" data-again hidden>重試</button><button type="button" data-page hidden>下一段</button></div>`;
  const find=s=>root.querySelector(s),clip=narration[id];
  const hasAudio=Boolean(clip?.src&&clip?.transcript?.trim());
  const sound=find('.bg-sound'),quote=find('blockquote'),foot=find('.bg-foot span'),
    next=find('[data-page]'),retry=find('[data-again]'),dismiss=find('.bg-close');
  find('strong').textContent=heading;
  let current=0,items=[],closed=false;
  sound.hidden=!hasAudio;
  const track=hasAudio?playOnDemand(sound.querySelector('button'),clip,sound.querySelector('span')):null;
  const paint=()=>{
    quote.textContent=items[current];
    foot.textContent=hasAudio?'語音逐字稿':note?'物理實驗樓・設備提示':'摘自島上電子雙縫圖解';
    next.hidden=items.length<2;
    find('.bg-progress').textContent=items.length>1?(current+1)+' / '+items.length:'';
    next.textContent=current+1<items.length?'下一段':'回第一段';
  };
  async function open(){
    retry.hidden=true;
    try{
      if(hasAudio)items=clip.transcript.trim().split(/\n+/);
      else if(note)items=[note];
      else items=await (textRequest??=readParts().catch(err=>{textRequest=null;throw err;}));
      if(closed)return;
      current=id==='labCompare'&&items.length===3&&!hasAudio?1:0;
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
  const pause=()=>{if(document.hidden)track?.halt();};
  document.addEventListener('visibilitychange',pause);
  (hasAudio?sound.querySelector('button'):dismiss).focus({preventScroll:true});
  open();
  return ()=>{closed=true;track?.destroy();document.removeEventListener('visibilitychange',pause);};
}
