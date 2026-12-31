// The island guide, search results and earned passport seals share the
// same public labels. These seals are separate from the 15 nearby goals.
export const moonSeals=[
  ['moon-base','選登陸點','。'],
  ['moon-night','撐過月夜','，先完成選址再試供電。'],
  ['moon-oxygen','分水製氧','，先完成選址和供電，再分配淨水。'],
  ['moon-storm','輻射風暴','，通過分水製氧後，排定覆土與回傳紀錄的班次。'],
  ['moon-garden','月面溫室','，完成輻射風暴後，種菜撐過一個月球太陽日。']
].map(([id,name,unlock])=>({
  name,id,place:'spaceport',zone:'月球生存',source:'月面觀察站',
  instruction:'從太空中心搭電梯登艙，在太空站觀景窗選「飛向月球」。登上月面後開啟「月球生存」'+unlock
}));
export const fireSeals=[
  ['fire-intake','接報資訊交接'],['fire-orders','車水資源拼圖'],['fire-flag','風旗補給']
].map(([id,name])=>({
  name,id,place:'fire-station',zone:'消防職業體驗',source:'消防局接報桌',
  instruction:id==='fire-flag'?'在消防局接報桌完成交接與工單。看風旗向哪邊偏，選出發格和滴數，四趟內依序補滿三個桶。':'在消防局第一站選「體驗消防接報」。把通報中的地點、觀察與未知分開，再核對新版工單的遊戲點數。'
}));
export const civicSeals=[{
  name:'路口棋盤',id:'civic-crossing',place:'police-station',zone:'警察職業體驗',source:'警察局路口模型',
  instruction:'到警察局路口模型前，選「體驗路口棋盤」。看本回合哪一列有新棋子，讓三列在五回合內走完。'
},{
  name:'事故分流',id:'civic-diversion',place:'police-station',zone:'警察職業體驗',source:'警察局路口模型',
  instruction:'在警察局的路口模型完成路口棋盤。四批車棋要走兩條支線，第三批有一邊暫封。替成對的車棋預留空格。'
},{
  name:'巡邏路線',id:'civic-patrol',place:'police-station',zone:'警察職業體驗',source:'警察局路口模型',
  instruction:'在警察局路口模型過了路口棋盤、事故分流，接著選「巡邏路線」。點選小島棋盤的地標，用七步走遍四站再回局。'
}];
export const sportSeals=[{
  name:'桌球對打',id:'sport-rally',place:'sports',zone:'運動體驗',source:'體育館東廳',
  instruction:'從體育館正門選「去打桌球」，走到東廳拿拍。等球在自己這邊彈起，把球回到對面桌上三次。'
},{
  name:'滑板過門',id:'sport-carve',place:'sports',zone:'運動體驗',source:'體育館外滑板練習道',
  instruction:'從體育館正門選「滑板與跑酷」。蹬地前進，左右壓板穿過三道門，試著把滑板停進綠色區域。'
},{
  name:'擊劍步法',id:'sport-fence',place:'sports',zone:'運動體驗',source:'體育館東廳',
  instruction:'從體育館正門選「去練擊劍」，到東廳上劍道。先找到弓步能碰到的距離，再練後退和格擋後還擊。'
},{
  name:'三站投籃',id:'sport-shot',place:'sports',zone:'運動體驗',source:'體育館籃球場',
  instruction:'在體育館大廳選「去投籃」。近框、側翼、遠投各進一球，比一比球飛到籃框要多久。'
},{
  name:'跑酷落點',id:'sport-vault',place:'sports',zone:'運動體驗',source:'體育館外滑板練習道',
  instruction:'從體育館正門選「滑板與跑酷」，到練習道選「跑酷落點」。從黃區起跳、撐越軟台，再換助跑速度試遠跳。'
}];
export const coastSeals=[{
  name:'海岸換檔',id:'sport-cycle',place:'passenger-pier',zone:'運動體驗',source:'客運棧橋自行車架',
  instruction:'到客運棧橋選「去騎腳踏車」。上車後用輕檔和快檔各踩一圈，彎前減速，再騎回棧橋。'
}];
export const pilotSeals=[{
  name:'側風降落',id:'pilot-crosswind',place:'aviation-terminal',zone:'飛行體驗',source:'航空交通區民航機',
  instruction:'在航空交通區選「去開飛機」，到民航機前練習側風降落。迎著側風稍微轉動機頭，對準跑道中線，降到綠帶時抬頭。'
}];
export const skiSeal={
  name:'滑雪過旗門',id:'sport-ski',place:'ecosystem-alpine',zone:'高山運動',source:'高山模擬雪道',
  instruction:'到高山選「滑雪過旗門」。左右轉彎，穿過三道旗門，再煞車停在綠區，看看速度怎麼影響煞停距離。'
};
export const droneSeal={
  name:'無人機取景',id:'pilot-drone',place:'ecosystem-coast',zone:'海岸航拍',source:'岩岸潮間帶',
  instruction:'到岩岸潮間帶選「無人機取景」。飛到橙色圓標上方，在兩個高度各拍一張，比較視野，再飛回浮臺降落。'
};
export const driveSeal={
  name:'水箱車出庫',id:'fire-drive',place:'fire-station',zone:'消防駕駛',source:'消防局水箱車駕駛座',
  instruction:'在消防局第三站選「開水箱車」。讓後輪進綠帶再轉彎，停進街上的綠框，比一比前後輪的路徑。'
};
// Observatory card, physical plate, scope, search and passport share this ID.
// The film and its readable captions are fetched only after a card or plate press.
export const twinkleSeal={
  clip:{video:'./assets/space/star_twinkle_hybrid_v4.mp4',
    captions:'./assets/space/star_twinkle_hybrid_v4.zh-Hant.vtt'},
  name:'星星眨眼',id:'sky-twinkle',place:'observatory',zone:'星空觀測',source:'觀月台星光測量板',
  instruction:'在觀月台選「星星眨眼」。記下星光的起伏，只改大氣擾動或曝光時間，再比較同一顆星。'
};
// One record per task. The walking prompt, observer, stamp, lights and
// search all point at the same site. Only the selected desk loads its art.
export const fieldDesks=[
  {place:'camp-visitor',button:'軍營體驗',zone:'軍營體驗',source:'軍營展示區中庭',entries:[
    ['camp-day','入營第一天','在軍營體驗核對報到證、挑選防護用品，再看腳印完成節奏測驗。',['入營流程','裝備認識','體能測驗']],
    ['camp-compare','刺針與愛國者','切換熱影和接球示意，分辨哪項是剛量到的訊號，哪項是在推估未來。',['刺針','愛國者','Stinger','Patriot']],
    ['camp-command','防空陣地指揮官','在虛構的天空棋盤比對圖形與刻點。分清練習靶和假訊號，留意飛彈與曝光格。',['防空指揮官','雷達判讀']]
  ]},
  {place:'aviation-terminal',button:'看響尾蛇',zone:'航空原理展',source:'航空交通區步道口',entries:[
    ['air-sidewinder','響尾蛇','用空對空的紅外追蹤案例，比較熱點直行和蛇行時留下的兩條軌跡。',['AIM-9X','響尾蛇飛彈','蛇行機動']]
  ]},
  {place:'passenger-pier',button:'看雄風三型',zone:'港灣原理展',source:'客運棧橋候船棚',entries:[
    ['port-hf3','雄風三型','從側面觀察掠海飛行，換一種海床深度。這是臺灣研發的例子，看看飛行高度要從哪裡量。',['雄三','雄風三型飛彈','掠海飛行','HF-3']]
  ]}
].map(({place,button,zone,source,entries})=>({
  place,button,zone,seals:entries.map(([id,name,instruction,aliases])=>({id,name,place,zone,source,instruction,aliases}))
}));
// Project this mark onto its existing experiment in the shared search index.
export const waferSeal={
  id:'city-wafer-line',place:'wafer-hall',name:'晶圓良率挑戰',zone:'晶圓學習館',source:'第 8 站・成品終測',
  instruction:'在晶圓學習館完成八站產線，再調曝光時間、溫度與潔淨度，讓整批模擬晶粒達標。',
  aliases:['良率挑戰','晶圓良率'],experiment:true
};
export const recallSeal={
  id:'physics-recall',place:'physics',name:'記憶迷宮',zone:'物理實驗樓',source:'1F 出口・回想測驗',
  instruction:'從狹縫準備室帶著預測出發，到二樓比較落點，回出口答題。',
  aliases:['迷宮','回想','試點','記憶迷宮試點','實驗室記憶迷宮試點','實驗室記憶迷宮','雙縫回想',
    '記憶路線','物理樓記憶路線','物理實驗樓記憶路線','物理實驗樓記憶迷宮','記憶宮殿']
};
export const challenges=[...moonSeals,...fireSeals,...civicSeals,...sportSeals,...coastSeals,...pilotSeals,skiSeal,droneSeal,driveSeal,twinkleSeal,waferSeal,recallSeal,
  ...fieldDesks.flatMap(d=>d.seals)];
// This is a walk across three venues, not another lamp in any of them.
export const plazaSeal={
  id:'plaza-recall',place:'plaza',name:'廣場的三個記號',zone:'新手三站',source:'中央廣場・回想三站',
  instruction:'看落點、沿邊走、點亮燈。三站都完成後，憑眼前的記號回想在哪裡做過這些事。',
  aliases:['回想三站','廣場三站','主線回想']
};
export const passportSeals=[...challenges,plazaSeal];
