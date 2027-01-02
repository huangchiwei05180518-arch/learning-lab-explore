import {measure} from './model.mjs';
import {shadowFeedback} from './feedback.mjs?v=d3-shadow-1';
// Scoped bridge around the same renderer used by the verified trial. On
// failure restore the intact original SVG and three examples, not a stale UI.
export function mountShadowPuppet(host,card={}){
  // The room keeps the side diagram in the explanation drawer.
  const parts=new Map(Array.from(host.querySelectorAll('[id]'),n=>[n.id,n]));
  const byId=id=>parts.get('city-shadow-'+id);
  const slider=byId('distance');
  const backup=host.cloneNode(true);
  const attributes=(id,attr)=>{for(const [key,value] of Object.entries(attr))byId(id).setAttribute(key,value);};
  const points=(...p)=>p.map(a=>a.join(',')).join(' ');
  function draw(distance){
    const {light:[lx,ly],puppet:p,screen:s,shadowHeight:h,magnification:m}=measure(distance);
    attributes('fan',{points:points([lx,ly],[p.x,p.top],[p.x,p.bottom])});
    attributes('shadow-cone',{points:points([p.x,p.top],[s.x,s.top],[s.x,s.bottom],[p.x,p.bottom])});
    attributes('upper-ray',{x1:lx,y1:ly,x2:s.x,y2:s.top});
    attributes('lower-ray',{x1:lx,y1:ly,x2:s.x,y2:s.bottom});
    attributes('puppet',{x1:p.x,y1:p.top,x2:p.x,y2:p.bottom});
    attributes('puppet-guide',{x1:p.x,y1:p.bottom+6,x2:p.x,y2:183});
    attributes('puppet-label',{x:p.x});
    attributes('shadow',{x1:s.x,y1:s.top,x2:s.x,y2:s.bottom});
    attributes('measure-bar',{d:'M330 '+s.top+'h7m-3.5 0v'+(s.bottom-s.top)+'m-3.5 0h7'});
    slider.setAttribute('aria-valuetext',distance+' 格');
    byId('current-distance').textContent=distance+' 格';
    byId('measurement').textContent=h+' 格';
    byId('magnification').textContent=m+' 倍';
    byId('apparatus-desc').textContent='從側面看：燈與幕相距 6 格，影偶高 1 格，現在離燈 '+distance+' 格，幕上影子高 '+h+' 格。兩條直線從點光源通過影偶上下緣到固定幕上。';
  }
  function refresh(){
    try{draw(Number(slider.value));return true;}
    catch{
      slider?.removeEventListener('input',refresh);
      host.replaceChildren(...backup.childNodes);
      return false;
    }
  }
  if(!refresh())return ()=>{};
  slider.addEventListener('input',refresh);
  byId('interactive').hidden=false;
  byId('static').hidden=true;
  const feedback=document.createElement('p');
  feedback.id='city-shadow-feedback';feedback.className='kc-shadow-explain';feedback.hidden=true;feedback.setAttribute('role','status');
  byId('live-result').after(feedback);
  const clearFeedback=shadowFeedback(slider,feedback);
  const clearGuess=prediction(host,slider,card);
  return ()=>{slider?.removeEventListener('input',refresh);clearFeedback();clearGuess();};
}

// A prediction belongs to this visit. Never infer it from the drag or
// change the apparatus on behalf of a visitor who makes a choice.
function prediction(host,slider,card){
  const row=host.querySelector('.kc-shadow-prompt');
  row.setAttribute('role','group');
  row.setAttribute('aria-label',row.textContent);
  const question=document.createElement('span');
  question.setAttribute('aria-live','polite');
  row.replaceChildren(question);
  row.classList.add('shadow-guess');
  const labels=new Map([[2,'靠燈'],[4,'靠幕']]);
  const answer=measure(2).shadowHeight>measure(4).shadowHeight?2:4;
  function control(label,act){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.onclick=act;
    row.append(b);
    return b;
  }
  const choices=[];
  for(const [d,name]of labels){
    const b=control(name,()=>{card.choice=d;render();});
    b.dataset.guess=d;
    choices.push(b);
  }
  const again=control('再猜一次',()=>{
    card.choice=null;card.checked=false;
    render();
    choices[0].focus({preventScroll:true});
  });
  function render(){
    const chosen=labels.get(card.choice);
    question.textContent=!chosen?'先猜哪邊影子大？':!card.checked?'你猜'+chosen+'，移動影偶':
      card.choice===answer?'猜對了，'+chosen+'影子大':'猜'+chosen+'，實際'+labels.get(answer)+'大';
    for(const b of choices){
      b.hidden=!!card.checked;
      b.setAttribute('aria-pressed',String(+b.dataset.guess===card.choice));
    }
    again.hidden=!card.checked;
  }
  let last=slider.value;
  function compare(){
    if(slider.value===last)return;
    last=slider.value;
    if(!card.choice||card.checked)return;
    card.checked=true;render();
  }
  render();
  slider.addEventListener('input',compare);
  return ()=>slider.removeEventListener('input',compare);
}
