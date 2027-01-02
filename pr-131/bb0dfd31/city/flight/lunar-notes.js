import {element} from '../reading.js?v=estuary-pilot';
const references=[
  ['NASA · 月球和地球相隔多遠','https://science.nasa.gov/moon/facts/'],
  ['美國國家標準暨技術研究院 · 真空中的光速','https://physics.nist.gov/cgi-bin/cuu/Value?c'],
  ['NASA · 阿波羅 8 號在月背失去通訊','https://www.nasa.gov/history/50-years-ago-apollo-8-in-lunar-orbit/'],
  ['NASA · 通訊與中繼','https://www.nasa.gov/communicating-with-missions/'],
  ['NASA · 從月球軌道看地球升起','https://science.nasa.gov/resource/earthrise/'],
  ['NASA · 地球與月球','https://science.nasa.gov/resource/the-earth-moon-system/'],
  ['NASA · 月相','https://science.nasa.gov/moon/moon-phases/'],
  ['NASA · 阿波羅 11 號','https://www.nasa.gov/mission/apollo-11/'],
  ['星表 HYG 4.1 · David Nash，CC BY-SA 4.0','https://github.com/astronexus/HYG-Database'],
  ['Astronomy Engine · Don Cross，MIT','https://github.com/cosinekitty/astronomy']
];

export const km=value=>Math.round(value).toLocaleString('en-US');
export const clock=time=>new Date(time).toISOString().slice(0,16).replace('T',' ')+' UTC';
export function notes(reference,exit){
  const box=element('div');
  const {name,latitude,longitude,epoch}=reference;
  const baseline=element('p');
  const title=t=>element('h3',t);
  const p=t=>element('p',t);
  box.append(title('這一刻，月球有多遠？'),baseline,
    p('里程表把太空站到月球近側的路程換算成地心到月心的平均距離 384,400 公里。繞月時里程表停在終點，返航時倒數。這條路線的距離和時間都經過壓縮。'),
    title('起點沿用觀月台'),
    p(name+'（緯度 '+latitude+'°，經度 '+longitude+'°），'+clock(epoch)+'。星星依星表定位。地球自轉、日月方向和月相跟著旅程的時間變化，回程時時間也繼續往前。'),
    title('為什麼通話要等？'),
    p('無線電訊號在太空中以光速前進。384,400 公里除以每秒 299,792.458 公里，單程約 1.28 秒。試著在途中和登月後各呼叫地球一次，比較等待時間。'),
    title('月球背面也會有白天'),
    p('月背指背對地球的那一面。那裡也照得到陽光，卻無法直接把訊號送到地球。飛船繞過月球邊緣後，地球才會再次出現在視線裡。'),
    title('從月面看地球'),
    p('月球自轉一圈和繞地球一圈花的時間相近。從同一個登月點看，地球在天空中的位置變化很小。這段地球升起的景象，是飛船繞月移動時看到的。'),
    title('觀看與操作'),
    p('拖曳或用方向鍵看四周，按 Home 回正。空白鍵暫停或繼續。「跳站」會加快這段旅程。「返航」會沿路飛回島上。要直接離開，按 Esc 或下方的「回到塔下」。'),
    title('模型和圖資'),
    p('「拾光號」是島上的教學登月艇。地球與月球表面採用 NASA 圖資。飛船大小、航線、雲層和近景光影都是示意。沿途的小凹坑和月面岩石是教學模型，月球朝向採用同一面朝地球的簡化模型。這裡加亮暗面和星點，方便一起觀察。畫面省略了日食、月食的投影。'),
    title('參考資料'));
  const links=element('ul');
  for(const [label,href] of references){
    const item=element('li');
    item.append(element('a',label,{href,target:'_blank',rel:'noopener noreferrer'}));
    links.append(item);
  }
  box.append(links,exit);
  return {box,prepare({distance},state){
    baseline.textContent=clock(state.epoch)+'，依當時的天文位置計算，地心和月心相距約 '+km(distance)+' 公里。月球軌道呈橢圓形，兩者的距離會變。';
  }};
}

// The lit part of the visible disk is bounded by a semicircle and half
// an ellipse. Align the light to opposite sides for this comparison.
function disk(name,blue){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  const edge=document.createElementNS(ns,'circle'),lit=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','-52 -52 104 104');
  svg.setAttribute('aria-hidden','true');
  edge.setAttribute('r','50');
  edge.setAttribute('fill','#102337');edge.setAttribute('stroke','#58788e');
  lit.setAttribute('fill',blue?'#6cd9fe':'#ffe5af');
  if(blue)lit.setAttribute('transform','scale(-1 1)');
  svg.append(edge,lit);
  const box=element('div'),label=element('b');
  box.append(svg,element('span',name),label);
  return {box,set(percent){
    const end=50-percent;
    lit.setAttribute('d','M 0 -50 A 50 50 0 0 1 0 50 A '+Math.abs(end)+' 50 0 0 '+(end<0?1:0)+' 0 -50');
    label.textContent='亮面約 '+percent+'%';
  }};
}
export function phases(){
  const box=element('div'),both=element('div',null,{class:'lunar-disks'});
  const moon=disk('從地球看月球',false),earth=disk('從月球看地球',true);
  const stamp=element('p');
  both.append(moon.box,earth.box);
  box.append(both,stamp,element('p','兩邊都只有朝向太陽的那半球會被照亮。從相反的方向互看，月亮越接近滿月，從月球看見的地球亮面就越小。'),
    element('p','圖中把亮邊轉向外側，方便比較。太陽很遠，把陽光當成平行光時，兩個亮面比例互補。'));
  return {box,prepare(v,state){
    const lit=Math.round(v.light*100);
    moon.set(lit);earth.set(100-lit);
    stamp.textContent=clock(state.epoch)+' · 同一時刻，兩個視角';
  }};
}
