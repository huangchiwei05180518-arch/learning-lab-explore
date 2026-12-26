// Voluntary, single-page assignments. These describe a desired outcome,
// never how to calculate it. A bench still owns its question and reading.
const signals=[
  [
    ['weather',1,'露天放映前','讓雲遮住發射場上空','放映隊想拍一段雲影。調整風速或等待時間，讓雲經過鏡頭。'],
    ['crewSeal',1,'遠方的回音','在等候時間內收到回音','島上電台想連線。調整距離或等候上限，讓回覆趕得上。'],
    ['crewWindow',1,'尋找海面目標','從舷窗看見海面目標','觀測組想看海。調整高度或目標距離，讓目標出現在地平線內。']
  ],[
    ['hatch',1,'對接時刻','讓艙蓋兩邊的推力平衡','兩艙的模型已靠攏。試著調整飛船氣壓，讓艙蓋兩側推力相等。'],
    ['air',1,'來了一組訪客','讓處理量剛好等於呼出量','觀景艙正在試排參觀人數。調整人數或機器容量，讓一天的量剛好平衡。'],
    ['power',2,'儲備下一段電力','讓太陽能板有餘電可充電','太空站即將進入地影。調整板面角度或用電，試著留下一點電。']
  ]
].map((list,zone)=>list.map(([id,target,title,aim,story])=>({zone,id,target,title,aim,story})));

export function createErrands(){
  const index=[0,0],listeners=new Set();
  let active=null,last=null;
  const update=()=>{for(const fn of listeners)fn(active);};
  return {
    get active(){return active;},
    get last(){return last;},
    offer(zone){return active?.job||signals[zone][index[zone]];},
    begin(zone){
      if(active)return;
      active={job:this.offer(zone),rest:false,reading:null};
      update();
    },
    submit(id,choice,correct,reading){
      if(!active||active.rest||active.job.id!==id||choice==null)return;
      active.reading=reading;
      active.rest=correct&&choice===active.job.target;
      active.note=active.rest?'委託達成':correct?'預測準了，再調到目標':'這次沒猜中，再試一次';
      update();
    },
    finish(shelter=false){
      if(!active||(shelter&&!active.rest))return;
      const {job,rest}=active;
      if(rest){
        index[job.zone]=(index[job.zone]+1)%signals[job.zone].length;
        last={title:job.title,shelter};
      }
      active=null;update();
    },
    listen(fn){listeners.add(fn);fn(active);return ()=>listeners.delete(fn);}
  };
}
export const errands=createErrands();
globalThis.addEventListener?.('island-rest',()=>errands.finish(true));
