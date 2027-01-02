import {element} from '../reading.js?v=estuary-pilot';
import {signalTime} from './lunar-course.js';

const mark='island:lunar-signal';
const say=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
const format=ms=>(ms/1000).toFixed(2)+' 秒';

// This clock never uses the mission speed. No timeouts, sound capture,
// permission requests or hidden network calls. Closing cancels the exchange.
export function radio(makeButton,invalidate){
  const box=element('div',null,{class:'lunar-radio'});
  const talk=makeButton('呼叫地球',send,{id:'lunar-send'});
  const answer=element('strong',null,{role:'status','aria-live':'polite'});
  const status=element('div');
  const trail=element('div',null,{class:'lunar-trail','aria-hidden':'true'});
  const spark=element('i');
  const timer=element('time'),extra=element('p');
  const station=element('span');
  const line=element('div',null,{class:'lunar-endpoints'});
  line.append(station,timer,element('span','地球'));
  trail.append(spark);
  status.append(talk,answer);
  box.append(status,line,trail,extra);
  let stamp,delay,blocked,echo,phase;
  function announce(label,step,at){
    phase=step;
    say(answer,label);
    box.dataset.signal=step;
    performance.clearMarks(mark);
    performance.mark(mark,{detail:{phase,delay,stamp,at}});
  }
  function prepare({odometer,blackout}){
    cancel();
    blocked=blackout;
    delay=signalTime(odometer);
    say(station,'你的位置');
    say(talk,'呼叫地球');
    say(timer,'單程 '+format(delay));
    say(answer,blocked?'月球擋住了訊號':'按一下，等地球回覆。');
    say(extra,blocked?'和地球之間隔著月球。這趟沒有中繼衛星幫忙轉送，繞回看得見地球的地方再試一次。':
      '用畫面上的示意里程估算，每秒走約 30 萬公里。地球一收到就回覆，來回要等 '+format(2*delay)+'。飛行加速不會縮短這段等待。');
    trail.hidden=line.hidden=blocked;
    spark.style.left='0%';box.dataset.signal='ready';
  }
  function send(){
    if(phase==='sent'||phase==='earth')return;
    stamp=performance.now();echo=false;
    if(blocked){
      announce('無法送達，沒有直達地球的路徑。','blocked',stamp);
      return;
    }
    announce('「地球，收到嗎？」','sent',stamp);
    talk.setAttribute('aria-disabled','true');
    tick();invalidate();
  }
  function tick(){
    if(phase!=='sent'&&phase!=='earth')return false;
    const now=performance.now(),span=now-stamp;
    const t=delay?Math.min(2,span/delay):2;
    if(!echo&&t>=1){
      echo=true;
      announce('地球收到了，回覆正傳回來。','earth',now);
    }
    spark.style.left=(100*(1-Math.abs(1-t))).toFixed(2)+'%';
    say(timer,format(Math.min(span,2*delay)));
    if(t<2)return true;
    announce('地球回覆「收到！」','reply',now);
    talk.removeAttribute('aria-disabled');
    say(talk,'再呼叫一次');
    return false;
  }
  function cancel(){
    phase='';
    talk.removeAttribute('aria-disabled');
    performance.clearMarks(mark);
  }
  return {box,tick,prepare,cancel};
}
