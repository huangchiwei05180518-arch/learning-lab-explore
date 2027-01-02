// Small, authored prompts for the existing instruments. No new catalogue entries,
// experiment replicas, progress counters, chat service or reader navigation.
const ribbon=['MathWorld · Möbius Strip','https://mathworld.wolfram.com/MoebiusStrip.html'];
const shadow=['肯塔基大學 · 光與影子的大小','https://www.pa.uky.edu/sciworks/courses/light/sh3.htm'];
const sugar=['台糖月刊 · 糖人憶甘蔗製糖','https://www.taisugar.com.tw/Monthly/CPN.aspx?ms=1367&p=13384249&s=13384252'];
const electron=['日立 · 單電子累積實驗','https://www.hitachi.com/rd/research/materials/quantum/doubleslit/'];
const slit=['OpenStax · 單縫繞射','https://openstax.org/books/university-physics-volume-3/pages/4-1-single-slit-diffraction'];

export const prompts={
  'city-museum-ribbon':[
    ['走了一圈，為什麼沒碰到起點？',
      '接合前，紙帶扭了半圈。沿亮邊繞環身一圈，圓點會到白圈的相對側。試著找出兩個記號。',
      ribbon,'回到亮邊'],
    ['要繞幾圈才走完一條邊？',
      '要繞兩圈。青色圓點第一次繞回這一側時，還沒碰到白圈。再繞一圈才回到起點。',
      ribbon,'回去數圈數'],
    ['看起來有兩條邊，怎麼知道是同一條？',
      '只看一小段，確實有左右兩側。從白圈出發，沿邊走完兩圈，看看同一個圓點有沒有到過兩側。',
      ribbon,'沿邊驗證']
  ],
  'city-museum-shadow':[
    ['想讓影子變大，該往哪裡移？',
      '把影偶往燈移。從點光源擦過偶頂和偶底的光線張得更開。把距離從 3 格調到 2 格，看看幕上的影高。',
      shadow,'回到距離尺'],
    ['影偶一樣高，影子為什麼能高兩倍？',
      '燈到幕有 6 格。把 1 格高的影偶放在中間，兩條邊界光線到幕上時相距 2 格。讓影偶離燈 3 格試試。',
      shadow,'量中間的影子'],
    ['離燈距離加倍，影高會怎樣？',
      '這裡的燈和幕固定。影偶從離燈 2 格移到 4 格，影高會從 3 格降到 1.5 格。記下兩端的讀值再比一次。',
      shadow,'對照兩端讀值']
  ],
  'qiaotou-sugar-press':[
    ['滾輪壓過後，甘蔗去哪了？',
      '滾輪把汁液從纖維中擠出來。回到裝置，找找下方的汁槽和右側排出的纖維。',
      sugar,'回壓榨機找兩個出口'],
    ['汁槽裡已經有砂糖了嗎？',
      '槽裡是含糖的蔗汁。要做成糖粒，後面還要清淨、濃縮和結晶。留意壓榨這一步分出了哪些東西。',
      sugar,'回去看汁槽'],
    ['榨完剩下的纖維還有用嗎？',
      '纖維叫蔗渣，糖廠能拿來當鍋爐燃料，產生製程用的蒸汽。回去找出蔗渣從哪邊排出。',
      sugar,'回去找蔗渣']
  ],
  'city-double-slit':[
    ['只發射幾顆，怎麼看不出條紋？',
      '每一次只記下一個落點。先看幾個點，再累積數百個看哪些位置常出現。日立用電子雙稜鏡拍下累積過程，桌上是雙縫模擬。',
      electron,'選雙縫，看累積','double'],
    ['只留一道縫，落點會排成一條線嗎？',
      '波通過窄縫會散開，叫做繞射。換成單縫後多累積一些點，看中央亮區有多寬。出處用光波示範相同的幾何關係。',
      slit,'選單縫，比寬度','single'],
    ['看到一個點，能倒推出它穿過哪道縫嗎？',
      '只記錄屏幕位置，無法從一個點認出哪道縫。換回沒做路徑標記的雙縫，觀察白板上各欄累積的點數。',
      electron,'選雙縫，觀察分布','double']
  ]
};

