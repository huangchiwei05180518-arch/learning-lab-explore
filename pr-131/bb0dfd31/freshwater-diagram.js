/* Scoped, optional graphic-first entrance; existing book, images and routes remain intact. */
(()=>{'use strict';const reader=document.getElementById('fresh-reading'),root=document.getElementById('fresh-diagram');if(!reader||!root)return;
const sections=[...reader.querySelectorAll('section.book-spread')];
function target(hash){let key;try{key=decodeURIComponent(hash.slice(1))}catch{return null}
 const node=document.getElementById(key);if(node&&reader.contains(node))return node;
 const m=/^page=([a-z\d-]+)(?:\.\d+)?$/.exec(key);if(!m)return sections.find(s=>s.dataset.spread===key)||null;
 if(/^\d+$/.test(m[1])){const i=Number(m[1])-1;return sections.find(s=>s.dataset.sectionIndex===String(i))||sections[Math.max(0,Math.min(i,sections.length-1))]}
 return sections.find(s=>s.dataset.spread===m[1])||null;
}
function context(){const q=new URLSearchParams(location.search);return ['fromCard','return','resume','expand','searchReturn','from','ecoScene','ecoPoint','ecoReading','ecoTrail','ecoFocus','group','ecoRegion'].some(k=>q.has(k));}
function reveal(t){if(!t)return;reader.open=true;if(t.id==='page=sources')t.querySelector('[data-article-sources]')?.setAttribute('open','')}
if(target(location.hash)||context())reveal(target(location.hash)||reader);else reader.open=false;
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(a)reveal(target(a.hash))},true);
window.addEventListener('hashchange',()=>reveal(target(location.hash)));window.addEventListener('pageshow',()=>{if(context())reader.open=true;reveal(target(location.hash))});
const steps={stream:{label:'溪流・避開強水流',text:'石頭迎水面常較急，背面或石縫往往較慢；深潭中也可能沉積較細的砂與碎屑。小動物可利用較能停住的地方，石蠶蛾幼蟲只是教材的一個例子。',href:'#page=concept-1'},shore:{label:'湖泊・淺岸',text:'水深較淺的地方，有些植物能從濕泥或水下長出葉，像香蒲的長葉可挺出水面；湖岸也是水鳥與昆蟲活動的空間。',href:'#page=habitat-2'},deep:{label:'湖泊・水下',text:'光穿過水層才到達沉水葉。水較深或較混濁時，通常到達葉片的光較少。臺灣水韭豐水期的沉水葉是例子，蜻蜓水蠆也在水中成長。',href:'#lake-underwater'}};
const buttons=[...root.querySelectorAll('[data-fresh-choice]')],zones=[...root.querySelectorAll('[data-fresh-zone]')],label=root.querySelector('#fresh-result-label'),result=root.querySelector('#fresh-result'),link=root.querySelector('#fresh-evidence');
function select(id){if(!Object.hasOwn(steps,id))return;const row=steps[id];buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.freshChoice===id)));zones.forEach(z=>z.classList.toggle('active',z.dataset.freshZone===id));label.textContent=row.label;result.textContent=row.text;link.href=row.href}
buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.freshChoice)));root.querySelector('[data-fresh-controls]').hidden=false;
})();