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
  const video=document.createElement('video');
  const track=clip.captions?document.createElement('track'):null;
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='重試短片';
  if(clip.transcript){
    const details=document.createElement('details');
    details.innerHTML='<summary>短片字幕稿</summary><p></p>';
    details.querySelector('p').textContent=clip.transcript;
    panel.append(details);
  }
  let done=false,captionError=false;
  function stop(){
    if(done)return;
    done=true;
    signal.removeEventListener('abort',stop);
    video.onended=video.onplaying=video.onerror=null;
    video.pause();
    if(track){track.onerror=null;track.removeAttribute('src');track.remove();}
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
    message.textContent=captionError?'字幕未載入。'+(clip.transcript?'下方有完整字幕稿。':''):'';
  }
  video.onplaying=playing;
  video.onerror=()=>{
    message.textContent='短片未載入。可重試或直接測量。';
    next.before(retry);
  };
  if(track){
    track.kind='captions';track.srclang='zh-Hant';track.label='繁體中文';track.default=true;
    track.onerror=()=>{captionError=true;if(!video.paused&&!video.error)playing();};
    video.append(track);track.src=clip.captions;
  }
  function play(){
    if(done)return;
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
