const roomName={lobby:'門廳｜掛號與候診',hall:'走廊｜左診間、右心肺展室',clinic:'診間｜聽診教具',heart:'心肺展室｜追蹤血液'};
const actions={clinic:'操作聽診器',heart:'打開心肺教具'};

export function hospitalUI({canvas, engine}){
  const $=id=>document.getElementById(id);
  const action=$('hospital-action'),dialog=$('hospital-exhibit'),clinic=$('hospital-clinic'),heart=$('hospital-heart');
  const report=$('hospital-listen-status'),frame=$('hospital-anatomy');
  let room='',audio=null,playing=[];
  function stop(){
    for(const node of playing){try{node.stop();}catch{}}
    playing=[];
  }
  async function listen(kind){
    stop();
    const isHeart=kind==='heart';
    report.textContent=isHeart?'心音示意：兩聲為一組，組與組之間留出較長間隔。':'呼吸音示意：氣流聲逐漸變強，再慢慢變弱。';
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      await audio.resume();
      if(!dialog.open)return;
      stop();
      const now=audio.currentTime+.03;
      if(isHeart){
        for(const delay of [0,.23,.85,1.08]){
          const o=audio.createOscillator(),gain=audio.createGain();
          o.type='sine';o.frequency.setValueAtTime(delay% .85<.15?82:112,now+delay);
          gain.gain.setValueAtTime(.001,now+delay);gain.gain.exponentialRampToValueAtTime(.23,now+delay+.016);
          gain.gain.exponentialRampToValueAtTime(.001,now+delay+.15);
          o.connect(gain).connect(audio.destination);o.start(now+delay);o.stop(now+delay+.17);playing.push(o);
        }
      }else{
        const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*2.35),audio.sampleRate);
        const data=buf.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.65*Math.pow(Math.sin(Math.PI*i/data.length),2);
        const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
        source.buffer=buf;filter.type='lowpass';filter.frequency.value=620;
        source.connect(filter).connect(audio.destination);source.start(now);playing.push(source);
      }
    }catch{report.textContent+=' 若無法播音，可先讀這行描述。';}
  }
  action.addEventListener('click',()=>{
    if(!actions[room])return;
    engine()?.stop();clinic.hidden=room!=='clinic';heart.hidden=room!=='heart';
    $('hospital-title').textContent=room==='clinic'?'診間｜聽診教具':'心肺展室｜血液循環';
    report.textContent='選擇胸前的心臟區或肺區，聽兩種合成的聲音。';
    dialog.classList.toggle('hospital-heart-open',!heart.hidden);
    dialog.showModal();
  });
  for(const el of clinic.querySelectorAll('[data-listen]'))el.addEventListener('click',()=>listen(el.dataset.listen));
  $('hospital-load-anatomy').addEventListener('click',event=>{
    if(!frame.getAttribute('src'))frame.src='../human-body.html?system=circulation';
    frame.hidden=false;event.currentTarget.hidden=true;frame.focus();
  });
  dialog.addEventListener('close',()=>{stop();(action.hidden?canvas:action).focus({preventScroll:true});});
  function update(next=''){
    if(next!==room){room=next;action.hidden=!actions[room];if(actions[room])action.textContent=actions[room];}
    return roomName[room]??'';
  }
  function reset(){update();if(dialog.open)dialog.close();frame.removeAttribute('src');frame.hidden=true;$('hospital-load-anatomy').hidden=false;}
  return {update,reset,dialog};
}
