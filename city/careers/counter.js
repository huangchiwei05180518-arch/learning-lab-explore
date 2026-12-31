import theme from './counter.css';
import {takeSeat} from './movie-view.js';

// Two local programmes, two prices for the practice till, no real checkout.
const basket=[['海岸手帳',135],['觀察筆記',165]];
function cover(index){
  return '<svg aria-hidden="true" viewBox="0 0 180 80" preserveAspectRatio="xMidYMid slice">'+(index?
    '<path fill="#b4d4c9" d="M0 0h180v80H0z"/><circle cx="112" cy="26" r="13" fill="#fff0be"/>'+
    '<path fill="#537a82" d="M0 60 40 22 73 52 96 36 146 58 172 30 180 41V80H0z"/>'+
    '<path fill="#1b3947" d="M0 71 21 52 59 66 140 51 171 48 180 42V80H0z"/>'+
    '<path stroke="#29394d" stroke-width="5" d="M0 61h180M20 61v20m40-20v20m40-20v20m40-20v20"/>'+
    '<path fill="#9b412d" d="M21 47h91v11H13z"/><path stroke="#ffd689" stroke-width="4" stroke-dasharray="6 3" d="M22 52h88"/>':
    '<path fill="#efab79" d="M0 0h180v80H0z"/><circle cx="121" cy="35" r="18" fill="#fff1c9"/>'+
    '<path fill="#4c4a69" d="M0 62 22 36 34 39 60 47 78 44 104 54 180 32V80H0z"/>'+
    '<path fill="#286574" d="M0 57h180v23H0z"/><path fill="#ffdfa0" d="m46 27 112-16-3 10-109 8z"/>'+
    '<path fill="#1b3040" d="M0 67 39 50 40 28 36 26 44 20 52 26 48 28 50 55 102 80H0Z"/>'+
    '<path fill="#fff5df" d="m99 63 12-13v13z"/><path stroke="#172535" stroke-width="3" d="M98 66h16"/>')+'</svg>';
}

