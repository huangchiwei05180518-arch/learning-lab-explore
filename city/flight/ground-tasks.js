import {coast,cloud,tracking,echo,sight,liftoff,supports} from './ground-physics.js';

const grc='https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/';
const nasa='https://science.nasa.gov/earth/';

// Readings, hypotheses and units stay together. Device IDs are the
// existing equipment IDs. There are three desks at the first waypoint.
export const operations={
  weather:{
    name:'氣象台',defaults:{wind:10,wait:45},
    question:'等候結束時，雲會在哪裡？',help:'雲寬 400 公尺，中心在發射場西邊 1 公里。風向東吹。',
    picks:['還在西邊','遮住上空','已到東邊'],run:'預報雲位',
    inputs:[['wind','向東風速',0,20,1,'m/s'],['wait','等候時間',0,120,5,'s']],
    read(v){
      const {offset,answer}=cloud(v);
      const where=offset===0?'正上方':(offset<0?'以西':'以東')+Math.abs(offset)+' m';
      return {answer,setup:v.wind+' m/s · 等 '+v.wait+' 秒',summary:'雲中心在發射場'+where,
        why:'風速乘時間就是移動距離。只要雲中心離發射場不超過 200 公尺，雲就還遮在上方。',
        meter:[offset+1200,1200,2800,'雲中心','發射場',200]};
    },
    tip:'這片雲的速度、寬度都固定，現實中的雲還會形成或消散。這次只預報雲位，不能用來決定是否發射。',
    source:[nasa+'clouds/','NASA 雲的形成']
  },
  missionBoard:{
    name:'航線台',defaults:{cutoff:60,up:900},
    question:'引擎關閉後，火箭最高能到哪裡？',help:'比較卡門線 100 公里和本站高度 400 公里。',
    picks:['不到 100','100 至未滿 400','至少 400'],run:'推算高度',
    inputs:[['cutoff','關機高度',10,200,10,'km'],['up','關機時向上速度',0,2600,100,'m/s']],
    read(v){
      const {peak,answer}=coast(v);
      return {answer,setup:v.cutoff+' km · ↑ '+v.up+' m/s',summary:'最高 '+peak.toFixed(1)+' km',
        why:'關機後仍會靠原有速度上升，直到速度降到零。就算夠高，沒有向前的速度也會落回來。',
        meter:[peak,400,560,'最高點','太空站',0,100]};
    },
    tip:'只看垂直方向。假設重力加速度固定為 9.8 m/s²，忽略空氣阻力。把初速平方除以兩倍重力加速度，就是關機後再上升的公尺數。',
    source:[grc+'ballistic-flight-equations/','NASA 垂直拋射']
  },
  tracking:{
    name:'追蹤台',defaults:{height:400,speed:7.5},
    question:'和同高度的圓軌道相比，水平速度如何？',help:'向上爬升和沿地球表面向前飛，是兩個方向。先忽略空氣阻力，這並非實際入軌。',
    picks:['偏慢','表上相同','偏快'],run:'比對速度',
    inputs:[['height','飛行高度',200,1000,50,'km'],['speed','水平速度',6,9,.01,'km/s',2,10]],
    read(v){
      const {circular,answer}=tracking(v);
      return {answer,setup:Number(v.height.toFixed(1))+' km · → '+v.speed.toFixed(2)+' km/s',summary:'圓軌道需 '+circular.toFixed(2)+' km/s',
        why:'重力讓飛船轉彎。在同一高度，水平速度偏慢會往圓內落，偏快則會向圓外偏。',
        meter:[v.speed-6,circular-6,3,'水平','圓軌道']};
    },
    tip:'假設只有地球重力，飛船當下沒有上下移動。地球引力常數 GM 約 398600 km³/s²，除以地心距離再開平方根。兩個速度都顯示到小數後兩位。',
    source:['https://ssd.jpl.nasa.gov/astro_par.html','JPL 天體常數']
  },
  crewSeal:{
    name:'太空衣架 · 通話檢查',defaults:{distance:384400,limit:2},
    question:'在期限內，耳機能收到回音嗎？',help:'地面收到就立刻回傳。要等訊號來回兩趟。',
    picks:['還在路上','能收到'],run:'發送測試',
    inputs:[['distance','單程距離',[[400,'400 km'],[10000,'10,000 km'],[384400,'384,400 km']]],
      ['limit','等候上限',.1,3.5,.1,'s',1]],
    read(v){
      const {one,round,answer}=echo(v);
      const time=n=>n<.01?(n*1000).toFixed(2)+' ms':n.toFixed(3)+' s';
      return {answer,setup:v.distance+' km · 等 '+v.limit.toFixed(1)+' s',summary:'單程 '+time(one)+'，來回 '+time(round),
        why:'電波以光速傳遞。即使設備沒有故障，距離越遠，等回覆的時間也越久。',
        meter:[round,v.limit,3.5,'來回','等候上限']};
    },
    tip:'以光速每秒 299,792.458 公里計算，兩端相對靜止、互相看得見，忽略處理時間。400 公里是太空站在正上方的例子，384,400 公里用地月平均距離示意。',
    source:['https://www.nasa.gov/communicating-with-missions/','NASA 太空通訊']
  },
  crewWindow:{
    name:'返回艙剖面 · 舷窗',defaults:{height:400,goal:2400},
    question:'從舷窗望出去，看得到遠方海面嗎？',help:'選一個離正下方有段距離的海面目標。黃點是目標。',
    picks:['被地球擋住','在視線內'],run:'看地平線',
    inputs:[['height','觀測高度',100,600,50,'km'],['goal','沿海面到目標',0,3000,100,'km']],
    read(v){
      const {distance,degrees,answer}=sight(v);
      return {answer,setup:v.height+' km · 目標 '+v.goal+' km',summary:'沿地表到地平線 '+distance.toFixed(0)+' km',
        why:'地球表面向下彎，超過切線接觸點就看不見。提高舷窗，地平線會退到更遠的地方。',
        angle:degrees*Math.PI/180,bearing:v.goal/6371};
    },
    tip:'假設地球是半徑 6,371 公里的球，忽略大氣折射、地形與舷窗邊框。停靠後到觀景艙，可以拍兩張照片比對。',
    source:[nasa+'facts/','NASA 地球資料']
  },
  studyThrust:{
    name:'發射場 · 推力計',defaults:{mass:500,thrust:4900},
    question:'火箭能從發射台升起來嗎？',help:'火箭從靜止開始。比較向上的推力和向下的重力。',
    picks:['推力較小','剛好抵消','能升起'],run:'測試推力',
    inputs:[['mass','起飛總質量',200,800,10,'t'],['thrust','向上推力',0,10000,100,'kN']],
    read(v){
      const {weight,accel,answer}=liftoff(v);
      return {answer,setup:v.mass+' t · '+v.thrust+' kN',summary:'重力 '+weight.toFixed(0)+' kN，起步加速度 '+accel.toFixed(2)+' m/s²',
        why:'推力要大於重力才會向上加速。推力不足時，發射台會托住火箭。',
        meter:[v.thrust,weight,10000,'推力','重力']};
    },
    tip:'只計算離台瞬間。每噸受重力約 9.8 千牛頓，向上的淨力除以質量得到加速度。假設沒有固定扣、忽略阻力。',
    source:[grc+'thrust-to-weight-ratio/','NASA 推重比']
  },
  recovery:{
    name:'回收腳 · 側風台',defaults:{wind:20,lean:8},
    question:'回收腳能撐住向右傾的模型嗎？',help:'右腳離中心 3 公尺。風也往右吹。',
    picks:['還能支撐','到了傾倒邊界或更遠'],run:'檢查支撐',
    inputs:[['wind','向右風速',0,40,1,'m/s'],['lean','向右傾角',0,25,1,'°']],
    read(v){
      const {arm,push,answer,offset}=supports(v);
      return {answer,setup:v.wind+' m/s · 傾斜 '+v.lean+'°',summary:'風力 '+push.toFixed(2)+' kN，合力落點偏右 '+arm.toFixed(3)+' m',
        why:'側風和傾斜都讓合力落點往右移。移到右腳時，左腳剛好不再受力。',
        offset,arm};
    },
    tip:'靜態教具重 100 kN，重心和風力作用點高 9 m，腳不滑動。空氣密度 1.2 kg/m³，阻力係數 1，迎風面積 50 m²。風力和風速平方成正比。用風力乘高度再除以重量，得到合力落點比重心多偏的距離。這些是教具設定。',
    source:[grc+'drag-equation/','NASA 阻力公式']
  }
};
