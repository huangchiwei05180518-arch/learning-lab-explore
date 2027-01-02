// Compile fixed examples from the island. No simulation runs in the portable viewer.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {prepare,observe,windows} from '../../../../city/marker-bench.js';
import {inspect} from '../../../../city/wafer-yield.js';
import {air,sample} from '../../../../city/scintillation.js';
import {dropTest} from '../../../../city/flight/station-physics.js';

function electrons(){
  // Reuse the detector's real sampler, only substituting a reproducible random stream.
  const seed=8292;
  let state=seed;
  const env={window:{},document:{querySelector:()=>null},
    Math:Object.assign(Object.create(Math),{random:()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/2**32})};
  runInNewContext(readFileSync(new URL('../../../../quantum.js',import.meta.url),'utf8'),env,{timeout:1000});
  const s=env.window.quantumDoubleSlitLab.createSession();
  s.fillAllTo(400);
  // Horizontal positions only. At the two endpoints of the control the shuffle
  // and vertical display jitter in prepare() cannot change membership or x.
  const bank=prepare(s);
  const hist=pts=>{
    const bins=Array(50).fill(0);
    for(const [x]of pts)bins[Math.floor(50*x)]++;
    assert.equal(bins.reduce((a,b)=>a+b),400);
    return bins;
  };
  const count=bins=>bins.reduce((n,v,i)=>n+(windows.some(([l,h])=>i>=Math.round(50*l)&&i<Math.round(50*h))?v:0),0);
  const shot=({mode})=>{
    const plot=hist(s.experiments[mode].hits);
    return {plot,value:count(plot),detail:'累積 400 點'};
  };
  function marks({rate}){
    assert.ok(rate===0||rate===100);
    const hit=observe(bank,400,rate),plot=hist(hit.rows[1]);
    assert.equal(count(plot),hit.lower);
    return {plot,value:hit.lower,detail:'上排固定 '+hit.upper+' 點在框內'};
  }
  return {shot,marks,seed};
}

