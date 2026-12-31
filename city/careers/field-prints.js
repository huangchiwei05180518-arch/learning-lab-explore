import {profiles} from './field-shelf.js';
import {cups,catchBall,sky,coast} from './field-art.js';

// A two-state observation followed by a prediction. Nothing is earned for
// opening the card, switching a picture or pressing the close button.
const sheets={
  'camp-compare':{
    views:[
      {title:'刺針看見了什麼？',art:cups,switch:['對調水杯','換回左邊'],
        legend:['左杯較熱 · 紅外假色示意','右杯較熱 · 紅外假色示意'],
        article:'刺針是地對空飛彈，能偵測紅外差異，常說成「追熱源」。試著把熱水移到右邊，亮斑會去哪裡？',
        result:'亮斑跟著暖杯走。這是在感測當下的訊號。有些刺針型別還會感知紫外線。'},
      {title:'怎麼預測會合點？',art:catchBall,switch:['讓球往前飛','再看前一刻'],
        legend:['實線是已看見的，虛線是推測','球與手套在預想的位置相遇'],
        article:'愛國者用雷達等設備協同追蹤。把預測攔截點想成接球。手套要放在球剛才的位置，還是它將到的位置？',
        result:'連著看幾次球的位置，能估計下一刻在哪裡碰面。接球是原理比喻。'}
    ],
    question:'哪個判斷用到了對未來的推測？',choices:['暖杯此刻在右邊','球將落進手套'],answer:1,
    help:'暖杯在哪裡，是熱圖當下的讀值。找找圖上還沒有發生的事。',
    done:'感測回答「現在看見什麼」，預測回答「之後可能在哪」。兩者可以一起用。'
  },
  'air-sidewinder':{
    views:[
      {title:'熱點一定走蛇形嗎？',art:sky,switch:['讓熱點蛇行','切回直行'],
        legend:['熱點直行 · 黃線是它走過的路','蛇行機動示意 · 黃線仍是熱點的路'],
        article:'響尾蛇 AIM-9X 是空對空紅外追蹤的例子。飛機與追蹤對象都在空中。試著改變熱點的移動方向。',
        result:'追熱源看的是紅外訊號。熱點左右轉彎時，留下了蛇行曲線。這條線只記錄示意熱點。'}
    ],
    question:'為什麼兩張圖的黃線不同？',choices:['熱點改變了方向','響尾蛇一定要蛇行'],answer:0,
    help:'回想第一張圖。熱點也能沿直線走。名稱沒有規定飛行路徑。',
    done:'同樣看紅外線，熱點可以直行，也可以轉向。響尾蛇的名稱沒有規定它一定要蛇行。'
  },
  'port-hf3':{
    views:[
      {title:'掠海，指的是貼近哪裡？',art:coast,switch:['換成深海床','換回淺海床'],
        legend:['白線為離水高度 · 綠線為水深','綠線變長了，白線沒有改變'],
        article:'雄風三型是臺灣研發的反艦飛彈，能在海面上方低空飛行。把海床換深，觀察白線和綠線。',
        result:'水變深了，飛行物離水面的高度卻一樣。掠海時仍在空氣中飛行。'}
    ],
    question:'只有海床變深，哪一段會變長？',choices:['離水面的飛行高度','海面以下的水深'],answer:1,
    help:'白線從水面量到空中。看看水面以下，海床換到哪裡了？',
    done:'水深和離水高度量的是海面兩側。掠海指飛得貼近水面，仍在空中。'
  }
};

const limits={
  'camp-compare':'各取一個原理作比喻。實際系統也會整合不同訊號。',
  'air-sidewinder':'空對空案例 · 曲線為示意，沒有指定飛行軌跡。',
  'port-hf3':'臺灣研發案例 · 非全球標準 · 圖形比例經過簡化。'
};

export function begin(key,data,{btn,draw,award}){
  const page=sheets[key],original=()=>({index:0,swapped:false,tried:false,stage:'see',wrong:false});
  if(!data.stage)Object.assign(data,original());
  const plate=()=>page.views[data.index];
  function render(keep=false){
    const r=plate(),idx=+data.swapped,last=data.index===page.views.length-1;
    const see=data.stage==='see',test=data.stage==='quiz';
    const slot=key==='camp-compare'&&!data.index&&see?
      '<aside class="pending" data-clip="camp-compare">刺針短片 · 30 秒　起司製作中</aside>':'';
    const figure=`<figure class="print">${r.art(data.swapped)}<figcaption>${r.legend[idx]}</figcaption></figure>`;
    const body=see?`<h3>${r.title}</h3>
      <p class="copy" role="status">${data.tried?r.result:r.article}</p>
      ${btn('flip',r.switch[idx],'class="ink"')}${slot}`:
      test?`<h3>${page.question}</h3>
        <div class="pair">${page.choices.map((c,i)=>btn('answer',c,`data-value="${i}"`)).join('')}</div>
        <p role="status" class="${data.wrong?'warn':'quiet'}">${data.wrong?page.help:'選一個答案，就能知道理由。'}</p>`:
        `<h3>${page.done}</h3><p class="good" role="status">✓ 已蓋章，回島上可以在學習護照查看。</p>`;
    const bar=see?(data.tried?btn(last?'quiz':'pair',last?'試著判斷':'看愛國者','class="main"'):''):
      test?btn('review','回看圖解'):btn('reset','再做一次');
    draw({page:data.stage,step:see?(data.index+1)+' / '+page.views.length:test?'觀察題':'已完成',
      art:profiles(key,see?data.index:null)+figure,body,bar,note:limits[key],keep});
  }
  function act(action,value){
    if(action==='flip'&&data.stage==='see'){
      data.swapped=!data.swapped;
      data.tried=true;
      return render(true);
    }
    if(action==='pair'&&data.tried&&page.views[data.index+1]){
      data.index++;data.swapped=data.tried=false;
    }else if(action==='quiz'&&data.tried&&data.index===page.views.length-1){
      data.stage='quiz';
    }else if(action==='answer'&&data.stage==='quiz'){
      if(Number(value)!==page.answer){
        data.wrong=true;
        return render(true);
      }
      data.stage='done';
      award();
    }else if(action==='review'&&data.stage==='quiz')Object.assign(data,original());
    else return;
    render();
  }
  return {render,act};
}
