// Match a new phrasing to precomputed question vectors. No browser model,
// credentials, search history or server-side query. Keys are resolved by the
// current catalogue, including its original scope and passport destinations.
// Frequent grammatical forms are not evidence of a shared subject.
const filler=/為[什甚][麼麽]|怎[麼樣]|什[麼麽]|甚麼|為何|到底|可不可以|能不能|是不是|如何|哪些|哪一種|有些|有的|有沒有|我想知道|請問|請告訴我|會不會|有辦法|是因為|看起來|自己|有時候|這回事|哪裡|哪個|附近|原因|知道|一些|從哪裡開始|開始|所有|我想看|[呢嗎了的在有是會能可以讓把要就都也很又著還我你它牠這那呀啊]/gu;
function plain(value,compact){
  return compact(value)
    .replace(/忽明忽暗|忽亮忽暗|時亮時暗|一亮一暗|時明時暗|閃爍/gu,'閃')
    .replace(/日光|陽光/gu,'太陽光')
    .replace(/好幾次|很多次|屢次|一再|好多次|數次/gu,'多次')
    .replace(/往回[走跑流]|逆流/gu,'回流')
    .replace(/漂浮|浮起/gu,'飄起')
    .replace(/一(.)一\1/gu,'$1$1')
    .replace(filler,'')
    .replaceAll('台灣','')
    .replaceAll('月亮','月球').replaceAll('月面','月球表面')
    .replaceAll('岸上','陸地').replaceAll('上岸','陸地')
    .replaceAll('脂肪','體脂').replaceAll('倒流','回流')
    .replaceAll('黑黑','暗').replaceAll('黑色','暗色')
    .replace(/(.)\1{2,}/gu,'$1');
}

// Resolve an ambiguous action together with its subject. A flicker alone
// is weak evidence. Keep the original wording for ranking other results.
function queryTerms(text){
  const changing=/閃(?!電|焰)|眨眼|明暗交替|亮暗交替|起伏|不穩|擾動|晃動|湍流|調強|調弱/u.test(text);
  if(!changing)return {text};
  const lamp=text.match(/飛機(?=.{0,4}燈)|航行燈|手機(?=螢幕|燈|閃)|螢幕|路燈|車燈|交通號誌/u);
  if(lamp)return {text,source:lamp[0]};
  if(/星光|星星|恆星|(?:天上|天空|夜空|空中).{0,8}(?:光點|亮點)/u.test(text))
    return {text:text+'星光閃動眨眼'};
  return {text};
}

// Character n-grams work without a downloaded Chinese word segmenter. Keep
// short words informative without requiring identical word order.
function features(s){
  const set=new Set();
  for(let i=0;i<s.length;i++){
    for(let n=1;n<=3&&i+n<=s.length;n++)set.add(s.slice(i,i+n));
  }
  return set;
}

// Yield between small batches so first use does not monopolize a phone's UI.
function pause(){
  return globalThis.scheduler?.yield?.()||new Promise(resolve=>setTimeout(resolve,0));
}

