// Optional, user-started QA page. No production imports, telemetry, persistent
// test state, device classification or dependence on Chromium-only debugging.
const $=id=>document.getElementById(id);
const output=document.querySelector('textarea');
const mib=n=>(n/1048576).toFixed(2);
const sessionKey='knowledge-city-place-v1';
function viewport(){
  $('screen').textContent='目前寬度 '+innerWidth+' CSS px，像素比 '+devicePixelRatio+'。'
    +(innerWidth===390?'符合 390 px 寬度。':'此寬度僅供參考，請另測 390 px。');
}
viewport();
addEventListener('resize',viewport);
let active=null;
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(output.value);$('copy').textContent='已複製';}
  catch{output.focus();output.select();$('copy').textContent='請複製反白文字';}
};
$('stop').onclick=()=>active?.abort();
addEventListener('visibilitychange',()=>{if(document.hidden)active?.abort();});
$('start').onclick=async()=>{
  if(active)return;
  const controller=active=new AbortController(),signal=controller.signal;
  const view=document.createElement('iframe');
  view.title='知識島嶼現場測試';
  const stamp=new Date().toISOString();
  const before=sessionStorage.getItem(sessionKey);
  const restore=()=>before===null?sessionStorage.removeItem(sessionKey):sessionStorage.setItem(sessionKey,before);
  const data={stamp,width:innerWidth,dpr:devicePixelRatio,physicalDevice:null,
    complete:false,turns:0,peak:0,buildPeak:0,jsHeapPeak:null,exchanges:[],movement:null};
  const samples=[];
  let observer,here=null,pending=null;
  const reset=msg=>{$('step').textContent=msg;};
  $('start').disabled=true;
  $('message').textContent='';
  $('result').hidden=true;
  $('running').hidden=false;
  reset('準備場景');
  try{
    await new Promise((ok,fail)=>{
      const timer=setTimeout(()=>fail(Error('載入逾時')),60000);
      const finish=fn=>{clearTimeout(timer);fn();};
      signal.addEventListener('abort',()=>finish(()=>fail(Error('測試中止'))),{once:true});
      view.onload=()=>finish(ok);
      view.src='../../knowledge-city.html?place=fire-station';
      $('running').append(view);
    });
    const w=view.contentWindow,doc=w.document,canvas=doc.getElementById('world'),p=w.performance;
    const location=doc.getElementById('location');
    if(!canvas||!location||!w.PerformanceObserver)throw Error('無法取得場景或效能紀錄');
    data.width=w.innerWidth;
    const inspect=m=>{
      if(!m)return;
      const {phase,id,near,build,total,x,z}=m;
      data.peak=Math.max(data.peak,total);
      if(phase==='build')data.buildPeak=Math.max(data.buildPeak,total);
      if(!['ready','request','release','cancel'].includes(phase))return;
      data.exchanges.push({phase,id,near,build,total,x:+x.toFixed(2),z:+z.toFixed(2)});
      if(phase==='release'||phase==='cancel'){
        if(near||build)data.overlap=true;
        here=pending=null;
      }else if(phase==='request'){
        if(near||here||pending)data.overlap=true;
        pending=id;
      }else if(phase==='ready'){
        if(here||pending&&pending!==id)data.overlap=true;
        here=id;pending=null;
      }
    };
    observer=new w.PerformanceObserver(list=>{
      for(const m of list.getEntries())if(m.name==='island:memory')inspect(m.detail);
    });
    observer.observe({entryTypes:['mark']});
    inspect(p.getEntriesByName('island:memory').at(-1)?.detail);
    here=p.getEntriesByName('island:residency').at(-1)?.detail.find(r=>r.lod==='near')?.id;
    const frame=()=>new Promise(ok=>w.requestAnimationFrame(ok));
    function ensure(){
      if(signal.aborted)throw Error('測試中止');
      if(w.innerWidth!==data.width)throw Error('寬度改變，請保持直向再試');
      if(data.overlap||data.peak>24*1048576)throw Error('同時載入兩區或超過預算');
    }
    async function arrive(id,label){
      const start=p.now();
      while(here!==id||!location.innerText.includes(label)){
        ensure();
        if(p.now()-start>35000)throw Error('未能到達'+label);
        await frame();
      }
    }
    function pose(){
      // Use the same saved position as reload. Restore it within this task.
      w.dispatchEvent(new w.Event('pagehide'));
      const saved=JSON.parse(w.sessionStorage.getItem(sessionKey));
      restore();
      if(!Number.isFinite(saved?.x))throw Error('無法讀取目前位置');
      return saved;
    }
    async function move(key,goal,once=false){
      const axis='ad'.includes(key)?'x':'z',direction='sd'.includes(key)?1:-1;
      const options={key,code:'Key'+key.toUpperCase(),bubbles:true,cancelable:true};
      canvas.focus({preventScroll:true});
      const start=p.now();
      let previous;
      canvas.dispatchEvent(new w.KeyboardEvent('keydown',options));
      try{
        for(;;){
          const now=await frame();ensure();
          if(previous&&now>previous)samples.push(now-previous);
          previous=now;
          if(p.memory?.usedJSHeapSize)data.jsHeapPeak=Math.max(data.jsHeapPeak||0,p.memory.usedJSHeapSize);
          if(once||(pose()[axis]-goal)*direction>=0)break;
          if(p.now()-start>20000)throw Error('行進受阻');
        }
      }finally{w.dispatchEvent(new w.KeyboardEvent('keyup',options));}
    }
    async function doorway(target){
      for(let i=0;i<20;i++){
        const delta=target-pose().x;
        if(Math.abs(delta)<.175)return;
        await move(delta>0?'d':'a',target,true);
      }
      throw Error('無法對齊入口');
    }
    await arrive('fire','消防局');
    data.webgl=!!canvas.getContext('webgl2');
    view.contentDocument.getElementById('viewer').scrollIntoView({block:'center'});
    reset('走進消防局');
    await move('w',40.19);
    await move('d',-24.415);await doorway(-24);
    await move('w',36.85);await arrive('fire','防災教育室');
    for(let i=1;i<=3;i++){
      reset('第 '+i+' 趟　前往購物中心');
      await move('s',39.92);await move('d',-12.41);await doorway(-12);
      await move('w',36.51);await arrive('mall','購物中心');
      reset('第 '+i+' 趟　返回消防局');
      await move('s',39.92);await move('a',-23.58);await doorway(-24);
      await move('w',36.85);await arrive('fire','防災教育室');
      data.turns++;
    }
    ensure();
    const order=data.exchanges.filter(r=>r.phase==='release').map(r=>r.id);
    if(order.join(' ')!=='fire mall fire mall fire mall')throw Error('未錄到完整的六次釋放');
    data.complete=true;
  }catch(e){data.error=e.message;}
  finally{
    observer?.disconnect();
    view.remove();restore();
    $('running').hidden=true;
    $('start').disabled=false;
    active=null;
    if(samples.length){
      samples.sort((a,b)=>a-b);
      const sum=samples.reduce((a,b)=>a+b,0);
      data.movement={intervals:samples.length,meanRAF:+(samples.length*1000/sum).toFixed(1),
        medianMs:+samples[Math.floor(samples.length*.5)].toFixed(1),
        p95Ms:+samples[Math.floor(samples.length*.95)].toFixed(1),
        over50Ms:samples.filter(t=>t>50).length};
    }
    output.value=JSON.stringify(data,null,2);
    $('message').textContent=(data.complete?'三趟往返已完成。':(data.error||'未完成')+'。')
      +'場景峰值 '+(data.peak?mib(data.peak)+' MiB':'未取得')+'。'
      +(data.movement?'移動時第 95 百分位幀間隔 '+data.movement.p95Ms+' 毫秒。':'');
    $('result').hidden=false;
    $('copy').textContent='複製紀錄';
  }
};