export function pairs(){
  const {shot,marks,seed}=electrons();
  const groups=[],cases=[];
  function group(key,name,label,model,sources,scope,layout){
    groups.push({key,name,label,model,sources,scope,layout});
    return (id,question,variable,kept,a,b,control,labels,unit,digits,why,retry,read)=>{
      assert.deepEqual(Object.keys(a),Object.keys(b));
      assert.deepEqual(Object.keys(a).filter(k=>a[k]!==b[k]),[control],id);
      const data=[a,b].map((input,i)=>({input,label:labels[i],...read(input)}));
      assert.ok(data.every(r=>Number.isFinite(r.value)&&r.detail),id);
      cases.push({group:key,id,question,variable,kept,unit,digits,why,retry,control,data});
    };
  }
  const slit=group('physics','物理實驗樓','發射桌 → 同量比較台','quantum.js',
    ['diagram:quantum-double-slit.html','diagram:quantum-probability-amplitude.html'],
    '用遠場模型固定一批樣本。色帶沿用比較台白框的位置，距左緣 42–46% 和 54–58%。第一題由實驗簿計數，第二題可讀比較台。島上重做會重新抽樣。','hist');
  slit('slits','換成雙縫，兩個框內的總點數怎麼變？','狹縫板',
    '各 400 點，都不留路徑標記。框的寬度和位置固定。',
    {mode:'single',size:400},{mode:'double',size:400},'mode',['單縫','雙縫'],'點',0,
    '兩個框對著雙縫的暗帶。看整批點怎麼聚散，單一亮點無法告訴我們電子經過哪一道縫。',
    '在發射桌啟動同量比較並補到 400 點。對照三列中的單縫與雙縫，再用分布圖找暗帶。',shot);
  slit('marker','標記比例拉滿，下排框內的點數怎麼變？','下排標記比例',
    '雙縫、每排 400 點，上排不標記。兩次讀取使用同一輪樣本。',
    {rate:0,size:400},{rate:100,size:400},'rate',['0%','100%'],'點',0,
    '能分辨經過哪道縫時，原來的暗帶被填起來。比較上下排時也要留意，兩批隨機落點本來就會有差。',
    '在同量比較台開觀測效應。先預測，記下 0%，再改成 100%。保留點數與這一輪，讀下排框內點數。',marks);
  const wafer=group('wafer-hall','晶圓學習館','第 8 站 · 良率挑戰','city/wafer-yield.js',
    ['card:wafer-alignment-exposure','card:wafer-final-test'],
    '每片 21 顆的練習，18 顆達標。格數和扣分是教具設定。第 5 站示範分選的九個位置另算，這裡無法推估工廠良率。','chips');
  function yieldRead(v){
    const {good,pass}=inspect(v);
    return {value:good,detail:'共 21 顆 · '+(pass?'達標':'未達標')};
  }
  wafer('light','把曝光從很短改成適中，合格數怎麼變？','曝光時間',
    '溫度適中，潔淨度調到「潔淨」。兩次各計 21 顆。',
    {time:1,heat:3,clean:4},{time:3,heat:3,clean:4},'time',['很短','適中'],'顆',0,
    '這個模型把曝光時間偏離中間的格數換算成損失。回到中間後，再加長時間也會扣分。',
    '領同一片編號走完八站。到終測開良率挑戰，固定後兩項。測兩次，記下合格顆數。',yieldRead);
  wafer('clean','從潔淨改成少塵，合格數會改變嗎？','潔淨度',
    '曝光和溫度都調到適中。兩次各計 21 顆。',
    {time:3,heat:3,clean:4},{time:3,heat:3,clean:3},'clean',['潔淨','少塵'],'顆',0,
    '少一格潔淨度，在這次練習會少三顆合格品。看達標提示，也看這批合格數有沒有變。',
    '在終測記下「潔淨」結果，只把潔淨度退一格。用最後一次讀值做交班。',yieldRead);
  const star=group('observatory','觀月台','星星為什麼眨眼 · 亮度計','city/scintillation.js',
    ['https://arxiv.org/abs/1506.06921'],
    '每 20 毫秒取樣，同一段 4 秒合成光訊號。最高和最低相對亮度相減，單位是百分點。波形只作示意，未量測真實天氣。','wave');
  function readStar({strength,ms}){
    const {low,high,swing,values}=sample(strength,ms);
    return {value:swing,detail:'亮度 '+low.toFixed(1)+'% 至 '+high.toFixed(1)+'%',plot:values.map(v=>+v.toFixed(3))};
  }
  star('air','加強大氣擾動，亮度起伏怎麼變？','大氣擾動','曝光固定 20 毫秒，比較同一段時間。',
    {strength:0,ms:20},{strength:4,ms:20},'strength',[air[0],air[4]],'百分點',1,
    '這段模擬光通過較強的擾動時，最亮和最暗的差距拉大。',
    '在觀月台開啟星星短片。看完操作亮度計，先記下平靜的結果，再把擾動拉到強。',readStar);
  star('exposure','拉長曝光，記錄到的起伏怎麼變？','曝光時間','大氣擾動固定「強」。每條線都記錄 4 秒。',
    {strength:4,ms:20},{strength:4,ms:500},'ms',['20 毫秒','500 毫秒'],'百分點',1,
    '同一段亮暗波動，長曝光把更多時刻平均在一起。曲線變平時，大氣擾動設定仍然相同。',
    '保持強擾動。先記下 20 毫秒的結果，再選 500 毫秒。比較金色虛線和綠色實線的起伏。',readStar);
  const fall=group('spaceport','太空中心','太空站 → 微重力實驗艙','city/flight/station-physics.js',
    ['https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/'],
    '在地球重力設定下對照。忽略阻力，向下為正。只量 B 球相對自己盒子的位移。重力以牛頓（N）表示，位移以公尺（m）表示。','height');
  const free={gap:.6,field:0,push:0,elapsed:.3,free:1,mass:1};
  function ball(v){
    const {b}=dropTest(v);
    return {value:b.down,detail:'重力 '+b.weight.toFixed(2)+' N · '+(isFinite(b.hit)?b.hit.toFixed(3)+' s 碰底':'不碰底')};
  }
  fall('frame','讓盒子一起落下，球相對盒子的位移怎麼變？','B 盒狀態',
    '地球、1 kg、離底 0.60 m，向下初速 0，回放到 0.30 s。',
    {...free,free:0},free,'free',['固定','自由落體'],'m',3,
    '球和盒底一起加速，兩者間距不變。看看兩次的重力讀值，球仍受到地球吸引。',
    '進太空站微重力艙。讓 B 盒先固定，再與球一起落下。兩次都把回放移到 0.30 秒。',ball);
  fall('mass','把球變重，球相對固定盒的位移會變嗎？','B 球質量',
    '地球、B 盒固定，離底 0.60 m，向下初速 0，回放到 0.30 s。',
    {...free,free:0,mass:.25},{...free,free:0,mass:2},'mass',['250 g','2 kg'],'m',3,
    '重球受到的重力較大。在相同重力環境且忽略阻力時，兩球加速度相同，同時放手就同時到底。',
    '確認 B 盒固定，兩次都用相同高度和回放時間。記下移動距離與重力，分開比較這兩個數字。',ball);
  return {seed,groups,cases};
}
