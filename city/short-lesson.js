// Only imported by an explicit card / plate press. No eager URL probes.
// The video can stand alone. Publish sidecars only when they really exist.
export function playLesson({record,host,signal,reserve,finish}){
  const clip=record.clip;
  if(signal.aborted||!clip?.video)return false;
  // Three decoded 720p YUV 4:2:0 frames, compositor and up to 1 MiB compressed.
  // This is a reservation, not a measurement of the device's media process.
  const panel=document.createElement('section');
  panel.className='tw-film';
  panel.innerHTML=`<p role="status"></p>
    <div class="tw-actions"><button type="button" id="tw-start">直接測量</button></div>`;
  const next=panel.querySelector('button'),message=panel.querySelector('p');
  if(record.youtube){
    const link=document.createElement('a');
    link.textContent='YouTube ↗';link.target='_blank';link.rel='noopener noreferrer';
    link.href=record.youtube;link.className='tw-out';
    link.setAttribute('aria-label',record.film.title+' · YouTube（另開分頁）');
    next.after(link);
  }
  const video=document.createElement('video');
  const track=clip.captions?document.createElement('track'):null;
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='重試短片';
  function transcript(text){
    const details=document.createElement('details');
    details.innerHTML='<summary>短片字幕稿</summary><p></p>';
    details.querySelector('p').textContent=text;
    panel.append(details);
  }
  if(clip.transcript)transcript(clip.transcript);
  let done=false,captionError=false;
  const caption=document.createElement('p');
  caption.className='tw-caption';
  // Keep a readable copy below the video. Native controls can cover its
  // burned-in text, especially on a 320 px screen. Reuse the same cues.
  function syncCaption(){
    if(done||!track)return;
    const cue=track.track.activeCues?.[0];
    caption.textContent=cue?.text||'';
  }
  function stop(){
    if(done)return;
    done=true;
    signal.removeEventListener('abort',stop);
    video.onended=video.onplaying=video.onerror=null;
    video.pause();
    if(track){
      track.onerror=track.onload=track.oncuechange=null;
      track.track.mode='disabled';track.removeAttribute('src');track.remove();
    }
    video.removeAttribute('src');video.removeAttribute('poster');video.load();
    panel.remove();reserve(0);
  }
  signal.addEventListener('abort',stop,{once:true});
  video.onended=next.onclick=()=>{if(!done){stop();finish();}};
  host.replaceChildren(panel);
  if(!reserve(1280*720*(3*1.5+4)+1048576)){
    message.textContent='目前沒有足夠空間播放短片，仍可直接測量星光。';
    return true;
  }
  video.controls=video.playsInline=true;
  video.preload='none';video.width=1280;video.height=720;
  video.setAttribute('aria-label',record.name);
  if([clip.video,clip.captions].some(url=>url&&new URL(url,document.baseURI).origin!==location.origin))
    video.crossOrigin='anonymous';
  if(clip.poster)video.poster=clip.poster;
  function playing(){
    retry.remove();
    message.textContent=captionError?'放大字幕未載入。'+(clip.transcript?'下方有完整字幕稿。':''):'';
    syncCaption();
  }
  video.onplaying=playing;
  video.onerror=()=>{
    caption.textContent='';
    message.textContent='短片未載入。可重試或直接測量。';
    next.before(retry);
  };
  if(track){
    track.kind='captions';track.srclang='zh-Hant';track.label='繁體中文';
    track.oncuechange=syncCaption;
    track.onload=()=>{
      if(done)return;
      syncCaption();
      if(clip.transcript||!track.track.cues?.length||panel.querySelector('details'))return;
      transcript(Array.from(track.track.cues,c=>c.text).join('\n'));
    };
    track.onerror=()=>{captionError=true;if(!video.paused&&!video.error)playing();};
    message.before(caption);
    video.append(track);track.track.mode='hidden';track.src=clip.captions;
  }
  function play(){
    if(done)return;
    if(track)track.track.mode='hidden';
    retry.remove();
    message.textContent='正在準備短片…';
    video.src=clip.video;
    video.play().catch(()=>{
      if(!done&&!video.error&&video.paused)message.textContent='請按影片上的播放鍵開始。';
    });
  }
  panel.prepend(video);
  retry.onclick=()=>{play();video.focus({preventScroll:true});};
  play();
  return true;
}
