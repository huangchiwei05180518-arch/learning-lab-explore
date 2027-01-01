import theme from './counter.css';
import {takeSeat} from './movie-view.js';

// Session-only practice till. The small poster illustrations and the films
// share their programme index, independent of either room's seat plan.
const payment=price=>price<=200?200:price<=500?500:1000;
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
  const {job,screens,films,stock,bag,total,item}=desk;
  let movie,msg='';
  const book=desk.page==='checkout';
  const title=item?item.section:book?'書店結帳':'二樓影城';
  let page=item?'shelf':book?(job.paid?'receipt':job.scanned?'change':'scan'):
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
    return '<div class="stub"><div><b>'+films[job.film]+'</b><span>2 樓 ・ '+(index+1)+' 廳　原創短片</span></div><strong>'+code+'</strong></div>';
  }
  function paint(){
    const {index,code}=job;
    let body='',step='',actions='';
    const house=screens[index],programme=films[job.film];
    const price=total(),cash=payment(price);
    const lines=()=>'<ul class="goods">'+bag.map(i=>'<li><span>'+stock[i].name+'</span>'+stock[i].price+' 元</li>').join('')+'</ul>';
    if(page==='shelf'){
      const i=stock.indexOf(item),held=bag.includes(i);
      step='模擬選貨';
      body='<div class="stub"><div><b>'+item.name+'</b><span>'+(held?'已在提袋裡':'每款限取一件')+'</span></div><strong>'+item.price+' 元</strong></div>'+
        '<p class="sub">'+(bag.length?'提袋 '+bag.length+' 件，共 '+price+' 元。':'選好可繼續逛，再到書店櫃台一起結帳。')+'</p>';
      actions=held?btn('toggle','放回貨架')+main('counter','帶去結帳'):main('toggle','放進提袋');
    }else if(page==='scan'){
      step='模擬收銀';
      if(bag.length){
        body='<h3>提袋 '+bag.length+' 件</h3>'+lines()+'<p>合計 <em>'+price+' 元</em>　模擬結帳</p>';
        actions=btn('browse','繼續逛')+main('scan','掃描商品');
      }else{
        body='<h3>把一本書交給收銀員掃描</h3><div class="pick">'+stock.slice(0,2).map(({name,price},i)=>
          value('scan',name+'<br>'+price+' 元',i)).join('')+'</div><p class="sub">練習金額，沒有實際交易。</p>';
        actions=btn('cancel','先不結帳')+main('browse','先逛貨架');
      }
    }else if(page==='change'){
      step='核對金額';
      const due=cash-price;
      const amounts=bag.length===1&&bag[0]<2?[35,55,65]:
        [due,Math.abs(due-15),due+25].sort((a,b)=>a-b);
      body='<div class="stub"><div><b>'+(bag.length===1?stock[bag[0]].name:bag.length+' 件商品')+'</b><span>應收 '+price+' 元</span></div><i aria-hidden="true"></i></div>'+
        '<h3>付 '+cash+' 元，該找回多少？</h3><div class="choice">'+amounts.map(n=>value('change',n+' 元',n)).join('')+'</div>';
      actions=btn('cancel','先不結帳');
    }else if(page==='receipt'){
      step='收據';
      body=lines()+'<div class="stub"><div><span>實收 '+cash+' − 合計 '+price+'</span></div><strong>找 '+(cash-price)+' 元</strong></div><p>商品和零錢都對了。沿拱廊上樓，售票處在爆米花機旁。</p>';
      actions=btn('out','回商場門口')+main('cinema','上樓看電影');
    }else if(page==='choose'){
      step='選片';
      body='<h3>選一部島上短片</h3><div class="pick">'+films.map((name,i)=>value('film',
        cover(i)+'<b>'+name+'</b>',i,'class="poster"')).join('')+
        '</div><p class="sub">兩廳都能看。選片後選廳和座位，入座放映約 8 秒，無聲。</p>';
    }else if(page==='chairs'){
      const [,,,,cols,rows]=house.seat;
      step=(index+1)+' 廳';
      body='<h3>'+programme+'　選廳與座位</h3><div class="pick houses" role="group" aria-label="選擇影廳">'+
        screens.map((_,i)=>value('house',(i===index?'✓ ':'')+(i+1)+' 廳 · '+(i?'藍座':'紅座'),i,'aria-pressed="'+(i===index)+'"')).join('')+
        '</div><div class="screen">銀幕</div>'+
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
      actions='<span class="label">'+programme+'　'+code+'</span>'+btn('stand','離席');
    }else if(page==='recall'){
      step='散場';
      body='<h3>剛才哪一幕動了起來？</h3><div class="pick">'+
        value('answer','船離開燈塔',0)+value('answer','列車過橋',1)+'</div>';
      actions=btn('watch','重看一次')+out;
    }else{
      step='散場';
      body='<h3>'+programme+'　'+code+'</h3><p>'+(job.film?'雨停了，車廂一節節通過橋墩。':'燈塔的光掃過海面，小船漸漸向右駛去。')+' 連續的畫格讓你看見動作。</p>';
      actions=btn('watch','重看一次')+main('out','下樓離場');
    }
    if(page==='choose')actions=btn('cancel','先不買票');
    if(msg)body+='<p class="hint" role="status">'+msg+'</p>';
    host.classList.toggle('screening',page==='film');
    view.draw({page,body,actions,step});
  }
  function act(key,data){
    msg='';
    if(key==='cancel'){desk.cancel();view.dispose();return;}
    if(key==='toggle'){desk.toggle();view.dispose();return;}
    if(key==='scan'){desk.scan(Number(data));page='change';}
    if(key==='change'){
      const sum=total()+Number(data),cash=payment(total());
      if(sum===cash){job.paid=true;page='receipt';}
      else msg='售價加零錢是 '+sum+' 元。要剛好 '+cash+' 元，再算一次。';
    }
    if(key==='again'){delete job.index;delete job.film;delete job.code;page='choose';}
    if(key==='film'){job.film=Number(data);job.index=job.film%screens.length;page='chairs';}
    if(key==='house')job.index=Number(data);
    if(key==='chair'){
      const cols=screens[job.index].seat[4];
      desk.issue(job.index,Math.floor(Number(data)/cols),Number(data)%cols);
      page='ticket';
    }
    if(key==='answer'){
      if(Number(data)===job.film)page='done';
      else msg='那是另一部短片的畫面。可以重看一次。';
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
    if(['out','show','cinema','counter','browse'].includes(key)){
      view.dispose();desk.next(key);return;
    }
    paint();
  }
  paint();
  return view;
}
