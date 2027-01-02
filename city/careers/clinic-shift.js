// The two fictional case sheets are fetched on demand. The island keeps
// only the current stop and the switches that are visible on the desks.
import theme from './rain-shift.css';

export function open(origin,ui,labels,close,place,desk){
  if(place!=='hospital'||!desk?.id)throw Error('Outside teaching hospital');
  const {id,hasTicket,tags:{queue,claim,red}}=desk;
  const cards={
    wait:['候診區','1 / 3','哪張號碼單可以進診間？',
      '對照候診區的叫號牌和手上的號碼。',
      [queue,'B12'],0,'叫號牌是 '+queue+'。B12 還要等一下。',
      '號碼相同，輪到你看診了。','走進門診'],
    consult:['門診','2 / 3','醫師問你哪裡不舒服。','情境卡　這兩天一走路，腳踝就會痛。',
      ['只說掛號號碼','說明何時、哪裡痛'],1,'號碼能幫忙排隊，醫師還需要知道你的感受。',
      '看診結束。印表機吐出阿禾的領藥單 '+claim+'。','去藥局'],
    pharmacy:['領藥窗口','3 / 3','哪個藥袋要再請藥師確認？',
      '你的領藥單是「阿禾 · '+claim+'」。請找出資料不符的那一袋。',
      ['阿禾 · '+claim,'小禾 · '+claim],1,'再看一次名字。號碼相同，姓名也要核對。',
      '你發現同號異名，已請藥師核對。回想一下，候診看叫號，領藥還要核對個人資料。','回醫院正門'],
    triage:['急診檢傷','1 / 3','先交接哪一位？',
      '護理師已評定。P2 先到、可等候。'+red+' 後到、需優先。',
      ['先到的 P2','需優先的 '+red],1,'門診看叫號。急診由專業人員按緊急程度分流。',
      '先交接 '+red+'。這一例由醫療團隊另外安排手術，接著到教學室。','去手術教學室'],
    theatre:['團隊確認','2 / 3','兩個代號對不上，怎麼做？',
      '手環是 '+red+'，交班單寫成 K1。這一站只演練團隊溝通。',
      ['暫停，請團隊核對','先沿用交班單'],0,'不一致就停下來，不能假設交班單一定正確。',
      '團隊已查核身分並更正單據。模擬時間推進到術後，帶著核對過的資料去病房。','去病房交班'],
    ward:['病房交班','3 / 3','還記得在上一站核對什麼嗎？',
      '你帶著交班單來到床邊。床位有時會調整。',
      ['只報床號','一起核對病人資料'],1,'床號只代表位置，不能單靠床號辨認病人。',
      '交班完成。檢傷台決定先後，手術室要全隊確認，病房再核對當事人。','走出急診']
  };
  const card=cards[id],started=!!card&&(id!=='wait'||hasTicket);
  const title=started?card[0]:id==='urgent'?'急診入口':'教學醫院';
  let signed=desk.signed,miss=false;
  const view=ui.room({id:'clinic-shift',title,theme,mark:'',origin,act,closeLabel:'回現場',stop:close});
  const {dialog}=view,btn=ui.button;
  // Keep all routes visible on a narrow screen without shrinking tap areas.
  if(desk.model)view.q('footer').style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr))';
  dialog.querySelector('div').style.height='auto';
  dialog.style.cssText='position:fixed;inset:auto 0 max(10px,env(safe-area-inset-bottom,0px));margin:0 auto;width:min(442px,96vw);height:fit-content;max-height:calc(100dvh - 18px);overflow:auto;padding:0;border:1px solid #548883;border-radius:16px;box-shadow:0 12px 40px #061b216b;background:#0d3034';
  dialog.querySelector('style').textContent+='#clinic-shift::backdrop{background:#06182320}@media(max-height:510px) and (min-width:660px){#clinic-shift{inset:0 0 0 auto!important;margin:auto 10px auto auto!important;width:min(41vw,400px)!important}}';
  function draw(){
    let page=id,body,actions,step='';
    const main=(key,title)=>btn(key,title,'class="gold"');
    if(!started){
      body='<h3>'+(id==='wait'?'先回櫃台拿號碼單':id==='urgent'?'從檢傷台接班':'這次從哪裡開始？')+'</h3>'+
        (desk.education?'<p class="sub">門診和急診是練習案例。衛教操作區有髖關節、脊柱、眼睛和人體模型。</p>':
          '<p class="sub">兩個獨立的虛構案例。只練習流程與核對。</p>');
      actions=(id==='urgent'?'':main('visit',hasTicket?'繼續候診':'門診掛號'))+
        (id==='wait'?'':btn('handoff','急診交班'))+(desk.education?btn('education','衛教操作'):'')+
        (desk.model?btn('model','到人體模型'):'');
    }else{
      const [,index,prompt,detail,choices,,hint,result,destination]=card;
      step=index;
      if(signed){
        page='done';
        body='<h3>核對完成</h3><p>'+result+'</p>';
        actions=main('next',destination);
      }else{
        body='<h3>'+prompt+'</h3><p>'+detail+'</p>'+
          (miss?'<p class="hint" role="status">'+hint+'</p>':'')+
          '<div class="pair">'+choices.map((label,i)=>btn('pick',label,'data-value="'+i+'"')).join('')+'</div>';
        actions=btn('leave','結束這次練習');
      }
    }
    view.draw({page,body,actions,step});
  }
  function act(key,value){
    if(key==='pick'){
      miss=Number(value)!==card[5];
      if(!miss){signed=true;desk.confirm();}
      draw();return;
    }
    if(key==='leave'){desk.leave();view.dispose();return;}
    view.dispose();
    if(key==='education'||key==='model')desk[key]();
    else if(key==='next')desk.next();
    else desk.start(key);
  }
  draw();
  return view;
}
