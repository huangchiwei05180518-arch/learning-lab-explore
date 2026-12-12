export const walks = {
  slope: {
    stops:['坡巷與階梯入口','半途','路線上端'],
    routePrompt:'先選一條路，再從原路退回比較另一條。'
  },
  observatory: {
    stops:['觀景平台','一樓入口','樓梯','二樓圓頂'],
    routePrompt:'走到圓頂，把開口轉向標出的教學星位。'
  },
  house: {
    stops:['老屋前庭','青島玖柒入口','共用展間'],
    routePrompt:'走進同一展間，切換兩種展覽配置。'
  },
  hospital: {
    stops:['臺中試乘月台','臺北下車處','站前步道'],
    routePrompt:'先試乘到臺北，再選擇一條教學路線。'
  }
};

export function createWalk(place, setTask, renderView) {
  const type = place.route;
  const {stops, routePrompt} = walks[type];
  let position = 0, angle = 0, branch = '', opened = false, oxygen = false, layout = '';
  let done = new Set();
  const act = (label, change, extra = {}) => ({label, ...extra, run:()=>{change();render(true);}});
  const next = (label='前往下一站') => act(label,()=>{position++;},{primary:true});
  const back = (label='原路退一步') => act(label,()=>{position--;});
  const select = (id,label) => act(label,()=>{branch=id;position++;},{primary:true});

  function slope() {
    const label = branch==='lane'?'坡巷':'階梯';
    if (position===0) return {
      name:stops[0],
      detail:'先看等高線，再依序試走坡巷與階梯。',
      controls:[select('lane','走坡巷'),select('stairs','走階梯')],
      answer:done.size===2?'兩條路都走完了。相同水平距離內，階梯線的高差較大。':''
    };
    if (position===1) return {
      name:label+'・'+stops[1], detail:'沿同一條路繼續往前。',
      controls:[back('退回入口'),act('走到上端',()=>{position++;done.add(branch);},{primary:true})]
    };
    return {
      name:label+'・'+stops[2],
      detail:'教學剖面以相同水平前進距離比較高差。',
      controls:[back()],
      answer:branch==='lane'?'這一段比較平，示意坡度為 0%。':'這一段高差較大，示意坡度為 50%。兩個數值是教具設定。'
    };
  }

  function observatory() {
    if (position<stops.length-1) return {
      name:stops[position], detail:'從觀景平台經一樓和樓梯走到圓頂。',
      controls:position?[back(),next()]:[next('走到一樓入口')],
      answer:done.size&&position===0?'已對準星位並回到觀景平台。':''
    };
    return {
      name:stops[position], detail:'教學星位 45°。圓頂開口 '+angle+'°。',
      controls:[
        act('開口向左轉 45°',()=>{angle-=45;},{disabled:angle<=-90}),
        act('開口向右轉 45°',()=>{angle+=45;if(angle===45)done.add('star');},{disabled:angle>=90}),
        back('走回樓梯')
      ],
      answer:angle===45?'開口與星位對齊，可以從開口看見星位。':'比較開口方向和圖上的固定星位。'
    };
  }

  function house() {
    if (position<stops.length-1) return {
      name:stops[position],detail:'沿前庭和原入口進入展間。',
      controls:position?[back(),next('進入展間')]:[next('走到老屋門口')],
      answer:done.size===2&&position===0?'已比較兩種展覽配置，並從原門回到前庭。':''
    };
    return {
      name:stops[position],detail:'同一間房，切換看兩種展覽的陳列。',
      controls:[
        act('看軍歌館',()=>{layout='songs';done.add(layout);},{selected:layout==='songs'}),
        act('看故事空間',()=>{layout='story';done.add(layout);},{selected:layout==='story'}),
        back('由原門退出')
      ],
      answer:layout==='songs'?'沿牆陳列曲譜，中央留通行空間。':layout==='story'?'中央放口述紀錄桌和面對面的座位，便於對談。':''
    };
  }

  function hospital() {
    if (position===0) return {name:stops[0],detail:'虛構跨城教學路線。從臺中搭車抵達臺北下車處。',
      controls:[next('搭車到臺北')],answer:done.has('train')?'已搭車回到臺中。':''};
    if (position===1) return {name:stops[1],detail:'從下車處走向站前，回程也從此處搭車。',
      controls:[next('走到站前'),act('搭車回臺中',()=>{position--;done.add('train');})]};
    if (position===2) return {name:stops[2],detail:'兩條步道分別通往戶外肺循環教具和紅磚教學館。',
      controls:[select('outdoor','走向戶外觀察點'),select('indoor','走向教學館外廊'),back('回到下車處')]};
    const changeFlow = act('切換血流',()=>{oxygen=!oxygen;},{primary:true});
    const flow = oxygen?'肺 → 左心：血液在肺交換氣體後回流。':'右心 → 肺：血液由右心送往肺。';
    if (branch==='outdoor') return {name:'戶外肺循環觀察點',detail:'按「切換血流」比較進肺和離肺兩段。',
      controls:[changeFlow,back('走回站前')],answer:flow};
    if (position===3) return {name:'教學館外廊',detail:'沿外廊走到參考舊醫院外觀的虛構教學館。',
      controls:[next('走到紅磚門廊'),back('走回站前')]};
    if (position===4) return {name:'紅磚門廊',detail:opened?'示意門已開，可以沿門廊進入。':'教學館示意門目前關閉。',
      controls:[opened?next('走進門廳'):act('推開示意門',()=>{opened=true;},{primary:true}),back('原路回外廊')]};
    if (position===5) return {name:'門廳',detail:'心肺教具位於同一座示意館內。',
      controls:[next('走到心肺展室'),back('由原門退出')]};
    return {name:'心肺展室',detail:'比較進肺和離肺兩段，退出時沿原門回到下車處。',
      controls:[changeFlow,back('走回門廳')],answer:flow};
  }

  const station = {slope,observatory,house,hospital}[type];
  function render(fromAction = false) {
    const current = station();
    const detail = current.name+'｜'+current.detail+'（教學示意）';
    renderView({route:type,position,branch,angle,layout,opened,oxygen,detail});
    setTask(current.name, current.controls, position===0?routePrompt:current.detail, current.answer, fromAction);
  }
  render();
}
