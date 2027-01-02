import {createWaferLine,waferSteps,waferWork,stationIdForAction} from './wafer-line-model.mjs?v=city-wafer-line-1-probe-compact-1';
import {mountWaferOverlay} from './overlay.mjs?v=city-wafer-overlay-1';
import {waferSeal} from './challenge-labels.js?v=1';
import {learned} from './learning-record.js';
const index=new Map(waferSteps.map((s,i)=>[s.id,{...s,i:i+1}]));
const additionalCards=new Map([
  ['load', ['wafer-loading', '晶圓進料']],
  ['coat', ['wafer-film-resist', '薄膜與塗膠']],
  ['etch', ['wafer-pattern-transfer', '顯影、蝕刻與剝膠']],
  ['dice', ['wafer-dicing', '晶圓切割']],
  ['pack', ['wafer-packaging', '晶片封裝']],
  ['test', ['wafer-final-test', '成品終測']],
]);
const asml='https://www.asml.com/en/company/stories/2021/semiconductor-manufacturing-process-steps';
const intel='https://www.intel.com/content/www/us/en/newsroom/tech101/manufacturing/how-silicon-die-become-chip-packages.html';
const ase='https://ase.aseglobal.com/ch/test-services/';
const rejected=phase=>['reject','electrical-reject'].includes(phase);

