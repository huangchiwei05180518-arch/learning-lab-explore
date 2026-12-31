// Fictional badge and a finger game. Never apply these values to a person.
export const issues=[
  {name:'報到',prompt:'兩欄都吻合的是哪一張？',hint:'看看報到單上的隊名和號碼。',
   items:['海隊 17','松隊 17','松隊 71'],correct:1,
   reasons:['號碼對了，隊名是海隊。','隊名和號碼都相符，可以領裝備了。','隊名對了，17 和 71 對調了。']},
  {name:'領裝備',prompt:'天快黑了，哪一件讓人更容易看見你？',hint:'挑一件會把光反射回去的裝備。',
   items:['防噪耳罩','水壺','反光背心'],correct:2,
   reasons:['耳罩能保護聽力，卻不會讓人更容易看見你。','水壺可以補水。再找找會反光的裝備。','背心上的反光條能讓照來的光返回，增加辨識度。']},
  {name:'認識用途',prompt:'隔壁機具很吵，哪一件專門保護聽力？',hint:'找能蓋住耳朵的用品。現場還要由專人確認防護是否足夠。',
   items:['防噪耳罩','水壺','反光背心'],correct:0,
   reasons:['耳罩蓋住雙耳，能減少傳入的噪音。','水壺能補水，不能降低噪音。','反光條是給眼睛看的。換一件保護耳朵的用品。']}
];
export const feet=['左','右','左','右'];
export const lane=[.31,.69];
export const inBand=pos=>Number.isFinite(pos)&&pos>=lane[0]&&pos<=lane[1];
export function enlist(){
  return {index:0,chances:3,hits:0,attempts:0,stage:'issue',message:'',mode:''};
}
function miss(state,why){
  state.message=why;
  state.chances--;
  if(!state.chances)state.stage='failed';
}
export function badge(state,choice){
  if(state.stage!=='issue')return;
  const step=issues[state.index];
  if(!step.reasons[choice])return;
  if(choice!==step.correct)return miss(state,step.reasons[choice]);
  state.message=step.reasons[choice];
  state.stage='issued';
}
export function advance(state){
  if(state.stage!=='issued')return;
  state.index++;
  state.stage=state.index<issues.length?'issue':'pace';
  state.message='';
}
export function cadence(state,mode){
  if(state.stage!=='pace'||!['steady','slow','steps'].includes(mode))return;
  state.mode=mode;
  state.message='';
}
export function step(state,foot,pos){
  if(state.stage!=='pace'||!state.mode||!feet.includes(foot))return;
  state.attempts++;
  if(feet[state.hits]!==foot)return miss(state,'這一步要按'+feet[state.hits]+'腳。跟著高亮的腳印再試。');
  if(!inBand(pos))return miss(state,'腳選對了，游標還在亮帶外。等它走回中央。');
  state.hits++;
  state.message='踩中了。換'+feet[state.hits]+'腳。';
  if(state.hits===feet.length){
    state.stage='passed';
    state.message='四步都踩中了。你跟上了節拍。';
  }
}
export function retry(state){
  if(state.stage!=='failed')return;
  // Replay the missed station, preserving the completed check-in and kit.
  state.stage=state.index<issues.length?'issue':'pace';
  state.chances=3;
  state.attempts=state.hits=0;
  state.message='';
  state.mode='';
}
