// Called only after the visitor presses a card, a physical plate or replay.
// One native player at a time. No URL, track or poster preload on arrival.
export function playLesson({record,host,signal,reserve,finish}){
  const clip=record.clip;
  if(!clip?.video||!clip.poster||!clip.captions||!clip.transcript)return false;
  // For 720p H.264 4:2:0 reserve three decoded YUV frames, one full-size
  // RGBA compositing surface and the maximum 1 MiB compressed short.
  // This is a reservation, not a measurement of the device's media process.
  if(!reserve(1280*720*(3*1.5+4)+1048576))return false;
  const panel=document.createElement('section');
  panel.className='tw-film';
  panel.innerHTML=`<video controls playsinline preload="none" width="1280" height="720"></video>
    <p role="status">正在準備短片…</p><button type="button" id="tw-start">直接動手測量</button>
    <details><summary>短片字幕稿</summary><p></p></details>`;
  const video=panel.querySelector('video'),message=panel.querySelector('p'),next=panel.querySelector('button');
  const track=document.createElement('track');
  video.setAttribute('aria-label',record.name);
  if(new URL(clip.video,document.baseURI).origin!==location.origin||
    new URL(clip.captions,document.baseURI).origin!==location.origin)video.crossOrigin='anonymous';
  video.poster=clip.poster;
  track.kind='captions';track.srclang='zh-Hant';track.label='繁體中文';track.default=true;
  panel.querySelector('details p').textContent=clip.transcript;
  let done=false;
  function stop(){
    if(done)return;
    done=true;
    signal.removeEventListener('abort',stop);
    video.onended=video.onplaying=video.onerror=track.onerror=null;
    video.pause();
    track.removeAttribute('src');track.remove();
    video.removeAttribute('src');video.removeAttribute('poster');video.load();
    panel.remove();reserve(0);
  }
  signal.addEventListener('abort',stop,{once:true});
  video.onended=next.onclick=()=>{if(!done){stop();finish();}};
  let captionError=false;
  video.onplaying=()=>{if(!captionError)message.textContent='';};
  video.onerror=()=>{message.textContent='短片未載入。可讀字幕稿，或直接動手測量。';};
  track.onerror=()=>{captionError=true;message.textContent='字幕未載入。下方有完整字幕稿。';};
  video.append(track);host.replaceChildren(panel);
  track.src=clip.captions;video.src=clip.video;
  video.play().catch(()=>{
    if(!done&&!video.error&&!captionError)message.textContent='請按影片上的播放鍵開始。';
  });
  return true;
}
