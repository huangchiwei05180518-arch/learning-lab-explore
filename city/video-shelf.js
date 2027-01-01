import {videos,formats,series,mediaURL,youtubeURL} from './film-catalog.js';
import style from './video-shelf.css';

function el(name,text,cls){
  const e=document.createElement(name);
  if(cls)e.className=cls;
  if(text)e.textContent=text;
  return e;
}
function button(label,cls,run){
  const b=el('button',label,cls);
  b.type='button';b.onclick=run;return b;
}
function cover(film,lazy=false){
  const img=el('img');
  img.alt='';img.width=200;img.height=120;
  if(lazy)img.loading='lazy';
  img.src=film.cover;
  return img;
}
function transcript(source,signal){
  const details=el('details');
  const lines=el('ol');
  const status=el('p');
  details.append(el('summary','字幕稿'),status,lines);
  details.ontoggle=async()=>{
    if(!details.open||lines.childElementCount||status.textContent)return;
    status.textContent='正在讀取字幕…';
    try{
      let cues=source;
      if(typeof source==='string'){
        const r=await fetch(source,{signal});
        if(!r.ok)throw Error();
        // The local VTT is also the source for the large in-player subtitles.
        cues=(await r.text()).replaceAll('\r','').trim().split(/\n\n+/).flatMap(block=>{
          const rows=block.split('\n'),i=rows.findIndex(row=>row.includes(' --> '));
          if(i<0)return [];
          const start=rows[i].split(' ')[0].split(':').reduce((s,v)=>60*s+Number(v),0);
          return [[start,rows.slice(i+1).join(' ')]];
        });
      }
      if(!cues.length)throw Error();
      if(signal.aborted||!details.isConnected)return;
      for(const [at,line] of cues){
        const item=el('li');
        item.append(el('time',Math.floor(at/60)+':'+String(Math.floor(at%60)).padStart(2,'0')),el('span',line));
        lines.append(item);
      }
      status.remove();
    }catch{
      if(signal.aborted)return;
      status.replaceChildren(button('字幕暫時無法讀取，重試','',()=>{status.textContent='';details.ontoggle();}));
    }
  };
  return details;
}

export function openShelf({body,selected,signal,reserve,places,challenges,hasDesk,visit}){
  const host=el('section','','shorts'),dialog=body.closest('dialog');
  body.replaceChildren(el('style',style),host);
  let movie,player;
  function stop(){
    if(!movie)return;
    movie.pause();movie.removeAttribute('src');movie.load();movie.remove();
    movie=null;player.textContent='▶ 原地播放';reserve(0);
  }
  signal.addEventListener('abort',stop,{once:true});
  const placeName=f=>places.get(f.place)?.name||'地點待定';
  const route=f=>f.status==='live'&&f.exhibit&&places.has(f.place);
  function topic(film){
    const tag=series[film.series];
    const mark=el('span',tag.name,'vs-topic');
    mark.style.setProperty('--ink',tag.color);
    mark.title=tag.name+tag.tone;
    return mark;
  }
  function listing(returnTo){
    stop();host.replaceChildren();
    const grid=el('div','','vs-grid');
    for(const film of videos){
      const choose=button('','vs-pick',()=>detail(film));
      choose.dataset.short=film.id;
      const text=el('span','','vs-label'),top=el('span','','vs-meta');
      top.append(topic(film),el('span',route(film)?placeName(film):
        film.status==='listed'?'地點待定':'待上架'));
      text.append(top,el('strong',film.title));
      choose.append(cover(film,grid.childElementCount>=6),text);
      grid.append(choose);
    }
    host.append(grid);
    dialog.scrollTop=0;
    if(returnTo)[...grid.children].find(b=>b.dataset.short===returnTo.id)?.focus();
  }
  function detail(film){
    stop();host.replaceChildren();
    const back=button('‹ 全部短片','vs-back',()=>listing(film));
    const title=el('div','','vs-title');
    const header=el('div','','vs-heading');
    const where=el('div','','vs-meta');
    where.append(topic(film),el('span',[placeName(film),film.zone].filter(Boolean).join(' · ')));
    header.append(where,el('h3',film.title));
    title.append(cover(film),header);
    const versions=el('div','','vs-versions');
    const keys=Object.keys(formats).filter(k=>film.editions[k]);
    const panel=el('div','','vs-panel');
    host.append(back,title,versions,panel);
    function show(key){
      stop();panel.replaceChildren();
      const track=film.editions[key];
      const cloud=mediaURL(track),youtube=youtubeURL(track);
      for(const b of versions.children)b.setAttribute('aria-pressed',String(b.dataset.edition===key));
      const line=[keys.length===1?formats[key]:'',track.title,track.seconds?track.seconds+' 秒':'',track.status].filter(Boolean).join(' · ');
      const bar=el('div','','vs-links');
      const throughDesk=hasDesk(film);
      if(route(film)&&!selected&&(key==='zh-Hant-wide'||!cloud))bar.append(button('前往'+placeName(film)+' →','vs-go',()=>visit(film)));
      if(cloud&&route(film)&&(!throughDesk||key!=='zh-Hant-wide')){
        const play=button('▶ 原地播放','vs-go',()=>{
          if(movie){stop();return;}
          if(!reserve(1280*720*8.5+1048576)){
            feedback.textContent='可用空間不足，仍可讀字幕。';return;
          }
          player=play;play.textContent='關閉影片';
          const video=movie=el('video');
          video.playsInline=video.controls=true;
          video.setAttribute('aria-label',film.title);
          video.onended=()=>{if(movie===video)stop();};
          video.onerror=()=>{
            if(movie===video){stop();feedback.textContent='短片無法載入，請重試。';}
          };
          panel.prepend(video);video.src=cloud;
          video.play().catch(()=>{if(movie===video)feedback.textContent='請按影片上的播放鍵。';});
          video.focus();
          feedback.textContent='';
        });
        bar.append(play);
      }
      if(youtube){
        const a=el('a','YouTube ↗');
        a.href=youtube;a.rel='noopener noreferrer';a.target='_blank';
        a.setAttribute('aria-label',film.title+' · YouTube（另開分頁）');
        bar.append(a);
      }
      const feedback=el('p');
      feedback.setAttribute('role','status');
      panel.append(el('p',line,'vs-caption'),bar,feedback);
      const desk=el('dl');
      const field=(k,v)=>desk.append(el('dt',k),el('dd',v));
      field('片源',track.cloud?'雲端影片':track.local?'島上影片':youtube?'YouTube':'待上傳');
      const seal=challenges.find(s=>s.id===film.stamp&&s.place===film.place);
      field('護照章',seal?'完成「'+seal.name+'」後蓋章':'尚未指定');
      panel.append(desk);
      if(track.transcript)panel.append(transcript(track.transcript,signal));
      else field('字幕稿','尚未提供');
    }
    if(keys.length>1)for(const key of keys){
      const b=button(formats[key],'',()=>show(key));
      b.dataset.edition=key;
      versions.append(b);
    }
    show(keys[0]);
    dialog.scrollTop=0;back.focus({preventScroll:true});
  }
  const film=videos.find(f=>f.id===selected);
  if(film)detail(film);
  else listing();
}