const style=`
.dialog-body .ask-list{display:grid;gap:5px;padding:3px 0;color:#173936;text-align:left}
.ask-list .ask-row{border:1px solid #c7d7ce;background:#fffefa;border-radius:8px;min-width:0}
.ask-list .ask-row[open]{background:#eff6ef;border-color:#70998a}
.dialog-body .ask-list .ask-row summary{list-style:none;display:flex;align-items:center;gap:8px;line-height:1.4;padding:9px;min-height:44px;font-size:.95rem}
.ask-list summary::-webkit-details-marker{display:none}
.ask-list .ask-row summary::before{content:attr(data-n);display:grid;place-items:center;flex:0 0 1.65rem;height:1.65rem;border-radius:50%;background:#dcece8;color:#195d56;font:700 .84rem system-ui}
.ask-list [open] summary::before{background:#1b5751;color:white}
.dialog-body .ask-list .ask-row p{font-size:.95rem;line-height:1.6;margin:0 12px 5px}
.ask-list .ask-credit{margin:0 12px;display:block;font-size:.83rem;line-height:1.5;color:#315c57;text-decoration:underline;min-height:40px;padding:8px 0}
.ask-list .ask-go{display:block;min-height:44px;min-width:0;width:calc(100% - 20px);margin:0 10px 10px;border:0;border-radius:7px;background:#19544d;color:#fff;font:700 .97rem/1.4 system-ui;white-space:normal;padding:6px 8px}
.ask-list :focus-visible{outline:3px solid #af500e;outline-offset:1px}
`;

// The ribbon uses a separate scroll port between the sticky title and the
// next-stop footer. Never move the city underneath either kind of reader.
function reveal(node,returning=false){
  const dialog=node.closest('dialog[open]');
  if(!dialog)return;
  const body=node.closest('.dialog-body');
  const pane=body.scrollHeight>body.clientHeight?body:dialog;
  if(returning)pane.scrollTop=0;
  const top=dialog.querySelector('.dialog-head').getBoundingClientRect().bottom+6;
  const end=pane.getBoundingClientRect().bottom-6;
  const r=node.getBoundingClientRect();
  if(r.top<top||r.height>end-top)pane.scrollTop+=r.top-top;
  else if(r.bottom>end)pane.scrollTop+=r.bottom-end;
}
function add(parent,tag,copy,kind){
  const el=document.createElement(tag);
  if(kind)el.className=kind;
  if(copy)el.textContent=copy;
  parent.append(el);
  return el;
}

export function mount(root,key,verify){
  const rows=prompts[key];
  const list=document.createElement('div');
  list.className='ask-list';
  add(list,'style',style);
  for(const [index,[question,answer,[title,url],label,choice]] of rows.entries()){
    const row=add(list,'details',null,'ask-row');
    const titleNode=add(row,'summary',question);
    titleNode.dataset.n=index+1;
    add(row,'p',answer);
    const a=add(row,'a','出處 · '+title,'ask-credit');
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    const go=add(row,'button',label,'ask-go');
    go.type='button';
    go.onclick=()=>{
      root.open=false;
      const target=verify(choice);
      if(target?.isConnected){
        target.focus({preventScroll:true});
        reveal(target,true);
      }
    };
    row.ontoggle=()=>{
      if(!row.open||!root.open||!root.closest('dialog[open]'))return;
      for(const other of list.querySelectorAll('.ask-row'))if(other!==row)other.open=false;
      reveal(row);
    };
  }
  root.lastElementChild.replaceWith(list);
  root.ontoggle=()=>{
    if(root.open)reveal(root.querySelector('.ask-row[open]')||root);
  };
  root.ontoggle();
}