export function open(origin,ui,labels,close,place,desk){
  const {job,screens}=desk;
  let movie,msg='';
  const book=desk.page==='checkout';
  const title=book?'書店結帳':'二樓影城';
  let page=book?(job.paid?'receipt':job.scanned?'change':'scan'):
    desk.page==='seat'?(job.seen?'recall':'seat'):(job.code?'ticket':job.index==null?'choose':'chairs');
  const view=ui.room({id:'mall-counter',title,theme,mark:'',origin,act,closeLabel:'回現場',stop(){
    movie?.release();close();
  }});
  const {dialog}=view,host=dialog.querySelector('div'),btn=ui.button;
  const value=(key,label,data,attrs='')=>btn(key,label,'data-value="'+data+'" '+attrs);
  const main=(key,title)=>btn(key,title,'class="main"');
  const out=btn('out','下樓離場');
  host.style.height='auto';
  dialog.style.cssText='position:fixed;inset:auto 0 max(10px,env(safe-area-inset-bottom,0px));margin:0 auto;width:min(450px,96vw);height:fit-content;max-height:calc(100dvh - 18px);overflow:auto;padding:0;border:1px solid #6f8586;border-radius:16px;box-shadow:0 11px 36px #061b2160;background:#132934';
  dialog.querySelector('style').textContent+=`
    #mall-counter::backdrop{background:#04182315}
    @media(max-height:515px) and (min-width:635px){
      #mall-counter:not([data-page="film"]){inset:0 0 0 auto!important;margin:auto 9px auto auto!important;width:min(47vw,390px)!important}
    }
    #mall-counter[data-page="film"]{width:fit-content!important;border-radius:13px!important}
    #mall-counter[data-page="film"]::backdrop{background:transparent}
    #city-scene:has(#mall-counter[data-page="film"]) #viewer>:not(#world),
    #city-scene:has(#mall-counter[data-page="film"])>.scene-tools{visibility:hidden}
  `;
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&movie){e.stopImmediatePropagation();e.preventDefault();movie.stand();}
  },true);
  function receipt(){
    const {index,code}=job;
    return '<div class="stub"><div><b>'+screens[index].title+'</b><span>2 樓 ・ '+(index+1)+' 廳　原創短片</span></div><strong>'+code+'</strong></div>';
  }
  function paint(){
    const {index,code}=job;
    let body='',step='',actions='';
    const [product,price]=basket[job.product??0];
    const house=screens[index];
    if(page==='scan'){
      step='模擬收銀';
      body='<h3>把一本書交給收銀員掃描</h3><div class="pick">'+basket.map(([name,tag],i)=>
        value('scan',name+'<br>'+tag+' 元',i)).join('')+'</div><p class="sub">練習金額，沒有實際交易。</p>';
    }else if(page==='change'){
      step='核對金額';
      body='<div class="stub"><div><b>'+product+'</b><span>1 本　應收 '+price+' 元</span></div><i aria-hidden="true"></i></div>'+
        '<h3>付 200 元，該找回多少？</h3><div class="choice">'+[35,55,65].map(n=>value('change',n+' 元',n)).join('')+'</div>';
    }else if(page==='receipt'){
      step='收據';
      body='<div class="stub"><div><b>'+product+'　× 1</b><span>實收 200 − 售價 '+price+'</span></div><strong>找 '+(200-price)+' 元</strong></div><p>核對好書和零錢了。沿拱廊上樓，售票處在爆米花機旁。</p>';
      actions=btn('out','回商場門口')+main('cinema','上樓看電影');
    }else if(page==='choose'){
      step='選片';
      body='<h3>選一部島上短片</h3><div class="pick">'+screens.map((h,i)=>value('film',
        cover(i)+'<span>'+(i+1)+' 廳　'+(i?'藍座':'紅座')+'</span><b>'+h.title+'</b>',i,'class="poster"')).join('')+
        '</div><p class="sub">每部約 8 秒，無聲。到影廳入座後放映。</p>';
    }else if(page==='chairs'){
      const [,,,,cols,rows]=house.seat;
      step=(index+1)+' 廳';
      body='<h3>'+house.title+'　選座位</h3><div class="screen">銀幕</div>'+
        '<div class="seats '+(index?'':'coral')+'" style="grid-template-columns:repeat('+cols+',1fr)">'+
        Array.from({length:cols*rows},(_,i)=>{
          const id='ABC'[Math.floor(i/cols)]+(i%cols+1);
          return value('chair',i===1?'已售':id,i,i===1?'aria-label="'+id+' 已售" disabled':'');
        }).join('')+'</div>';
      actions=btn('again','換一部片');
    }else if(page==='ticket'){
      step='取票';
      body=receipt()+'<p>'+(index?'過樓梯平台後轉向窗邊，沿藍燈到 2 廳。':'走到樓梯平台，進入紅座的 1 廳。')+'</p>';
      actions=btn('again','重新選片')+main('show','到 '+(index+1)+' 廳');
    }else if(page==='seat'){
      step='驗票';
      body=receipt()+'<p>走到 '+code[0]+' 排第 '+code[1]+' 席，留意銀幕上有什麼在移動。</p>';
      actions=out+main('watch','入座看片');
    }else if(page==='film'){
      actions='<span class="label">'+house.title+'　'+code+'</span>'+btn('stand','離席');
    }else if(page==='recall'){
      step='散場';
      body='<h3>剛才哪一幕動了起來？</h3><div class="pick">'+
        value('answer','船離開燈塔',0)+value('answer','列車過橋',1)+'</div>';
      actions=btn('watch','重看一次')+out;
    }else{
      step='散場';
      body='<h3>'+house.title+'　'+code+'</h3><p>'+(index?'雨停了，車廂一節節通過橋墩。':'燈塔的光掃過海面，小船漸漸向右駛去。')+' 連續的畫格讓你看見動作。</p>';
      actions=btn('watch','重看一次')+main('out','下樓離場');
    }
    if(page==='scan'||page==='change')actions=btn('cancel','先不結帳');
    if(page==='choose')actions=btn('cancel','先不買票');
    if(msg)body+='<p class="hint" role="status">'+msg+'</p>';
    host.classList.toggle('screening',page==='film');
    view.draw({page,body,actions,step});
  }
  function act(key,data){
    msg='';
    if(key==='cancel'){desk.cancel();view.dispose();return;}
    if(key==='scan'){job.product=Number(data);desk.scan();page='change';}
    if(key==='change'){
      const sum=basket[job.product??0][1]+Number(data);
      if(sum===200){job.paid=true;page='receipt';}
      else msg='書價加零錢是 '+sum+' 元。要剛好 200 元，再算一次。';
    }
    if(key==='again'){delete job.index;delete job.code;page='choose';}
    if(key==='film'){job.index=Number(data);page='chairs';}
    if(key==='chair'){
      const cols=screens[job.index].seat[4];
      desk.issue(job.index,Math.floor(Number(data)/cols),Number(data)%cols);
      page='ticket';
    }
    if(key==='answer'){
      if(Number(data)===job.index)page='done';
      else msg='那是另一廳的畫面。可以重看一次。';
    }
    if(key==='watch'){
      page='film';
      movie=takeSeat(desk,status=>{
        movie=null;
        page=status==='seen'?'recall':'seat';
        if(status==='unavailable')msg='現在沒有足夠的顯示空間。票根已保留，可以重試。';
        paint();
      });
    }
    if(key==='stand'){movie?.stand();return;}
    if(['out','show','cinema'].includes(key)){
      view.dispose();desk.next(key);return;
    }
    paint();
  }
  paint();
  return view;
}
