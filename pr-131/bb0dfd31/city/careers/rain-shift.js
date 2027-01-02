import {rainOptions,dryRoom,wetRoom,bedRoom,budget,answers,compare} from './rain-model.js';
import theme from './rain-shift.css';
const titles=['屋頂試雨','分水閥','雨水花園'];

export function open(origin,ui,labels,close,place,task){
  const {log,paint,follow}=task,step=log.at,s=log.sample;
  if(place!=='power-hall'||!titles[step])throw Error('Visit a rain station first');
  let frame=0,miss=false;
  const view=ui.room({id:'rain-shift',title:titles[step],theme,mark:'',origin,act,closeLabel:'回現場',
    stop(){
      cancelAnimationFrame(frame);
      if(s.show)s.t=1;
      close();
    }});
  const {dialog}=view,btn=ui.button;
  dialog.querySelector('div').style.height='auto';
  dialog.style.cssText='position:fixed;inset:auto 0 max(10px,env(safe-area-inset-bottom,0px));margin:0 auto;width:min(456px,96vw);height:fit-content;max-height:calc(100dvh - 18px);overflow:auto;padding:0;border:1px solid #548883;border-radius:16px;box-shadow:0 12px 40px #061b216b;background:#0d3034';
  dialog.querySelector('style').textContent+='#rain-shift::backdrop{background:#051e2417}@media(max-height:480px) and (min-width:660px){#rain-shift{inset:0 0 0 auto!important;margin:auto 10px auto auto!important;width:min(37vw,386px)!important}}';
  const choices=(key,options)=>'<div class="pair">'+options.map(([v,name])=>btn(key,name,'data-value="'+v+'"')).join('')+'</div>';
  const main=(key,label)=>btn(key,label,'class="gold"');
  function shower(){
    cancelAnimationFrame(frame);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){s.t=.68;paint();return;}
    const start=performance.now();
    let last=-Infinity;
    function update(now){
      if(!dialog.open)return;
      if(now-last>42){
        s.t=Math.min(1,(now-start)/3100);last=now;
        paint();
      }
      if(s.t<1)frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
  }
  function show(){
    let page,body,actions='';
    if(step===0){
      if(!s.rain){
        page='cloud';
        body='<h3>這次要下多少雨？</h3><p class="sub">教學模擬。1 m² 上每毫米雨量是 1 L。</p>'+
          choices('rain',rainOptions.map(n=>[n,n+' mm']));
      }else if(!s.show){
        page='soil';
        body='<h3>'+s.rain+' L 落下前，土有多濕？</h3><p class="sub">可再存的水量為簡化值。</p>'+
          choices('soil',[[0,'乾土 · '+dryRoom+' L'],[1,'濕土 · '+wetRoom+' L']]);
        actions=btn('reset','重選雨量');
      }else{
        page='shower';
        body='<h3>'+s.rain+' L 雨水，屋頂留住 '+s.roof+' L</h3><p>'+ (s.wet?'土已濕，':'土較乾，')+'還有 <strong>'+s.flow+' L</strong> 順著排水層下坡。</p>';
        actions=btn('spray','再看灑水')+main('move','下坡轉閥');
      }
    }else if(step===1){
      if(!s.route){
        page='valve';
        body=s.force?'<h3>雨量和乾濕都不變</h3><p class="sub">這次只換流向，對照前一次的街溝讀值。</p>'+
          choices('divert',[[s.force,s.force===1?'改右閥 · 直排':'改左閥 · 進花園']]):
          '<h3>把 '+s.flow+' L 引到哪裡？</h3><p class="sub">花園可暫存 '+bedRoom+' L，多的流入街溝。</p>'+
          choices('divert',[[-1,'左 · 進花園'],[1,'右 · 直排']]);
      }else{
        page='turn';
        body='<h3>'+(s.route===1?'右閥直通街溝':'左閥通往花園')+'</h3><p>低處的量表會記錄流到街溝的水。</p>';
        actions=(s.force?'':btn('switch','換另一邊'))+main('move','去看量表');
      }
    }else if(!s.signed){
      page='balance';
      body='<h3>下了 '+s.rain+' L，幾公升暫時留下？</h3><p class="'+(miss?'hint':'sub')+'">'+
        (miss?'再試一次。用雨量減掉街溝的讀值。':'讀前方街溝量表，算屋頂和花園的合計。')+'</p>'+
        choices('answer',answers(s).map(n=>[n,n+' L']));
    }else{
      page='signed';
      body='<h3>街溝收到 '+s.out+' L</h3><p>屋頂留 '+s.roof+' L，花園存 '+s.stored+' L。</p><p><strong>'+s.result+'</strong></p>';
      actions=btn('repeat','同雨換閥')+btn('again','另做一場')+main('move','回展廊');
    }
    view.draw({page,body,actions,step:(step+1)+' / 3'});
  }
  function act(name,value){
    const n=Number(value);
    if(name==='again'||name==='move'||name==='repeat'){
      if(name==='again'){log.at=0;log.sample={};}
      else if(name==='repeat'){
        const {rain,wet,roof,flow}=s;
        log.at=1;log.sample={rain,wet,roof,flow,show:true,t:1,force:-s.route};
      }else log.at++;
      view.dispose();follow();return;
    }
    if(name==='rain')s.rain=n;
    if(name==='reset')delete s.rain;
    if(name==='soil'){
      const wet=n===1;
      const {roof,flow}=budget(s.rain,wet,1);
      Object.assign(s,{wet,roof,flow,show:true,t:0});
    }
    if(name==='divert'||name==='switch'){
      const route=name==='switch'?-s.route:n;
      Object.assign(s,{route},budget(s.rain,s.wet,route));
      paint();
    }
    if(name==='answer'){
      miss=n!==s.rain-s.out;
      if(!miss){
        s.signed=true;s.result=compare(s,log.past);
        log.past={rain:s.rain,wet:s.wet,route:s.route,out:s.out};
      }
    }
    show();
    if(name==='spray'||name==='soil')shower();
  }
  show();
  return view;
}
