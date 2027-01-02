import {configure,display,compareBuildings,hideStreetSigns,nightPreview,setNightPreview} from './display.js';

// Loaded only by an explicit request. Native controls retain arrow-key
// selection and focus returns to the invoking button, even in fullscreen.
export function showDisplay(){
  const dialog=document.createElement('dialog');
  dialog.className='island-display';
  dialog.setAttribute('aria-labelledby','display-title');
  dialog.innerHTML=`<style>
    .island-display{box-sizing:border-box;padding:0;border:1px solid #aec9bc;border-radius:20px;
      width:min(420px,100% - 18px);max-height:calc(100svh - 22px);margin:auto;overscroll-behavior:contain;
      box-shadow:0 16px 62px #08171345;background:#fbfaf2;color:#143b35;font:500 16px/1.4 system-ui}
    .island-display::backdrop{background:#031d23a1}
    .island-display header{position:sticky;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;
      color:white;background:#153e38;padding:12px 16px;z-index:1}
    .island-display h2{font-size:1.22rem;margin:0;letter-spacing:.04em}
    .island-display button{font:700 15px system-ui;background:#faf8ed;color:#153e38;border-radius:10px;padding:0 14px;border:0;min-height:44px}
    .island-display form{padding:14px}
    .island-display fieldset{border:0;min-width:0;padding:0;margin:0 0 12px}
    .island-display legend{font-size:.84rem;letter-spacing:.1em;color:#41665b}
    .island-display label{display:flex;align-items:center;gap:12px;min-height:48px;
      border-top:1px solid #d0dcd6;font-weight:700;padding:4px 10px;cursor:pointer}
    .island-display fieldset label{border:1px solid #c9d5cd;padding:10px;border-radius:11px;background:#fffefa;margin-top:6px}
    .island-display fieldset label:has(:checked){border-color:#187567;background:#e5f2e8;box-shadow:inset 0 0 0 1px #187567}
    .island-display input{flex:none;width:21px;height:21px;accent-color:#156258;margin:0}
    .island-display small,.island-display p{display:block;font-size:.855rem;color:#49635a;font-weight:500;line-height:1.45;margin-top:2px}
    .island-display p{margin:8px 8px 0}
    @media (max-height:620px){
      .island-display header{padding:6px 12px}
      .island-display fieldset{margin-bottom:4px}
      .island-display fieldset label{padding:5px 8px;margin-top:4px}
      .island-display label{padding:3px 8px;min-height:44px}
      .island-display p{margin:4px 8px}
      .island-display small,.island-display p{font-size:13px;line-height:1.3}
    }
    @media (max-width:360px){.island-display form{padding:10px}.island-display label{gap:9px}}
  </style>
  <header><h2 id="display-title">顯示設定</h2><button type="button" autofocus>完成</button></header>
  <form>
    <fieldset><legend>畫質與耗電</legend>
      <label><input type="radio" name="mode" value="auto"><span>自動調整<small>移動不順時降低解析度，停下來看細節。</small></span></label>
      <label><input type="radio" name="mode" value="light"><span>輕量<small>持續用較低解析度，保留文字與操作。</small></span></label>
      <label><input type="radio" name="mode" value="eco"><span>省電 · 最高 30 FPS<small>使用輕量畫質，減少重畫次數。飛行與實驗仍照原速度進行。</small></span></label>
    </fieldset>
    <label><input type="checkbox" name="simple"><span>初學者模式<small>一次跟一個步驟，收起步行百分比和幀率。</small></span></label>
    <label><input type="checkbox" name="fps"><span>顯示 FPS<small>每秒更新幾次畫面。勾選會切到進階模式。</small></span></label>
    <label><input type="checkbox" name="large">放大操作介面（HUD）</label>
    <label><input type="checkbox" name="shape"><span>收起建築標示<small>漫步時隱藏浮標與街道招牌。地圖照常顯示，重新整理會復原。</small></span></label>
    <label><input type="checkbox" name="night"><span>街景試燈（示意）<small>走到消防局、警察局和商場看燈光。觀星時間不變，重新整理會復原。</small></span></label>
    <p role="status">立即套用，設定只留在這個瀏覽器。</p>
  </form>`;
  const form=dialog.querySelector('form');
  for(const input of form.elements){
    if(input.type==='radio')input.checked=input.value===display.mode;
    if(input.type==='checkbox')input.checked=input.name==='shape'?hideStreetSigns:input.name==='night'?nightPreview:display[input.name];
  }
  form.elements.fps.checked=display.fps&&!display.simple;
  form.onchange=e=>{
    const input=e.target;
    if(input.name==='night'){
      setNightPreview(input.checked);
      dialog.querySelector('p').textContent=input.checked?'已開啟街景試燈，觀星和飛行實驗照常。':'街景已恢復日光。';
      return;
    }
    if(input.name==='shape'){
      compareBuildings(input.checked);
      dialog.querySelector('p').textContent=input.checked?'已收起街道標示，室內教學仍可使用。':'建築標示已恢復。';
      dialog.querySelector('p').scrollIntoView({block:'nearest',behavior:'instant'});
      return;
    }
    const change={[input.name]:input.type==='radio'?input.value:input.checked};
    if(input.name==='fps'&&input.checked)change.simple=false;
    const saved=configure(change);
    form.elements.simple.checked=display.simple;
    form.elements.fps.checked=display.fps&&!display.simple;
    dialog.querySelector('p').textContent=saved?'已套用並儲存在此瀏覽器。':'已套用。本次離開後無法保留設定。';
  };
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.getElementById('city-scene').append(dialog);
  dialog.showModal();
}
