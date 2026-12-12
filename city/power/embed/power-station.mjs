import { stages, stationState } from './power-model.mjs';

const mounted = new WeakMap();

/** Progressive enhancement of one complete exhibit fragment. Returns null if invalid. */
export function mountPowerStation(root) {
  if (!root?.hasAttribute?.('data-kc-power-station')) return null;
  if (mounted.has(root)) return mounted.get(root);
  const find=selector=>root.querySelector(selector);
  const nodes=[...root.querySelectorAll('[data-power-stage]')];
  const button=find('[data-power-next]');
  const stepLabel=find('[data-power-step]');
  const title=find('[data-power-title]');
  const body=find('[data-power-body]');
  const enhanced=find('[data-power-enhanced]');
  const transcript=find('[data-power-transcript]');
  if (!button || !stepLabel || !title || !body || !enhanced || !transcript ||
      nodes.length!==stages.length || nodes.some((node,i)=>node.dataset.powerStage!==stages[i].id)) return null;

  let index=0;
  const render=()=>{
    const s=stationState(index);
    root.dataset.stage=s.stage.id;
    nodes.forEach((node,i)=>{
      node.classList.toggle('power-done',i<index);
      if (i===index) node.setAttribute('aria-current','step');
      else node.removeAttribute('aria-current');
    });
    stepLabel.textContent=`第 ${index+1} 站，共 ${s.count} 站 · ${s.stage.label}`;
    title.textContent=s.stage.caption;
    body.textContent=s.stage.body;
    button.textContent=s.action;
  };
  const advance=()=>{
    index=stationState(index).next;
    render();
  };
  const handle=Object.freeze({
    destroy(){
      if(mounted.get(root)!==handle) return;
      button.removeEventListener('click',advance);
      nodes.forEach(node=>{
        node.classList.remove('power-done');
        node.removeAttribute('aria-current');
      });
      delete root.dataset.stage;
      enhanced.hidden=true;
      transcript.hidden=false;
      mounted.delete(root);
    },
  });

  render();
  button.addEventListener('click',advance);
  mounted.set(root,handle);
  transcript.hidden=true;
  enhanced.hidden=false;
  return handle;
}
