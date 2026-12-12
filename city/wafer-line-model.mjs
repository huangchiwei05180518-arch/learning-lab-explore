// Teaching state only. A whole wafer and its selected descendant never get conflated.
import {evaluateOverlay} from './overlay.mjs?v=city-wafer-overlay-1';

export const waferSteps=Object.freeze([
 {id:'load',name:'進料',action:'接收一片晶圓',equipment:'載具與機械手',tip:'載具運送尚未加工的晶圓；機械手把同一片送到下一站。'},
 {id:'coat',name:'薄膜與塗膠',action:'沉積薄膜並塗膠',equipment:'沉積腔與旋塗台',tip:'先加需要加工的薄膜，再覆蓋感光光阻。兩層用途不同。'},
 {id:'expose',name:'對準與曝光',action:'以目前偏移曝光',equipment:'光罩、投影柱與晶圓台',tip:'移動原有對準滑桿，比較兩層是否完整對上，再決定是否曝光。'},
 {id:'etch',name:'顯影、蝕刻與剝膠',action:'轉移圖案並去除光阻',equipment:'顯影、蝕刻、剝膠三座示意腔',tip:'本模型用正光阻。顯影移除曝光區的光阻，再蝕刻露出的薄膜，最後剝掉剩餘光阻。'},
 {id:'inspect',name:'量測與電性分選',action:'量測此片晶圓',equipment:'光學量測頭、探針卡與分選圖',tip:'先量測圖樣位置；通過只代表圖樣符合教具規則，再用探針接觸晶圓上的裸晶端點，分辨電性通過與不通過。'},
 {id:'dice',name:'晶圓切割',action:'沿切割道分割，取選定裸晶',equipment:'切割道與切割機',tip:'從整片晶圓分離裸晶；接下來只帶走分選圖上已通過的那個座標。'},
 {id:'pack',name:'封裝',action:'把裸晶固定到基板並封裝',equipment:'基板與封蓋示意台',tip:'封裝保護裸晶並提供外部連接，不會改正晶圓前段的圖案。'},
 {id:'test',name:'成品終測',action:'測封裝後的工件',equipment:'有接點的測試座與訊號顯示器',tip:'晶圓量測看圖樣，這一站看封裝後的電氣連接及功能。'}
].map(Object.freeze));
const needsNew=phase=>['reject','electrical-reject'].includes(phase);
const expected=state=>needsNew(state.phase)?'load':state.phase==='optical-pass'?'probe':waferSteps[state.count]?.id??null;
export const stationIdForAction=id=>id==='probe'?'inspect':id;
export const probePositions=Object.freeze(['A1','A2','A3','B1','B2','B3','C1','C2','C3']);
const probeFixtures=[['A1','A2','B2','B3','C3'],['A2','B1','C2'],[]];
const priority=['B2','A2','B1','B3','C2','A1','A3','C1','C3'];
function probeWafer(batch){
  // Classroom sample fixtures follow the wafer ID and are independent from optical offsets.
  const set=probeFixtures[(batch-1)%probeFixtures.length];
  return {dies:probePositions.map(coord=>({coord,passed:set.includes(coord)})),selected:priority.find(coord=>set.includes(coord))??null};
}
export const waferWork=Object.freeze({
 blank:{label:'裸晶圓',shade:0x83b9c2},coated:{label:'薄膜＋光阻',shade:0xa574bc},
 exposed:{label:'已曝光的光阻',shade:0xae79bf},
 etched:{label:'圖案已轉移，光阻移除',shade:0x77aebd},
 'optical-pass':{label:'圖樣量測合格，電性待測',shade:0x74b8ac},
 probed:{label:'完成電性分選的晶圓',shade:0x6eb1a3},
 'electrical-reject':{label:'電性無合格裸晶的晶圓',shade:0xc68c85},
 reject:{label:'量測不合格的晶圓',shade:0xc68c85},
 die:{label:'裸晶',shade:0x74a5a5},package:{label:'已封裝',shade:0x42837b},
 qualified:{label:'示意終測合格',shade:0x5ca571}
});
export function createWaferLine(){
  let count=0, batch=0, phase='empty', offset=null, overlay=null, stage=null, terminal=null, dies=[],selected=null;
  const history=[];
  const snap=()=>{
    const waferId=batch?'W'+String(batch).padStart(3,'0'):null;
    return {count,batch,phase,stage,offset,overlay:overlay?{...overlay}:null,terminal,dies:dies.map(d=>({...d})),selected,waferId,workId:waferId&&count>=6?waferId+'·'+selected:waferId,next:expected({count,phase}),history:history.map(e=>({...e}))};
  };
  function perform(id,raw){
    const before=snap();
    if(id!==before.next){
      const name=before.next==='probe'?'第 5 站電性分選':waferSteps.find(s=>s.id===before.next)?.name;
      return {ok:false,reason:name?'順序不對：先到「'+name+'」。':'這片已完成終測，不會重複加工。',state:before};
    }
    const wasReject=['reject','electrical-reject'].includes(phase);
    let reason='';
    if(id==='load'){
      batch++;count=0;offset=null;overlay=null;terminal=null;dies=[];selected=null;
      phase='blank';reason=wasReject?'前片已隔離；這次接收另一片新的晶圓。':'裸晶圓已由載具進站。';
    }else if(id==='coat'){phase='coated';reason='從下到上是矽、薄膜、感光光阻。';}
    else if(id==='expose'){
      overlay=evaluateOverlay(raw);offset=overlay.offset;phase='exposed';
      reason='曝光完成，偏移 '+(offset>0?'+':'')+offset+' 格已寫入這片；圖樣要在後段才量測。';
    }else if(id==='etch'){
      phase='etched';reason='已顯影、蝕刻、剝膠：圖案留在薄膜上，光阻已移除。';
    }else if(id==='inspect'){
      phase=overlay.connectedInModel?'optical-pass':'reject';
      reason=phase==='optical-pass'?'圖樣量測通過，還不能切割；先在本機做晶圓電性分選。':'圖樣量測不合格：'+overlay.coverage+'% 重疊，未完整覆蓋；不電測、不切割，回進料取新片。';
    }else if(id==='probe'){
      ({dies,selected}=probeWafer(batch));
      phase=selected?'probed':'electrical-reject';
      reason=selected?'探針已接觸這片晶圓上的裸晶端點；把電性通過的 '+selected+' 送去切割，不帶走不通過者。':'九個示意裸晶均未通過電性分選，不切割或封裝。回進料站換新片。';
    }else if(id==='dice'){phase='die';reason='已沿切割道分割；只帶走原片電性通過的 '+selected+' 裸晶。';}
    else if(id==='pack'){phase='package';reason=selected+' 已在帶外部端點的基板上，並完成保護封裝。';}
    else if(id==='test'){
      // This nominal package is wired to a deterministic teaching fixture. No yield claim.
      terminal='connected-and-responsive';phase='qualified';
      reason='教學測試座：外部端點接通、基本功能回應；本件示意合格。';
    }
    if(id!=='probe')count++;stage=stationIdForAction(id);
    const result=snap();
    history.push({id,waferId:result.waferId,workId:result.workId,phase,accepted:!['reject','electrical-reject'].includes(phase)});
    return {ok:true,accepted:!['reject','electrical-reject'].includes(phase),reason,state:snap()};
  }
  return {snapshot:snap,perform};
}
