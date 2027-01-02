(() => {
'use strict';
const $=s=>document.querySelector(s);
const data=JSON.parse($('#kit').textContent);
const body=$('#content'),choose=$('#choose'),status=$('#notice'),search=$('#q');
const last={cases:0,diagrams:0,cards:0,voice:0};
const drafts=new Map();
let mode='cases',current,group,shown=[];
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plain=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·]+/g,'');
const internal=id=>data.entries[id];
const at=k=>data.groups.find(g=>g.key===k);
const ref=(href,name)=>{
  const u=new URL(href,data.base);
  if(u.protocol!=='https:')throw Error('Invalid source');
  return `<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`;
};
const spots=item=>item.at.map(id=>ref(internal(id).href,internal(id).station+' '+internal(id).name)).join('　');
const part=(tag,name,text)=>`<div class="step"><b>${esc(tag)}</b><div><strong>${esc(name)}</strong><p>${esc(text)}</p></div></div>`;
const answer=(label,text)=>`<details class="answer"><summary>${esc(label)}</summary><p>${esc(text)}</p></details>`;
const units=v=>v.toFixed(current.digits)+' '+current.unit;
function chart(v,g){
  if(g.layout==='hist'){
    const vals=v.plot;
    const scale=60/Math.max(...current.data.flatMap(r=>r.plot));
    const bars=vals.map((x,i)=>{
      const h=(scale*x).toFixed(2);
      return `<rect x="${i*5+6}" y="${68-h}" width="4" height="${h}"/>`;
    }).join('');
    return `<g fill="#ffca69" opacity=".35"><rect x="110" y="4" width="11" height="65"/><rect x="140" y="4" width="11" height="65"/></g><g fill="currentColor">${bars}</g>`;
  }
  if(g.layout==='wave'){
    const dots=v.plot.map((x,i)=>(5+i*1.25)+','+(36-(x-100)*1.6).toFixed(2)).join(' ');
    return `<path d="M5 36H255" stroke="#b9d2ce" stroke-dasharray="4 5"/><polyline stroke="currentColor" fill="none" stroke-width="2" points="${dots}"/>`;
  }
  if(g.layout==='chips'){
    return Array.from({length:21},(_,n)=>`<rect x="${6+n*12}" y="16" width="9" height="45" rx="2"
      fill="${n<v.value?'currentColor':'none'}" stroke="currentColor" opacity="${n<v.value?1:.45}"/>`).join('');
  }
  const y=8+v.value/.6*53;
  return `<path d="M20 8H238 M20 61H238" stroke="#b5d0ca" stroke-dasharray="4 5"/>
    <path d="M130 8V${y}" stroke-width="2" stroke="currentColor"/>
    <circle cx="130" cy="${y}" r="6" fill="currentColor"/>
    <g font-size="12" fill="white"><text x="22" y="23">起點</text><text x="22" y="56">盒底</text></g>`;
}
const legend={
  hist:'橫軸為屏面位置，柱高為點數。兩塊色帶是計數框。',
  wave:'橫軸 0 至 4 秒，縱軸 80 至 120%。虛線是 100%。',
  chips:'實心一格表示一顆合格品。方格只表示數量。',
  height:'虛線相距 0.60 m，圓點標示球底相對盒子的位置。'
};
function study(row,i,revealed){
  const waiting=i===1&&!revealed;
  return `<section class="reading ${i?'second':''}" aria-label="第 ${i+1} 次">
    <div><span>${i?'再':'先'}　${esc(row.label)}</span><strong>${waiting?'？':esc(units(row.value))}</strong></div>
    <svg viewBox="0 0 260 72" aria-hidden="true">
      <path d="M5 68H255" stroke="#8ca9a8"/>
      ${waiting?'<text x="130" y="44" fill="#e8eee6" font-size="14" text-anchor="middle" letter-spacing="2">先猜再看</text>':chart(row,group)}
    </svg>
    <small>${waiting?'　':esc(row.detail)}</small></section>`;
}
function results(revealed){
  return current.data.map((r,i)=>study(r,i,revealed)).join('')+`<p class="key">${esc(legend[group.layout])}</p>`;
}
function exercise(){
  group=at(current.group);
  return `<div class="pair">
    <section>
      <div class="label">${esc(internal(group.key).station+'　'+group.label)}</div>
      <h2>${esc(current.question)}</h2>
      <p class="setting"><b>只改${esc(current.variable)}</b><br>${esc(current.kept)}</p>
      <div id="predict">
        <p>第二次與第一次相比，你猜會怎樣？</p>
        <div class="choices">${['減少','一樣','增加'].map((s,i)=>`<button aria-label="第二次${s}" data-guess="${i-1}">${s}</button>`).join('')}</div>
        <button class="link" data-guess="skip">直接看結果</button>
      </div>
      <div id="verdict" hidden tabindex="-1"></div>
    </section>
    <section class="instrument preview" id="chart" aria-label="兩次模擬讀值">${results(false)}</section>
    <aside>
      <h3>上島重做</h3><p>${esc(current.retry)}</p>
      ${ref(group.href,'前往'+group.name)}
    </aside>
    <aside class="limits">
      <h3>範例限制</h3><p>${esc(group.scope)}</p>
      <div>${group.sources.map(s=>ref(s.href,s.name)).join('　')}　${ref(data.siteRoot+group.model,'模型原始碼')}</div>
    </aside>
  </div>`;
}
function reveal(answer){
  const [a,b]=current.data,sign=Math.sign(b.value-a.value);
  const same=answer!=='skip'&&Number(answer)===sign;
  $('#predict').hidden=true;
  $('#chart').classList.remove('preview');
  $('#chart').innerHTML=results(true);
  const v=$('#verdict');
  v.hidden=false;
  const label=answer==='skip'?'兩次讀值':same?'和你預測的一樣':'再對一次讀值';
  const diff=sign?((sign>0?'多了 ':'少了 ')+units(Math.abs(b.value-a.value))):'讀值相同';
  v.innerHTML=`<div class="label">${label}</div><h3>${esc(diff)}</h3>
    <p>${esc(units(a.value)+' → '+units(b.value))}</p>
    <p>${esc(current.why)}</p><div class="again"><button data-retry>重猜</button><button data-another>下一組 →</button></div>`;
  v.focus({preventScroll:true});
  if(matchMedia('(max-width:700px)').matches){
    const box=v.getBoundingClientRect();
    if(box.bottom>innerHeight-8)window.scrollBy(0,box.bottom-innerHeight+12);
  }
  status.textContent=label+'。'+diff+'。';
}
function tutorial(){
  return `<article>
    <div class="label">圖解觀察　／　校閱題</div>
    <h2>${esc(current.name)}</h2>
    <p class="ask">${esc(current.observe)}</p>
    <div class="links">${ref(current.href,'讀原圖解')}${ref(current.credits,'圖像與資料來源')}</div>
    ${answer('看核對要點',current.check)}
    <aside><h3>從哪裡進島</h3>${spots(current)}</aside>
  </article>`;
}
function card(){
  const note=current.terms.length?'現場也標作「'+current.terms.join('、')+'」':'試著用一句話說明這個詞。';
  const links=current.images.map(p=>p.credit?
    `<li>${esc(p.alt)}<br>${ref(p.source,p.credit)}　${ref(p.license,p.licenseLabel)}`+(p.photoNote?`<p>${esc(p.photoNote)}</p>`:'')+'</li>':
    `<li>站內圖解　${esc(p.alt)}<br>沿原卡查看，未另列授權。</li>`);
  return `<article><div class="label">詞卡回想　／　${esc(current.latin||current.at.map(id=>internal(id).name).join('、'))}</div>
    <h2>${esc(current.name)}</h2><p class="ask">${esc(note)}</p>
    ${answer('翻開原卡說明',current.description)}
    <div class="links">${ref(current.href,'回原卡看圖')}${ref(current.reference,'查文字依據')}</div>
    <details><summary>原圖署名與授權</summary><ul>${links.join('')}</ul></details>
    <aside><h3>島上對應地點</h3>${spots(current)}</aside>
  </article>`;
}
function voice(){
  const a=current;
  return `<div class="two"><section>
    <div class="label">物理實驗樓　／　${esc(a.floor)}　${esc(a.id)}</div>
    <h2>${esc(a.title)}</h2><p>約 30 秒。以下是畫面提示，供 dot 寫稿。</p>
    ${part('01','先看',a.look)}${part('02','再做',a.do)}${part('03','核對',a.confirm)}
    <div class="links">${ref(data.lab,'記憶迷宮入口')}${ref(data.siteRoot+'checks/island/voice-guide.md','接檔規範')}</div>
  </section><section class="sheet">
    <label for="draft">逐字稿草稿</label>
    <textarea id="draft" rows="7" maxlength="3000" placeholder="在此填稿。換站會保留，關閉前請存檔。">${esc(drafts.get(a.id)||'')}</textarea>
    <p><span id="nchar"></span>　${a.track?'此站已有登記':'未登記原聲'}</p>
    <div class="again"><button id="save">存本站文字</button><button id="batch">存全部草稿</button></div>
    <small>只保留在此頁記憶體。換頁籤不丟稿，關閉或重新整理會清空。不會送出、合成或播放聲音。</small>
  </section></div>`;
}
function edit(){
  const input=$('#draft');
  if(!input)return;
  const s=input.value;
  $('#nchar').textContent=Array.from(s.trim()).length+' 字';
  if(s.trim())drafts.set(current.id,s);
  else drafts.delete(current.id);
  $('#save').disabled=!s.trim();$('#batch').disabled=!drafts.size;
}
function save(all){
  const txt=all?data.voice.map(t=>`## ${t.title}  ${t.id}\n\n${drafts.get(t.id)||'（待填）'}`).join('\n\n'):drafts.get(current.id);
  if(!txt||!drafts.size)return;
  const link=document.createElement('a');
  const u=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));
  link.href=u;link.download=all?'physics-drafts.txt':current.id+'-draft.txt';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(u),1500);
  status.textContent='已產生 '+link.download+'。請查看瀏覽器下載清單。';
}
function filtered(c){
  return plain([c.name,c.id,c.aliases,c.latin,...c.terms,...c.at.map(id=>internal(id).name)].join(' ')).includes(plain(search.value));
}
function draw(){
  status.textContent='';
  const list=data[mode];
  shown=list.filter(c=>mode!=='cards'||filtered(c));
  const i=Math.max(0,Math.min(last[mode],shown.length-1));
  last[mode]=i;current=shown[i];
  choose.replaceChildren(...shown.map((v,n)=>new Option(mode==='cases'?at(v.group).name+' · '+v.variable:
    mode==='voice'?v.floor+' · '+v.title:v.name,String(n))));
  if(current)choose.value=String(i);
  choose.disabled=!current;
  $('#prev').disabled=i<=0;$('#next').disabled=i>=shown.length-1;
  $('#counter').textContent=pad(current?i+1:0)+' / '+pad(shown.length);
  $('.find').hidden=mode!=='cards';
  $('main').dataset.page=mode;
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  body.innerHTML=current?({cases:exercise,diagrams:tutorial,cards:card,voice})[mode]():
    '<article>沒有符合的詞卡。請按「清除」，或改用現場名「海雞冠」。</article>';
  if(mode==='voice')edit();
}
function move(step){
  last[mode]=(shown.length+last[mode]+step)%shown.length;
  draw();
}
$('#version').textContent='島上來源 '+data.source.slice(0,9);
choose.onchange=()=>{last[mode]=Number(choose.value);draw()};
search.oninput=()=>{last.cards=0;draw()};
$('#reset').onclick=()=>{search.value='';last.cards=0;draw();search.focus()};
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
body.addEventListener('input',edit);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.mode){mode=b.dataset.mode;draw()}
  else if('guess' in b.dataset)reveal(b.dataset.guess);
  else if('retry' in b.dataset){draw();$('[data-guess]').focus()}
  else if('another' in b.dataset){move(1);choose.focus();window.scrollTo(0,0)}
  else if(b.id==='save'||b.id==='batch')save(b.id==='batch');
});
draw();
})();
