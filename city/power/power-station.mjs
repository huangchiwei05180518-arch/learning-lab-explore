import { stationState } from './power-model.mjs';
export function mountPowerStation(root){
  if(!root || root.dataset.mounted==='true')return;
  const nodes=[...root.querySelectorAll('[data-power-stage]')];
  const button=root.querySelector('[data-power-next]');
  const status=root.querySelector('[data-power-status]');
  if(nodes.length!==stationState(0).count || !button || !status)return;
  const stepLabel=root.querySelector('[data-power-step]');
  const title=root.querySelector('[data-power-title]');
  const body=root.querySelector('[data-power-body]');
  let index=0;
  function render(){
    const s=stationState(index);
    nodes.forEach((node,n)=>{
      node.classList.toggle('power-done',n<index);
      if(n===index)node.setAttribute('aria-current','step');else node.removeAttribute('aria-current');
    });
    if(root.dataset.stage===s.stage.id)return;
    root.dataset.stage=s.stage.id;
    stepLabel.textContent=`第 ${index+1} 站，共 ${s.count} 站 · ${s.stage.label}`;
    title.textContent=s.stage.caption;
    body.textContent=s.stage.body;
    button.textContent=s.action;
  }
  button.addEventListener('click',()=>{index=stationState(index).next;render();});
  root.dataset.mounted='true';
  render();
  button.hidden=false;
}
document.querySelectorAll('[data-power-station]').forEach(mountPowerStation);