export async function questionFinder(data,records,compact){
  const {version,questions}=data;
  const keys=data.keys.slice(), near=data.near.slice();
  if(version!==1||!keys.length||keys.length!==near.length||!questions.length)throw Error('Question index version');
  // A locally projected instrument can still contribute its name and aliases
  // before an index refresh. Keep the file's original positions immutable.
  const known=new Set(keys);
  const validate=vector=>{
    if(!Array.isArray(vector)||!vector.length||vector.length%2||
       !vector.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i%2?1000:keys.length-1)))
      throw Error('Invalid question vector');
  };
  for(const row of near)validate(row);
  for(const [,row] of questions)validate(row);
  for(const key of records.keys()){
    if(known.has(key))continue;
    near.push([keys.length,1000]);
    keys.push(key);
  }
  // Ecology stories share a scene ID stem with their habitat. Match only
  // existing scene IDs, never a free-form keyword or an invented location.
  const scenes=Array.from(records.values()).filter(x=>x.type==='scene'&&x.id.startsWith('ecosystem-'));
  function habitatsFor(item){
    if(item.placements?.length)return item.placements.map(p=>p.scene);
    if(item.type==='scene')return [item.id];
    if(item.type==='article')return scenes.filter(x=>item.id.startsWith(x.id+'-')).map(x=>x.id);
    return [];
  }
  const examples=[],counts=new Map(),context=new Map();
  let start=performance.now();
  function add(value, vector, scale, owner){
    if(!value)return;
    const text=plain(value,compact);
    if(text.length<2)return;
    const parts=features(text);
    for(const token of parts)counts.set(token,(counts.get(token)||0)+1);
    examples.push({text,parts,vector,scale,owner});
  }
  for(let i=0;i<keys.length;i++){
    if(performance.now()-start>10){
      await pause();
      start=performance.now();
    }
    const item=records.get(keys[i]);
    if(!item)continue;
    const row=near[i];
    if(row[0]!==i||row[1]!==1000)throw Error('Question index target');
    const {name,summary,aliases=[],observations=[]}=item;
    const snippets=[name,summary,...aliases,...observations,item.detail].filter(Boolean);
    context.set(keys[i],plain(snippets.join(' '),compact));
    add(name,row,1,i);
    add(summary,row,0.9,i);
    // Different parts of a description can supply the noun and its action.
    if(name&&summary)add(name+' '+summary,row,0.87,i);
    const terms=new Set([...aliases,...observations]);
    terms.delete(name);
    for(const term of terms)add(term,row,0.78,i);
    for(const section of item.sections||[])if(!section.references)add(section.title,row,0.92,i);
  }
  await pause();
  for(const [question,vector] of questions)add(question,vector,1.25,null);

  // Rare pairs are more distinctive than isolated subject words. A phrase
  // shared by many records shouldn't win by appearing repeatedly.
  function weight(token){
    return Math.log(1+examples.length/(1+(counts.get(token)||0)))*[0,1,1.8,1][token.length];
  }
  function size(tokens){
    let sum=0;
    for(const token of tokens)sum+=weight(token);
    return sum;
  }
  for(const sample of examples)sample.mass=size(sample.parts);

  return query=>{
    const {text,source}=queryTerms(plain(query,compact));
    if(text.length<2)return [];
    const lettersInQuery=new Set(text),tokens=features(text),total=size(tokens);
    const scores=new Map();
    const subject=text.slice(0,2);
    for(const {text:phrase,parts,mass,vector,scale,owner} of examples){
      let common=0,letters=0,pairs=0;
      for(const tok of parts){
        if(!tokens.has(tok))continue;
        common+=weight(tok);
        if(tok.length===1)letters++;
        if(tok.length===2)pairs++;
      }
      if(letters<2||(!pairs&&letters<3))continue;
      if(letters===2&&lettersInQuery.size>5)continue;
      const coverage=letters/lettersInQuery.size;
      const contained=text.includes(phrase)||phrase.includes(text);
      const emphasis=phrase.includes(subject)?1.12:1;
      const strength=(0.7*common/Math.sqrt(total*mass)+0.38*coverage+
        (contained?0.15*coverage:0))*scale*emphasis;
      if(strength<0.10)continue;
      const best=vector[1];
      for(let n=0;n<vector.length;n+=2){
        const id=vector[n],cos=vector[n+1],key=keys[id];
        if(!records.has(key))continue;
        if(source){
          const info=context.get(key);
          if(!info.includes(source)||!/閃|燈|螢幕|明暗/u.test(info))continue;
        }
        const direct=owner===id;
        // A vector stores cosine similarities in thousandths. Suppress
        // distant neighbours, even if fewer than three candidates remain.
        if(!direct&&(cos<590||(owner==null&&best-cos>108)))continue;
        const relevance=direct?1:owner==null?
          Math.exp((cos-best)/95)*Math.min(1,(cos-500)/135):
          Math.min(0.62,(cos-565)/370);
        const score=strength*relevance;
        const hit=scores.get(key)||{key,weight:0,support:0,covered:0};
        hit.weight=Math.max(hit.weight,score);
        if(direct||(owner==null&&best-cos<72))hit.covered=Math.max(hit.covered,letters);
        hit.support+=score*score;
        scores.set(key,hit);
      }
    }
    const results=Array.from(scores.values(),row=>{
      let count=0;
      const all=context.get(row.key);
      for(const word of lettersInQuery)if(all.includes(word))count++;
      const covered=Math.max(row.covered,Math.min(row.covered+1,count));
      const boost=(0.52+0.84*covered/lettersInQuery.size)*(all.includes(subject)?1.18:1);
      return {key:row.key,direct:row.covered,covered,score:boost*(row.weight+0.23*Math.min(2.5*row.weight,Math.sqrt(row.support)))};
    }).sort((a,b)=>b.score-a.score);
    const first=results[0];
    if(!first||first.score<0.265)return [];
    const short=lettersInQuery.size<=4||(lettersInQuery.size===5&&first.score>=0.4);
    if(first.direct<(short?2:3))return [];
    const links=near[keys.indexOf(first.key)];
    const target=records.get(first.key);
    const habitats=new Set(habitatsFor(target));
    return results.filter(row=>{
      if(row===first)return true;
      const item=records.get(row.key);
      if(target.topic&&item.topic&&target.topic!==item.topic)return false;
      if(habitats.size){
        const candidate=habitatsFor(item);
        if(candidate.length&&!candidate.some(id=>habitats.has(id)))return false;
      }
      const i=keys.indexOf(row.key);
      const pos=links.findIndex((id,k)=>k%2===0&&id===i);
      const close=pos>=0&&links[pos+1]>=660;
      // Reward independent evidence in the same subject. Sharing a prompt
      // through the model alone isn't enough to invent extra answers.
      const sameSubject=context.get(first.key).includes(subject)&&context.get(row.key).includes(subject);
      if(!close&&!(row.direct>=3&&sameSubject&&row.score>=first.score*0.75))return false;
      if(row.key.startsWith('goal:')||first.key.startsWith('goal:'))return false;
      return row.score>=Math.max(0.11,first.score*0.24);
    });
  };
}