export function createWaferUI(onToken,openCard,walkTo,showDialog,wearingGown,shift){
  const line=createWaferLine();
  let practice,retry=0,report=null;
  const hasAccess=()=>line.snapshot().phase==='qualified'||learned(waferSeal.id);
  async function openChallenge(from){
    if(!hasAccess())return shift?.resume(nextMachine()?.i??1);
    const d=dom.panel.ownerDocument;
    const host=d.createElement('div');
    showDialog('resource',waferSeal.name,from||dom.challenge,waferSeal.source);
    d.getElementById('exhibit-body').append(host);
    host.setAttribute('role','status');
    host.textContent='準備晶圓檢查台…';
    const visible=()=>host.isConnected&&host.closest('dialog')?.open;
    try{
      const path='./wafer-yield.js?v=fab-shift-1';
      const mod=await import(retry?path+'&retry='+retry:path);
      if(!visible())return;
      host.removeAttribute('role');
      practice??=mod.newTrial(wearingGown?.());
      mod.showTrial(host,practice,()=>{
        report=mod.monitorReading(practice);
        shift?.sign(false);showStatus();visual();
      });
    }catch{
      if(!visible())return;
      retry++;
      host.textContent='檢查台未載入，原本的終測紀錄仍在。';
      const button=d.createElement('button');
      button.type='button';button.textContent='重試載入';
      button.addEventListener('click',()=>openChallenge(from));
      host.append(button);
    }
  }
  let active='',fallback=false,moving=false,dom=null,overlay=null,message='',previewOffset=-7;
  const visual=()=>{
    const p=line.snapshot();
    const station=!fallback&&active&&stationIdForAction(p.next)===active&&active!=='load'?active:p.stage;
    onToken?.(station&&p.waferId?{station,phase:p.phase,offset:p.offset,workId:p.workId,dies:p.dies,selected:p.selected,qc:report}:report?{qc:report}:null);
  };
  function nextMachine(){
    const p=line.snapshot();
    return index.get(p.phase==='qualified'?'test':stationIdForAction(p.next));
  }
  function transfer(){
    if(!dom||!walkTo)return;
    const pending=nextMachine();
    dom.travel.hidden=!!(fallback||!active||!pending||pending.id===active);
    dom.travel.setAttribute('aria-disabled',String(moving));
    dom.travel.textContent=moving?'移動中，關閉可停下':pending?'走到 '+pending.i+'・'+pending.name:'';
    dom.panel.toggleAttribute('data-transfer',!dom.travel.hidden);
  }
  const preparation=()=>!fallback&&active==='load'&&shift?shift.preparation():'';
  let lastPreparation='';
  function showStatus(regenerate=false, focusFromAction=false){
    if(!dom)return;
    const p=line.snapshot(),step=index.get(active);
    const pending=index.get(stationIdForAction(p.next));
    transfer();
    const needProbe=p.next==='probe'&&active==='inspect';
    const expectedHere=stationIdForAction(p.next)===active;
    dom.panel.dataset.waferStage=active;
    dom.panel.toggleAttribute('data-wafer-unstarted',!p.workId);
    const compact=active==='expose';
    dom.exposeNotes.hidden=!compact;
    if(regenerate){dom.exposeNotes.open=false;dom.probeNotes.open=false;}
    dom.probeNotes.hidden=active!=='inspect';
    const card=additionalCards.get(active);
    dom.stationNotes.hidden=!card;
    if(regenerate){
      dom.stationNotes.open=false;
      dom.stationTip.textContent=step?.tip||'';
      dom.stationCards.replaceChildren();
      if(card)dom.stationCards.append(dom.cardButton(...card,step.i));
    }
    // Keep the small live verdict visible; the diagram key, setup and explanation are on demand.
    dom.heading.textContent=step?'第 '+step.i+' 站｜'+step.name:'先走到一台機器前';
    dom.asset.textContent=step?step.equipment:'跟著地上的數字 1 到 8。';
    dom.caption.textContent=!p.workId?'先猜：保留對準偏差曝光，會在哪一站被攔下？':step?.tip||'從街道穿過原門。依數字前進，完成後循原門回市政街。';
    dom.kicker.textContent=fallback?'圖文示範 · 不提供 3D 步行':'晶圓學習館 · 教學產線';
    dom.line.textContent=p.workId?p.workId+'｜'+waferWork[p.phase].label:'尚未進料';
    dom.next.textContent=rejected(p.phase)?'前片已停線。下一站：1 進料；接收另一片。'
      :p.phase==='qualified'?'已完成同一顆裸晶的終測。'
      :p.next==='probe'?'第 5 站尚有電性分選；先不送切割。'
      :pending?'下一站：'+pending.i+' '+pending.name:'';
    const visibleMap=!!(p.dies.length&&(active==='inspect'||fallback&&p.stage==='inspect'));
    dom.panel.dataset.waferProbeResult=String(active==='inspect'&&visibleMap);
    lastPreparation=preparation();
    dom.main.textContent=lastPreparation|| (needProbe?'壓下探針並電性分選'
      :rejected(p.phase)&&active==='load'?'隔離舊片，接收另一片'
      :active==='dice'&&p.selected?'沿切割道分割，取 '+p.selected
      :active==='pack'&&p.selected?'把 '+p.selected+' 固定到基板並封裝'
      :active==='test'&&p.selected?'終測封裝後的 '+p.selected
      :step?.action||'');
    let status=message||(step&&p.next&&!expectedHere?'本機可看，工件要等前面的步驟完成。':'');
    if(active==='expose' && status===message && p.phase==='exposed')status='曝光完成：偏移 '+(p.offset>0?'+':'')+p.offset+' 格已寫入這片。';
    if(active==='inspect'){
      if(p.phase==='optical-pass')status='圖樣量測通過，下一步做探針分選。';
      else if(visibleMap)status=p.selected?'分選完成，只有通過的裸晶能送切割。':'沒有裸晶通過。請回進料換片。';
    }
    dom.ready.textContent=status;
    // Transfer focus while the initiating button is still enabled. Native disable can
    // otherwise blur it first, forcing a second scroll in a short in-page exhibit.
    if(focusFromAction&&!!step&&!expectedHere&&status)dom.ready.focus({preventScroll:true});
    const terminal=p.phase==='qualified',stamped=learned(waferSeal.id);
    dom.panel.toggleAttribute('data-fallback',fallback);
    dom.challenge.hidden=active!=='test'||(!terminal&&!stamped);
    dom.challenge.textContent=shift&&!fallback?'走到良率監控室':(stamped?'✓ 再玩':'開始')+waferSeal.name;
    dom.main.hidden=!step||terminal||(active==='inspect'&&visibleMap);
    dom.main.disabled=!!step&&!expectedHere;
    dom.ready.dataset.state=rejected(p.phase)?'reject':p.phase==='qualified'?'qualified':'default';
    dom.probeMap.hidden=!visibleMap;
    if(visibleMap){
      dom.pick.textContent=p.selected?'送切割：'+p.selected+'（'+p.waferId+'）':'不可送切割：沒有通過的示意裸晶';
      dom.tiles.forEach((li,i)=>{
        const d=p.dies[i], picked=d.coord===p.selected;
        li.textContent=d.coord+' '+(d.passed?'✓ 通過':'× 未通過');
        li.dataset.result=d.passed?'pass':'fail';li.dataset.selected=picked?'true':'false';
      });
    }
    dom.work.dataset.form=['die','package','qualified'].includes(p.phase)?p.phase:'wafer';
    dom.work.dataset.phase=p.phase;
    dom.work.setAttribute('aria-label',p.workId?waferWork[p.phase].label:'空載具');
    if(regenerate){
      overlay?.destroy();overlay=null;dom.align.hidden=active!=='expose';
      if(!dom.align.hidden){
        overlay=mountWaferOverlay(dom.align,{initialOffset:previewOffset,onChange:state=>{previewOffset=state.offset;}});
        // Reuse the working slider/geometry without changing the independent overlay.
        const key=dom.align.querySelector?.('.wf-key'),task=dom.align.querySelector?.('.wf-task');
        const reason=dom.align.querySelector?.('[data-wf="reason"]'),reset=dom.align.querySelector?.('[data-wf="reset"]');
        if(key&&task&&reason&&reset)dom.exposeContent.replaceChildren(task,key,reason,reset);
      }else dom.exposeContent.replaceChildren();
    }
  }
  function renderStage(still,near,inTransit=false){
    if(moving!==inTransit){
      moving=inTransit;
      if(moving){transfer();return;}
    }
    if(moving)return;
    const redirect=dom&&dom.travel===dom.panel.ownerDocument.activeElement;
    const p=line.snapshot();
    const fallbackChange=fallback!==still;
    fallback=still;const id=still?(p.phase==='qualified'?'test':stationIdForAction(p.next)||'load'):near||'';
    if(active!==id||fallbackChange){
       active=id;message=rejected(p.phase)&&active==='load'?'這次會取得新編號，不會重用量測不合格的前片。':'';
       showStatus(true);
       visual();
       if(redirect){
         const target=active==='expose'?dom.align.querySelector('input[type=range]'):!dom.challenge.hidden?dom.challenge:dom.main;
         target?.focus({preventScroll:true});
         const drawer=dom.panel.closest('#city-place-controls');
         if(drawer)drawer.scrollTop=0;
       }
    }else if(dom&&lastPreparation!==preparation())showStatus();
    else if(dom?.travel.getAttribute('aria-disabled')==='true')transfer();
  }
  function mount(host){
    unmount();
    const d=host.ownerDocument;
    const make=(tag,cls='',txt='')=>{const n=d.createElement(tag);if(cls)n.className=cls;n.textContent=txt;return n;};
    const panel=make('section','wf-line');
    panel.setAttribute('aria-label','晶圓教學流水線');
    const kicker=make('p','wf-line-kicker'), heading=make('h3','wf-line-title'), asset=make('strong','wf-line-asset'), caption=make('p','wf-line-caption');
    const row=make('div','wf-line-part'), work=make('div','wf-line-workpiece');
    work.setAttribute('role','img');
    const label=make('div'),lineText=make('p','wf-line-id'),next=make('p','wf-line-next');
    label.append(lineText,next);row.append(work,label);
    const main=make('button','wf-line-main');main.type='button';
    const challenge=make('button','wf-line-yield');
    challenge.type='button';challenge.setAttribute('aria-haspopup','dialog');
    challenge.addEventListener('click',()=>{
      if(fallback||!shift)return openChallenge();
      shift.toMonitor(openChallenge);
    });
    const travel=make('button','wf-line-walk');
    travel.type='button';travel.hidden=true;
    travel.addEventListener('click',()=>{
      if(moving||fallback)return;
      const pending=nextMachine();
      if(pending&&pending.id!==active)walkTo?.(pending.i-1);
    });
    const ready=make('p','wf-line-ready');ready.setAttribute('role','status');ready.setAttribute('aria-live','polite');ready.setAttribute('aria-atomic','true');ready.tabIndex=-1;
    const align=make('div','wf-line-align');
    const probeMap=make('section','wf-probe-map');
    probeMap.setAttribute('aria-label','晶圓電性分選示意圖');
    const tiles=Array.from({length:9},()=>make('li'));
    const grid=make('ul','wf-probe-grid');grid.append(...tiles);
    const pick=make('p','wf-probe-selection');
    probeMap.append(pick,grid);
    const cardButton=(id,label,station)=>{
      const button=make('button','wf-line-card','知識卡：'+label);
      button.type='button';
      button.setAttribute('aria-haspopup','dialog');
      button.addEventListener('click',()=>openCard(id,button,station));
      return button;
    };
    const probeNotes=make('details','wf-line-probe-notes');
    probeNotes.append(make('summary','','如何分選裸晶'),make('p','',index.get('inspect').tip),
      make('p','','每個格子是一個裸晶座標，✓ 表示通過，× 表示未通過。這是教具預設的結果，不是晶圓實測。'),
      cardButton('wafer-inspection-sorting','光學量測與電性分選',5));
    const stationNotes=make('details','wf-line-station-notes');
    const stationTip=make('p'),stationCards=make('div');
    stationNotes.append(make('summary','','本站說明與知識卡'),stationTip,stationCards);
    const notes=make('details','wf-line-notes');
    notes.append(make('summary','','教學範圍與來源'),
      make('p','','只示範一輪薄膜圖案轉移與後段組裝。真正前段重複做許多層，另含未列出的製程；分選圖是事先設定的示意結果，不代表實測、容差或良率。'));
    for(const [url,title] of [[asml,'ASML：圖案形成與切割概念'],[intel,'Intel：封裝與終測概念'],[ase,'ASE：晶圓探針與封裝後終測']]){
      const a=make('a','',title);a.href=url;const q=make('p');q.append(a);notes.append(q);
    }
    const exposeNotes=make('details','wf-line-expose-notes'),exposeContent=make('div','wf-line-expose-more');
    exposeNotes.append(make('summary','','圖例、對準說明與知識卡'),exposeContent,
      cardButton('wafer-alignment-exposure','晶圓對準與曝光',3));
    panel.append(kicker,heading,asset,caption,row,align,main,ready,challenge,travel,probeMap,exposeNotes,probeNotes,stationNotes,notes);
    host.replaceChildren(panel);
    dom={panel,kicker,heading,asset,caption,work,line:lineText,next,main,ready,challenge,travel,align,exposeNotes,exposeContent,probeMap,probeNotes,stationNotes,stationTip,stationCards,cardButton,tiles,pick};
    main.addEventListener('click',()=>{
      const p=line.snapshot();
      if(preparation())return shift.resume(1);
      const hadMainFocus=d.activeElement===main;
      const current=active==='inspect'&&p.next==='probe'?'probe':active;
      const event=line.perform(current,overlay?.getState()?.offset??previewOffset);
      message=event.reason;
      if(event.ok&&!fallback)shift?.stroke(active);
      if(current==='load'||rejected(event.state.phase))previewOffset=-7;
      if(fallback&&event.ok&&event.state.next&&event.state.phase!=='qualified'){active=stationIdForAction(event.state.next);showStatus(true,hadMainFocus);}
      else showStatus(false,hadMainFocus);
      visual();
      if(event.ok&&!fallback&&(current==='expose'||current==='inspect'||current==='probe')){
        const win=d.defaultView,drawer=panel.closest?.('#city-place-controls');
        if(win?.innerWidth<=700 && drawer?.hasAttribute('data-city-open-exhibit')){
          // Some browsers scroll the initiating button before dispatch, despite
          // preventScroll on the new status. Restore only missing machine context.
          const keepMachine=()=>{
            if(drawer.hidden||!panel.isConnected||active!==stationIdForAction(current))return;
            const viewer=drawer.parentElement?.querySelector('.viewer');
            if(!viewer)return;
            const rect=viewer.getBoundingClientRect(),needed=Math.min(rect.height,Math.floor(win.innerHeight*(win.innerHeight<=430?.24:.225)));
            if(rect.bottom<needed)win.scrollBy({top:rect.bottom-needed,behavior:'instant'});
          };
          keepMachine();
          win.requestAnimationFrame(keepMachine);
        }
      }
    });
    showStatus(true);
  }
  function unmount(){overlay?.destroy();overlay=null;dom?.panel.remove();dom=null;active='';fallback=false;moving=false;}
  function handover(opener){
    if(!report)return;
    const d=dom.panel.ownerDocument;
    showDialog('resource','交班前回想',opener,'良率監控室 · 本班第 '+practice.count+' 次');
    const host=d.getElementById('exhibit-body');
    const prompt=d.createElement('p'),verdict=d.createElement('p');
    const serial=line.snapshot().workId;
    prompt.textContent=(serial?serial+'　':'')+'剛才抽驗 '+report.tiles.length+' 顆，有幾顆合格？';
    verdict.setAttribute('role','status');verdict.textContent='用最近一次檢查的數字交班。';
    const choices=d.createElement('div');
    choices.style.cssText='display:flex;gap:.6rem;flex-wrap:wrap';
    const numbers=new Set([report.good,practice.previous?.good??report.tiles.length]);
    for(let i=1;numbers.size<3;i++)numbers.add((report.good+i)%(report.tiles.length+1));
    let signed=false;
    for(const n of [...numbers].sort((a,b)=>a-b)){
      const b=d.createElement('button');
      b.type='button';b.textContent=n+' 顆';b.dataset.fabAnswer=n;
      b.style.cssText='min-height:46px;padding:8px 14px;background:#145957;color:white;border-radius:9px;border:0;font-size:1.06rem;font-weight:bold';
      b.onclick=()=>{
        if(signed)return;
        if(n!==report.good){
          verdict.textContent='這個數字不符。想想最近一次的合格格數，或關閉後再看監控台。';
          b.setAttribute('aria-invalid','true');b.style.background='#844128';return;
        }
        signed=report.pass;
        verdict.textContent=signed?'交班完成，合格 '+n+' 顆。回更衣室歸還無塵衣，也可以走後門逛潔淨展廊。'
          :'數字正確，這次仍未達標。轉向監控台，調一個條件重測。';
        if(signed){b.style.background='#11633d';shift.sign(true);}
        verdict.dataset.outcome=signed?'signed':'retry';
      };
      choices.append(b);
    }
    host.append(prompt,choices,verdict);
  }
  return {mount,unmount,sync:renderStage,snapshot:line.snapshot,openChallenge,handover};
}
