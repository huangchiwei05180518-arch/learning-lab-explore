(()=>{
'use strict';
const root=document.getElementById("digestion-diagram");
if(!root)return;
const steps={
    push:{label:'食道・只是移動',nodes:['mouth','esophagus'],text:'口腔咀嚼、唾液開始分解澱粉；食道以蠕動推進：後方收縮、前方放鬆，把食團送到胃。食道不是主要消化位置。'},
    mix:{label:'胃・讓食物變成食糜',nodes:['stomach'],text:'胃攪拌食物，胃酸和酵素開始處理蛋白質，食糜分批進十二指腸。'},
    absorb:{label:'小腸・消化與吸收',nodes:['duodenum','secretions','small','absorption'],text:'膽囊送膽汁、胰臟送胰液入十二指腸。膽汁助脂肪分散，不是酵素；胰液有酵素。消化後的葡萄糖穿過小腸上皮進微血管。'},
    water:{label:'大腸・回收剩餘水分',nodes:['large','exit'],text:'小腸已吸收大部分養分，也吸收水；大腸再回收部分水與鹽，剩餘內容物經直腸、肛門排出。'}
  };
  const controls=root.querySelector('[data-digest-controls]');
  const label=root.querySelector('#digest-step-label'),text=root.querySelector('#digest-step-text');
  const buttons=[...root.querySelectorAll('[data-digest-step]')];
  const nodes=[...root.querySelectorAll('[data-digest-node]')];
  let selected=null;
  function select(key){
    if(!Object.hasOwn(steps,key))return;
    const step=steps[key];selected=key;
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.digestStep===selected)));
    nodes.forEach(node=>node.classList.toggle('active',step.nodes.includes(node.dataset.digestNode)));
    label.textContent=step.label;text.textContent=step.text;
  }
  buttons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.digestStep)));
  controls.hidden=false;
  function fromLink(){
    const target=buttons.find(button=>button.id&&'#'+button.id===location.hash);
    if(target)select(target.dataset.digestStep);
  }
  addEventListener('hashchange',fromLink);
  fromLink();
})();
