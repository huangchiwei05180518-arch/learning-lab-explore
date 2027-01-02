import {cueAt} from './field-films.js';
import theme from './field-player.css';

const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

// Stack a native dialog above the current, paused task. Its DOM, camera,
// progress, focus target and scroll position stay in place underneath.
export function playFilm(origin,ui,film,game,onDone,onGame){
  const btn=ui.button,{exercise,captions}=film;
  let current,answered=false,live=true;
  const view=ui.room({id:'field-film',origin,theme,mark:'',title:film.zone+' · '+film.subject,
    closeLabel:'關閉短片',act,stop(){
      live=false;
      current?.release();
      onDone();
    }});
  view.dialog.style.setProperty('--challenge-height','min(695px,54vw + 240px)');
  const {q}=view;
  const control=key=>q('[data-do="'+key+'"]');
  const script=captions.map(([at,line])=>`<li><time>${clock(at)}</time>${line}</li>`).join('');

  function play(){
    current?.release();
    answered=false;
    view.draw({page:'movie',step:film.by+'製作',body:`<div class="movie">
      <div class="frame"><video playsinline preload="none" aria-label="${film.title}"></video>
        <div class="message" role="status">正在載入短片…</div></div>
      <div class="words"><input type="range" min="0" max="1" step="0.1" value="0" disabled aria-label="播放位置">
        <p class="line"></p></div></div>
      <div class="script" hidden><h3>${film.title}</h3><ol>${script}</ol></div>`,
      actions:btn('toggle','暫停')+btn('sound','靜音')+'<output aria-live="off">0:00</output>'+btn('script','字幕稿')});
    const video=q('video'),line=q('.line'),message=q('.message'),bar=q('input');
    const toggle=control('toggle'),sound=control('sound'),output=q('output');
    const events=new AbortController();
    const on=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal});
    let failed=false,resume=false;
    function sync(){
      const t=video.currentTime||0;
      const total=Number.isFinite(video.duration)?video.duration:0;
      const text=clock(t)+(total?' / '+clock(Math.ceil(total)):'');
      output.textContent=text;
      bar.max=total||1;
      bar.disabled=!total;
      bar.value=t;
      bar.setAttribute('aria-valuetext',text);
      const i=cueAt(film,t);
      line.textContent=captions[i][1];
      line.dataset.cue=i;
    }
    function report(text=''){
      message.hidden=!text;
      message.textContent=text;
    }
    function start(){
      video.play().catch(()=>{
        if(events.signal.aborted||failed||!video.paused||!q('.script').hidden)return;
        report('點「播放」開始');
        toggle.textContent='播放';
      });
    }
    function action(name){
      if(name==='script'){
        const read=q('.script').hidden;
        if(read){resume=!video.paused;video.pause();}
        q('.script').hidden=!read;
        q('.movie').hidden=read;
        control('script').textContent=read?'回短片':'字幕稿';
        toggle.hidden=output.hidden=read;
        sound.hidden=read||failed;
        q('main').scrollTop=0;
        if(!read&&resume&&!failed)start();
      }else if(name==='toggle'){
        if(failed)return play();
        if(video.paused)start();
        else video.pause();
      }else if(name==='sound'){
        video.muted=!video.muted;
        sound.textContent=video.muted?'開聲音':'靜音';
      }
    }
    current={action,release(){
      events.abort();
      video.pause();
      video.removeAttribute('src');
      video.load();
      current=null;
    }};
    on(document,'visibilitychange',()=>{if(document.hidden)video.pause();});
    on(video,'playing',()=>{report();toggle.textContent='暫停';});
    on(video,'pause',()=>{if(!failed){toggle.textContent='播放';report();}});
    on(video,'waiting',()=>{if(!failed)report('正在載入短片…');});
    on(video,'loadedmetadata',sync);
    on(video,'timeupdate',()=>{if(!failed)sync();});
    on(bar,'input',()=>{video.currentTime=Number(bar.value);sync();});
    on(video,'error',()=>{
      failed=true;
      report('短片載入失敗。可重試或先讀字幕稿。');
      toggle.textContent='重試';
      sound.hidden=true;
      bar.disabled=true;
    });
    on(video,'ended',()=>{
      if(!failed&&video.ended){current.release();question();}
    });
    sync();
    // In the original tap, including iOS. No cross-origin canvas access,
    // preconnect, media preload or second fetch for the transcript.
    video.src=film.src;
    start();
  }
  function question(miss=false){
    const items=exercise.choices.map((c,i)=>btn('decide',c,'data-value="'+i+'"'));
    view.draw({page:answered?'ready':'judgment',step:'片尾題',
      body:`<section class="test"><div class="still">${film.cover}</div><div>
        <small>${exercise.title}</small><h3>${captions.at(-1)[1]}</h3>
        ${answered?`<p class="right" role="status">${exercise.result}</p><p>通過「${game.name}」就能蓋章。</p>`:
          `<div class="answers">${items.join('')}</div>
          <p role="status">${miss?exercise.hint:'選一個判斷，試試你的想法。'}</p>`}</div></section>`,
      actions:btn('again','重看短片')+(answered?btn('game',exercise.go,'class="main"'):''),keep:miss});
  }
  function act(name,value){
    if(!live)return;
    if(current)return current.action(name);
    if(name==='again')return play();
    if(name==='decide'&&!answered){
      answered=Number(value)===exercise.answer;
      question(!answered);
    }else if(name==='game'&&answered){
      view.dispose();
      onGame(game.id);
    }
  }
  play();
  return view;
}
