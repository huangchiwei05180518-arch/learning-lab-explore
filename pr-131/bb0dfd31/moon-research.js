'use strict';
function pressed(attr,value){document.querySelectorAll(`[${attr}]`).forEach(b=>b.setAttribute('aria-pressed',b.getAttribute(attr)===value?'true':'false'))}
const grain={sun:['太陽風：太陽一直在送粒子來。','太陽向外吹出的帶電粒子流叫太陽風。月球沒有濃厚的大氣，也沒有強磁場擋著，粒子直接打進月壤顆粒的表層。其中氦、氖這類很少起化學反應的氣體，能留在顆粒裡。'],earth:['地球風：地球大氣也有粒子逸出。','地球高層大氣的一部分離子會被太陽風帶走，有些沿著地球磁場的磁力線飄到月球。模擬研究認為，月壤裡可能因此留下地球大氣的紀錄。']};
document.querySelectorAll('[data-grain]').forEach(b=>b.onclick=()=>{pressed('data-grain',b.dataset.grain);const a=grain[b.dataset.grain];document.getElementById('grainTitle').textContent=a[0];document.getElementById('grainText').textContent=a[1];const earth=b.dataset.grain==='earth';document.getElementById('grainDiagramLabel').textContent=earth?'地球風：從地球高層大氣逸出的離子':'太陽風：太陽吹出的帶電粒子';document.getElementById('grainDiagram').setAttribute('aria-label',earth?'地球大氣粒子抵達並留在月壤顆粒的概念示意':'太陽風粒子進入月壤顆粒的示意圖')});
document.querySelectorAll('[data-radio]').forEach(b=>b.onclick=()=>{let far=b.dataset.radio==='far';pressed('data-radio',b.dataset.radio);document.getElementById('receiver').setAttribute('transform',`translate(${far?430:290} 105)`);document.getElementById('radioTitle').textContent=far?'在背面，月球擋在地球和天線之間。':'在正面，天線一直對著地球。';document.getElementById('radioText').textContent=far?'月球本體擋下大部分來自地球的無線電雜訊，微弱的宇宙訊號比較容易聽見。不過這裡仍會收到太陽和太陽風帶來的雜訊，儀器自己也會產生干擾，所以是「比較安靜」，不是完全安靜。':'地球上的廣播、電視和通訊設備不停發出無線電波。這些電波能穿過太空傳到月球，蓋過遙遠宇宙傳來的微弱訊號。'});
document.getElementById('days').oninput=e=>{let d=Number(e.target.value);document.getElementById('daysValue').textContent=`${d} 天`;document.getElementById('clockDelta').textContent=d*56<1000?`${d*56} μs`:`${(d*56/1000).toFixed(3)} ms`};
// Exclusive, explicit display choices; the selected label always matches the visible panel.
function selectVisual(name, mode) {
  for (const option of ['photo','diagram']) {
    const selected = option === mode;
    const button = document.getElementById(`view-${name}-${option}`);
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = option === 'photo' ? '實拍照片' : '機制示意圖';
    document.getElementById(`${name}-${option}`).hidden = !selected;
  }
}
for (const name of ['soil','farside']) {
  for (const mode of ['photo','diagram']) document.getElementById(`view-${name}-${mode}`).onclick = () => selectVisual(name, mode);
  selectVisual(name, 'photo');
}
// Existing source/receiver controls show the diagram and update the selected display label together.
for (const [kind,name] of [['grain','soil'],['radio','farside']]) {
  document.querySelectorAll(`[data-${kind}]`).forEach(button => {
    const prior = button.onclick;
    button.onclick = event => { selectVisual(name, 'diagram'); prior(event); };
  });
}
