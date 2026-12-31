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
const requested=new URLSearchParams(location.search).get('route');
let route,plan,doors,active=null;
try{
  const routes=await fetch('./frontage.json?v=fab-shift-1').then(r=>r.json());
  route=Object.hasOwn(routes,requested)&&routes[requested]?.blocks?requested:'fire';
  plan=routes[route];
  doors=routes.doors;
  $('title').textContent=plan.title;
  const alternates=Object.keys(routes).filter(k=>k!==route&&routes[k].blocks);
  $('other').parentElement.replaceChildren(...alternates.map(other=>{
    const a=document.createElement('a');
    a.href='?route='+other;
    a.textContent=routes[other].title;
    return a;
  }));
  $('start').disabled=false;
}catch{
  $('message').textContent='未取得路線，請重新整理頁面。';
}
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
  const data={stamp,route,width:innerWidth,dpr:devicePixelRatio,physicalDevice:null,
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
      view.src='../../knowledge-city.html?place='+plan.place;
      $('running').append(view);
    });
    const w=view.contentWindow,doc=w.document,canvas=doc.getElementById('world'),p=w.performance;
    const location=doc.getElementById('location');
    if(!canvas||!location||!w.PerformanceObserver)throw Error('無法取得場景或效能紀錄');
    data.width=w.innerWidth;
    const inspect=m=>{
      if(!m)return;
      const {phase,id,near,build,total,x,z}=m;
      // Observer delivery can lag a build. Sample here and during motion.
      if(p.memory?.usedJSHeapSize)data.jsHeapPeak=Math.max(data.jsHeapPeak||0,p.memory.usedJSHeapSize);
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
    async function move(key,goal,once=false,axis='ad'.includes(key)?'x':'z',
        direction=('sd'.includes(key)?1:-1)*(plan.heading||1)){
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
          if(p.now()-start>36000)throw Error('行進受阻');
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
    const [first,...outbound]=plan.blocks;
    const round=[...outbound,...plan.blocks.slice(0,-1).reverse()];
    const bus=route==='shuttle',station=route==='station';
    await arrive(bus?'rail':first,plan.start);
    data.webgl=!!canvas.getContext('webgl2');
    doc.getElementById('viewer').scrollIntoView({block:'center'});
    async function enter(id,turn){
      const [x,z,label]=doors[id];
      reset((turn?'第 '+turn+' 趟　':'')+'走進'+label);
      if(turn)await move('s',plan.sidewalk);
      else if(plan.approach)await move('w',plan.approach);
      const dx=x-pose().x;
      if(Math.abs(dx)>.41)await move(dx>0?'d':'a',x-.41*Math.sign(dx));
      await doorway(x);
      await move('w',z);
      await arrive(id,label);
    }
    // Route data also drives the browser suite. Use only movement keys,
    // including on the bridge ramp and when returning across the island.
    let offTrain=false;
    async function ride(destination,byBus=false){
      const button=doc.getElementById('rail-action');
      for(const label of byBus?['搭接駁車','下車']:['上車','發車','下車']){
        const start=p.now();
        let previous;
        while(button.hidden||button.innerText!==label){
          ensure();
          if(p.now()-start>30000)throw Error('未能'+label);
          const now=await frame();
          if(label==='下車'&&previous&&now>previous)samples.push(now-previous);
          previous=now;
        }
        button.click();
        await frame();
      }
      await arrive(byBus?'shuttle':station?'rail':'metro',destination);
      data.trips=(data.trips||0)+1;
      offTrain=!byBus;
    }
    async function follow(){
      const button=doc.getElementById('building-visit'),start=p.now();
      const wait=async()=>{
        ensure();
        if(p.now()-start>35000)throw Error('未能完成接駁導覽');
        await frame();
      };
      while(button.hidden)await wait();
      const label=button.innerText;
      button.click();
      while(button.hidden||[label,'停下來'].includes(button.innerText))await wait();
      if(button.innerText==='靠近走道再試')throw Error('接駁步道無法通行');
    }
    // The locker and intake face the aisle. Turn with ordinary arrow
    // presses. Do not edit the resume record, heading or camera.
    async function turnTo(goal){
      const limit=p.now()+35000;
      canvas.focus({preventScroll:true});
      for(;;){
        const a=goal-pose().yaw,delta=Math.atan2(Math.sin(a),Math.cos(a));
        if(Math.abs(delta)<.015)break;
        if(p.now()>limit)throw Error('未能轉向設備');
        const key=delta>0?'ArrowLeft':'ArrowRight',options={key,code:key,bubbles:true,cancelable:true};
        canvas.dispatchEvent(new w.KeyboardEvent('keydown',options));
        try{
          await frame();ensure();
          const sign=Math.sign(delta);
          while((goal-pose().yaw)*sign>.49&&Math.abs(a)<Math.PI&&p.now()<limit){await frame();ensure();}
        }finally{w.dispatchEvent(new w.KeyboardEvent('keyup',options));}
      }
      await frame();
    }
    async function waypoint(target){
      for(const [axis,goal,pair] of [['x',target[0],'ad'],['z',target[1],'ws']]){
        for(let i=0;i<32;i++){
          const dx=goal-pose()[axis];
          const tolerance=axis==='z'&&route==='gallery' ? .251 : .124;
          if(Math.abs(dx)<tolerance)break;
          if(i===31)throw Error('未能抵達轉角');
          const key=offTrain?(axis==='x'?'ws':'da')[Number(dx>0)]:pair[Number(dx*plan.heading>0)];
          await move(key,goal-.42*Math.sign(dx),Math.abs(dx)<=.57,axis,Math.sign(dx));
        }
      }
      if(target[2])await arrive(target[2],target[3]);
      if(target[4]==='roundTrip'){
        await ride('校園站');
        await ride('市中心站');
      }
      const side=['admitWafer','studyWafer','waferGown'].includes(target[4]),heading=pose().yaw;
      if(side)await turnTo(Math.PI/2);
      if(['waferGown','waferAir'].includes(target[4])){
        const button=doc.getElementById('building-use'),start=p.now();
        if(target[4]==='waferGown'){
          if(button.hidden||button.dataset.equipment!=='waferGown')throw Error('未到衣櫃');
          if(!button.innerText.includes('已穿好'))button.click();
        }else if(!button.hidden){
          if(button.dataset.equipment!=='waferAir')throw Error('未能啟動風淋');
          button.click();
          while(doc.getElementById('building-visit').hidden){
            ensure();if(p.now()-start>25000)throw Error('風淋未完成');
            await frame();
          }
        }
      }
      if(['admitWafer','studyGrid','studyWafer'].includes(target[4])){
        const button=doc.getElementById('building-use'),start=p.now();
        if(target[4]==='admitWafer'){
          if(button.dataset.equipment==='waferBox')button.click();
          while(button.hidden||button.dataset.equipment!=='studyWafer'){
            ensure();if(p.now()-start>25000)throw Error('晶圓盒未送達');
            await frame();
          }
          button.click();await frame();
          const part=doc.querySelector('.wf-line[data-wafer-stage=load] .wf-line-workpiece');
          if(part?.dataset.phase==='empty')doc.querySelector('.wf-line-main').click();
          if(part?.dataset.phase!=='blank')throw Error('未能進料');
        }else{
          if(button.hidden||button.dataset.equipment!==target[4])throw Error('未到設備');
          button.click();
          if(target[4]==='studyGrid'){
            while(!doc.querySelector('[data-city-power-next]:not([hidden])')){
              ensure();if(p.now()-start>25000)throw Error('電力展示未載入');
              await frame();
            }
          }else if(!doc.querySelector('.wf-line-id').textContent.includes('W001'))throw Error('工件未保留');
        }
        await frame();await frame();
        doc.querySelector('[aria-label="關閉觀察選單"]').click();
        doc.getElementById('viewer').scrollIntoView({block:'center'});
      }
      if(side)await turnTo(heading);
      if(target[4]==='studyBody'){
        const button=doc.getElementById('building-use'),start=p.now();
        if(button.hidden||button.dataset.equipment!=='studyBody')throw Error('未到人體模型');
        button.click();
        while(!doc.querySelector('.city-study-controls [role=status]')?.textContent.includes('拖曳')){
          ensure();
          if(p.now()-start>35000||doc.querySelector('.city-body-preview:not([hidden])'))throw Error('人體模型未載入');
          await frame();
        }
        await frame();await frame();
        const assets=()=>p.getEntriesByName('island:residency').at(-1)?.detail.find(r=>r.id==='human-study');
        if(!assets()?.total)throw Error('未取得展項用量');
        doc.querySelector('.city-study-return').click();
        await frame();
        if(assets()||doc.querySelector('.city-body-stage canvas'))throw Error('展項仍在運行');
        doc.getElementById('viewer').scrollIntoView({block:'center'});
      }
    }
    async function toBus(){
      const start=p.now();
      reset('從車站前轉乘教學接駁');
      const link=doc.getElementById('building-use');
      if(link.hidden||link.dataset.equipment!=='toShuttle')throw Error('車站沒有接駁指引');
      link.click();
      await arrive('shuttle','車站前');
      while(doc.getElementById('building-visit').innerText!=='進休息棚'){
        ensure();await frame();
        if(p.now()-start>35000)throw Error('前往接駁站途中受阻');
      }
    }
    if(bus){
      await toBus();
      await ride('中央廣場',true);
      await ride('商圈',true);
      for(let i=0;i<3;i++)await follow();
      await arrive(first,'購物中心');
    }
    // Use the public walking buttons. The return item retraces the same
    // pavement, it does not jump to a map destination or alter the camera.
    async function footpath(index,back,turn){
      const area=plan.blocks[index],label=plan.guided[index];
      reset('第 '+turn+' 趟　步行到'+label);
      const button=id=>doc.getElementById(id);
      if(back)button('city-map-toggle').click();
      const link=button(back?'campus-return':'rail-direction');
      if(!link||link.hidden||!link.innerText.includes(label))throw Error('找不到前往'+label+'的步道');
      link.click();
      const guide=button('building-visit'),start=p.now();
      let previous;
      do{
        ensure();
        const now=await frame();
        if(previous&&now>previous)samples.push(now-previous);
        previous=now;
        if(guide.innerText==='靠近走道再試'||p.now()-start>95000)throw Error('前往'+label+'途中受阻');
      }while(guide.hidden||guide.innerText==='停下來'||here!==area);
      await arrive(area,label);
      if(index>0&&index<plan.blocks.length-1&&!back){
        button('city-place-toggle').click();
        button('building-view').click();
        await frame();
        button('building-roof').click();
        await frame();await frame();
        button('building-resume').click();
        await frame();
        data.roofViews=(data.roofViews||0)+1;
      }
    }
    const path=plan.waypoints;
    if(path){
      for(const t of [...plan.approach,path[0]])await waypoint(t);
    }else if(!station&&!plan.guided)await enter(first,0);
    const expected=bus?['rail','shuttle',first]:[first];
    for(let i=1;i<=3;i++){
      if(plan.guided){
        for(let j=1;j<plan.blocks.length;j++)await footpath(j,false,i);
        for(let j=plan.blocks.length-2;j>=0;j--)await footpath(j,true,i);
      }else if(station){
        reset('第 '+i+' 趟　走進大廳搭乘島內線');
        for(let j=0;j<6;j++)await follow();
        await ride('體育館站');await ride('大廳月台');
        await follow();await follow();
        await toBus();
        for(let j=0;j<6;j++)await follow();
        await arrive('rail','知識島嶼站');
      }else if(path){
        for(const t of [...path.slice(1),...path.slice(0,-1).reverse()]){
          if(t[3])reset('第 '+i+' 趟　'+t[3]);
          await waypoint(t);
        }
      }else for(const id of round)await enter(id,i);
      expected.push(...round);
      data.turns++;
    }
    ensure();
    const order=data.exchanges.filter(r=>r.phase==='release').map(r=>r.id);
    expected.pop(); // The starting block is still installed at the last door.
    if(order.join(' ')!==expected.join(' '))throw Error('未錄到完整的 '+expected.length+' 次釋放');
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
