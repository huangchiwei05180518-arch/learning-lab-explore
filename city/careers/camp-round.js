// On-site mode for "入營第一天". This imports the same questions, grading,
// failure and pacing rules as the original notebook. A successful visit is
// still one camp-day record, not six new items in the catalogue.
import {complete} from '../learning-record.js';
import {issues,feet,enlist,badge,advance,step,cadence,retry} from './cadet-model.js';
import theme from './camp-round.css';

const names=['營門哨所','營舍','操場集合','訓練場','警戒棚','指揮所'];
const icons=['● 圓形','◆ 菱形','▼ 三角'];
const gear=['防噪耳罩','反光背心'];
const rows=['前往營舍','到操場集合','走向訓練場','前往警戒棚','去指揮所交班','回營門'];
const ticks=[.08,.25,.50,.76,.92];

export function open(origin,ui,labels,close,place,journal,field,next){
  const at=journal.at;
  if(place!=='camp-visitor'||!names[at])throw Error('Not at a duty station');
  const s=journal.cadet??=enlist();
  const btn=ui.button;
  const view=ui.room({id:'camp-round',title:names[at],origin,act,theme,mark:'',closeLabel:'回現場',
    stop(){held=null;post?.dispose();close();}});
  const post=at===4?field?.atPost(view,ui,labels,place,'post-watch'):null;
  const {dialog,q}=view;
  dialog.querySelector('div').style.height='auto';
  dialog.style.cssText='position:fixed;inset:auto 0 max(10px,env(safe-area-inset-bottom,0px));margin:0 auto;width:min(468px,96vw);height:fit-content;max-height:calc(100dvh - 18px);overflow:auto;padding:0;border:1px solid #56746d;border-radius:16px;box-shadow:0 12px 48px #04192372;background:#123638';
  dialog.querySelector('style').textContent+='#camp-round::backdrop{background:#041a1d26}@media(max-height:485px) and (min-width:660px){#camp-round{inset:0 0 0 auto!important;margin:auto 10px auto auto!important;width:min(44vw,434px)!important}#camp-round[data-page=task]{width:min(35vw,415px)!important}}';
  let held=null,slot=0,done='',hint='';
  function pick(key,options){
    return '<div class="pick">'+options.map((v,i)=>btn(key,v,'data-value="'+i+'"')).join('')+'</div>';
  }
  function read(){
    if(s.mode==='steps')return ticks[slot];
    const r=q('.lane').getBoundingClientRect(),hand=q('.lane b').getBoundingClientRect();
    return (hand.left+hand.width/2-r.left)/r.width;
  }
  function viewStep(){
    if(!s.mode)return '<h3>讓游標落在亮帶內，左右交替四步。</h3>'+
      pick('mode',['一般','放慢','逐格'])+'<p class="line">手指練習，不能評估真實體能。</p>';
    const manual=s.mode==='steps';
    return '<h3>第 '+(s.hits+1)+' 步，亮帶內按「'+feet[s.hits]+'腳」</h3>'+
      '<div class="lane" aria-hidden="true"><b '+(manual?'style="left:'+100*ticks[slot]+'%"':'class="run '+s.mode+'"')+'></b></div>'+
      pick('foot',['左腳','右腳'])+
      (manual?'<p class="line" role="status">'+(slot===2?'已在亮帶內':'還在亮帶外')+'　'+(slot+1)+' / 5</p>':'');
  }
  function draw(){
    const failed=s.stage==='failed';
    let body='',actions='',page='task';
    if(done){
      page='done';
      body='<h3 class="good">'+(at===5?'已交班 · 入營第一天 ✓':'這站完成')+'</h3><p role="status">'+done+'</p>';
      actions=btn('next',rows[at],'class="main"');
    }else if(failed){
      page='failed';
      body='<h3>這站重新試一次</h3><p class="warn" role="alert">'+s.message+'</p><p>已完成的站保留。這站會補回三次機會。</p>';
      actions=btn('again','重試這站','class="main"');
    }else{
      body='<p class="line"><b>'+(at===0?'報到單　松隊 17':at===3?'已完成 '+s.hits+' / 4 步':at===5?'當班交接單':'島上情境練習')+'</b><span>機會 '+s.chances+' / 3</span></p>';
      if(at<3){
        const item=issues[at];
        body+='<h3>'+item.prompt+'</h3>'+pick('choose',item.items);
      }else if(at===3){
        page='pace';
        body+=viewStep();
        if(s.mode)actions=btn('tempo','換速度')+(s.mode==='steps'?btn('tick','前進一格','class="main"'):'');
      }else if(at===4){
        body+='<h3>看棚下的燈板，哪個圖形亮起？</h3>'+pick('observe',icons);
      }else if(!journal.heard){
        body+='<h3>剛才在警戒棚看到哪個燈號？</h3>'+pick('relay',icons);
      }else{
        body+='<h3>兩件都交回了，哪件漏登？</h3><p>已登記　'+gear[1-journal.missing]+'</p>'+pick('log',gear);
      }
      if(hint)body+='<p class="warn" role="status">'+hint+'</p>';
    }
    if(post&&!failed)body+=post.cover;
    view.draw({page,step:(at+1)+' / 6',body,actions,keep:!done&&!failed});
  }
  function finish(message){
    done=message;
    journal.at++;
    if(journal.at===names.length)complete('camp-day',true);
  }
  function miss(why){
    s.message=hint=why;
    if(--s.chances===0)s.stage='failed';
  }
  function tap(i,point){
    step(s,feet[i],point);slot=0;
    if(s.stage==='passed')finish(s.message+' 到警戒棚記下這一班的燈號。');
    else if(!s.message.includes('踩中了'))hint=s.message;
  }
  function act(name,value,b){
    if(name==='film'&&post)return post.play(b);
    if(done){
      if(name==='next'){view.dispose();next?.();}
      return;
    }
    hint='';
    const i=Number(value);
    if(s.stage==='failed'){
      if(name!=='again')return;
      if(at<=3)retry(s);
      else{ s.chances=3;s.stage='passed';s.message=''; }
      slot=0;
    }else if(at<3&&name==='choose'){
      badge(s,i);
      if(s.stage==='issued'){const reply=s.message;advance(s);finish(reply);}
      else hint=s.message;
    }else if(at===3){
      if(name==='mode'){slot=0;cadence(s,['steady','slow','steps'][i]);}
      if(name==='tempo'){s.mode='';held=null;}
      if(name==='tick')slot=(slot+1)%ticks.length;
      if(name==='foot'&&s.mode){tap(i,held?.button===b?held.pos:read());held=null;}
    }else if(at===4&&name==='observe'){
      if(i===journal.light)finish('記住「'+icons[i]+'」。到指揮所交班時要回報剛才看到的燈。');
      else miss('看板上只有一枚淺金色的燈。可以先回現場走近看。');
    }else if(at===5){
      if(name==='relay'){
        if(i===journal.light)journal.heard=true;
        else miss('與本班值勤紀錄不符。從南門回警戒棚再看一次。');
      }else if(name==='log'&&journal.heard){
        if(i===journal.missing)finish(gear[i]+'已補登。燈號交接正確，兩件都已歸還。護照沿用「入營第一天」。');
        else miss('這件已登記。想想在營舍和集合線分別領了什麼。');
      }
    }
    draw();
  }
  view.root.addEventListener('pointerdown',e=>{
    const button=e.target.closest('[data-do=foot]');
    held=button?{button,pos:read()}:null;
  });
  view.root.addEventListener('pointercancel',()=>{held=null;});
  view.root.addEventListener('keydown',e=>{
    if(e.repeat||!q('[data-do=foot]')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();held=null;tap(e.key==='ArrowLeft'?0:1,read());draw();
  });
  draw();
  return view;
}
