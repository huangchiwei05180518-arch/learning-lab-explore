import {biaCard,biaScenarios,biaSource} from './body-composition-data.mjs';

export function renderBodyComposition(target){
  const el=(tag,text,parent=target)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    parent.append(node);return node;
  };
  target.append(document.createElement('div'));
  const root=target.lastElementChild;
  root.className='bia-experiment';
  el('p','同一個人，為什麼喝水前後量出的體脂可能不同？切換兩次測量，比較儀器讀值和體脂估算。',root);
  const controls=el('div','',root);
  controls.className='bia-controls';
  controls.setAttribute('role','group');controls.setAttribute('aria-label','選擇測量狀態');
  const status=el('div','',root);
  status.className='bia-reading';status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  const measures=el('dl','',status);
  const readouts=[['體重讀值','公斤'],['體脂估值','%']].map(([label,unit])=>{
    const item=el('div','',measures);el('dt',label,item);
    const value=el('dd','',item);
    return {value,unit};
  });
  const result=el('p','',status);
  const buttons=biaScenarios.map((s,i)=>{
    const button=el('button',s.name,controls);
    button.type='button';button.onclick=()=>select(i);
    return button;
  });
  function select(i){
    const s=biaScenarios[i];
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
    [s.weight,s.estimate].forEach((v,j)=>{const {value,unit}=readouts[j];value.textContent=v.toFixed(1)+(unit==='%'?'%':' '+unit);});
    result.textContent=s.note;
  }
  select(0);
  const why=el('details','',root);
  el('summary','原理｜生物電阻抗（BIA）',why);
  el('p','儀器用手腳的電極送入微弱交流電，量身體對電流的阻礙。含較多水分和電解質的組織通常較容易導電；儀器把讀值和體重等資料帶入模型，才估出身體水分、去脂體重與脂肪。',why);
  const link=el('a','看「生物電阻抗（BIA）」詞卡',why);
  link.href=biaCard;
  el('p','以上數值是教學示意，不是儀器公式或個人檢測。實際變化的方向和大小會受儀器、姿勢與測量狀態影響；比較時，用同一台、在相近條件下看趨勢。',root).className='bia-note';
  const source=el('a','參考：喝水與站姿如何影響生物電阻抗讀值',root);
  source.href=biaSource;source.target='_blank';source.rel='noopener noreferrer';source.className='bia-source';
}
