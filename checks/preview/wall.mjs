// One page of the proof images a pull request already has. It takes no new
// pictures: a slot without one says so.
export const slots=[
  ['front','門前'],['sign','招牌正面'],['back','招牌反面'],['inside','室內站點'],['phone','手機 390／320'],['more','其他']
];
// Source and image names both start with the venue, apart from these.
const venues=[
  ['post-office','島嶼郵局',/^post-/,/^post-/],
  ['school','學校',/^(school|campus-(room|wing|forms|fit)|teaching-)/,/^(chain-e6-)?school-/],
  ['library','圖書館',/^(library|book-plan|campus-reading)/,/^(chain-e6-)?library-/],
  ['hospital','醫院',/^(clinic|health-|hospital-|care-visit|department)/,/^(chain-(e6-)?)?clinic-/],
  ['airport','航空交通區',/^(air-|aircraft|airport-|aviation-|terminal|ground-service|landside)/,/^(chain-(e6-)?)?air-/],
  ['port','客運棧橋',/^(port-|pier-|ferry|harbour|passenger-pier)/,/^port-/],
  ['mall','購物中心',/^(mall|shops|bookshop|boutiques|arcade|cinema|food-street|errands|film-)/,/^shop-/],
  ['market','鄰里市場',/^(market|neighborhood-market)/,/^market-/],
  ['sports','體育館',/^(gym|arena-|sports-|fencing|table-tennis)/,/^(chain-)?(gym|sports|arena|pool)\b/],
  ['rail','列車與車站',/^(rail-|station-|island-station|vehicle|transfer-bay)/,/^rail-/],
  ['metro','捷運站',/^metro/,/^metro-/],
  ['shuttle','接駁車',/^shuttle/,/^shuttle-/],
  ['museum','博物館',/^museum-/,/^museum-/],
  ['art-gallery','美術館',/^(art-|gallery-(plan|shell|focus))/,/^art-/],
  ['physics','物理實驗樓',/^(quantum-(interior|layout|objects)|slit-|physics-|bench-guide)/,/^(physics|slit|quantum)-/],
  ['power','電力教學站',/^(power-|resources)/,/^power-/],
  ['wafer','晶圓學習館',/^wafer-/,/^wafer-/],
  ['camp','軍營',/^(camp-|drill-)/,/^camp-/],
  ['fire','消防局',/^fire/,/^fire-/],
  ['police','警察局',/^civic/,/^(police|civic|rail-police)/],
  ['space','太空中心',/^space/,/^space-/],
  ['farm','農田與花園',/^(farm|garden-|greenhouse|grow-|rain-|cloud-garden)/,/^(farm|garden|rain)-/],
  ['tower','北側水塔與步道',/^(water-tower|z01-)/,/^(tower|z01)-/],
  ['workshop','建築工坊',/^island-workshop|^workshop\//,/^workshop-/]
].map(([id,name,source,image])=>({id,name,source,image}));
const shared=/^(city\/(architecture\/)?(blocks|world|walk|city|districts|district-world|places|street-forms|sign-legibility|precinct-sign|fixtures|shell)\.js|knowledge-city\.html|island-plan\.html)$/;
const file=p=>p.split('/').pop();
const plain=p=>p.replace(/\.min\.js$/,'.js');
export const isProof=p=>/^checks\/.*\bproof\/[^/]+\.(webp|png|jpe?g)$/.test(p);

export function view(path){
  const name=file(path).replace(/\.\w+$/,''),words=name.split(/[-_]/),has=(...w)=>w.some(x=>words.includes(x));
  const width=Number(words.findLast(w=>/^(320|390|844|1280)$/.test(w)))||0;
  // A picture of the old state or of a bare model is never evidence of a slot.
  const old=has('before','original','initial','baseline','model','masked','hidden','mask');
  const kind=old?'more':has('back','rear','lintel')?'back':has('sign','signs','board','plate')?'sign':
    has('interior','inside','hall','scale','sort','stamp','ticket','station','ward','theatre','nook','order','counter','scene')?'inside':
    has('front','entry','gate','door','exit','outside','after','forecourt')?'front':'more';
  return {name,width,kind,old};
}

export function choose({changed,images,limit=4}){
  const sources=[...new Set(changed.filter(p=>!p.startsWith('checks/')).map(plain))];
  const fresh=new Set(changed.filter(isProof)),all=images.filter(isProof),used=new Set();
  const list=[];
  for(const v of venues){
    const touched=sources.filter(p=>v.source.test(p.replace(/^city\/(architecture\/)?/,'')));
    const mine=all.filter(p=>v.image.test(file(p)));
    if(!touched.length&&!mine.some(p=>fresh.has(p)))continue;
    const rows=Object.fromEntries(slots.map(([id])=>[id,[]]));
    for(const path of mine){
      const shot={path,...view(path),fresh:fresh.has(path)};
      // The old pictures of a venue are history. Only new ones are shown.
      if(shot.old&&!shot.fresh)continue;
      used.add(path);
      rows[shot.width&&shot.width<900&&!shot.old?'phone':shot.kind].push(shot);
    }
    const missing=[];
    for(const [id,label] of slots){
      rows[id].sort((a,b)=>b.fresh-a.fresh||a.name.localeCompare(b.name));
      if(id!=='more'&&!rows[id].length)missing.push(label+(id!=='phone'&&rows.phone.some(s=>s.kind===id)?'（只有手機圖）':
        id==='sign'&&rows.front.length?'（沒有單獨截圖，看門前）':''));
    }
    list.push({id:v.id,name:v.name,touched,missing,
      slots:slots.map(([id,label])=>({id,label,shots:rows[id].slice(0,limit),hidden:Math.max(0,rows[id].length-limit)}))});
  }
  const loose=[...fresh].filter(p=>!used.has(p)&&all.includes(p)).map(path=>({path,...view(path),fresh:true}));
  return {venues:list,loose,shared:sources.filter(p=>shared.test(p))};
}

const html=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const kinds=Object.fromEntries(slots);
export function render({plan,number,title,sha,repo,dates={}}){
  const figure=(s,label)=>{
    const note=[s.width?s.width+' 寬':'',s.fresh?'':'沿用 '+(dates[s.path]||'舊圖')].filter(Boolean).join('・');
    return `<figure${s.width>900||!s.width?' class="wide"':''}><a href="${html(s.path)}"><img loading="lazy" src="${html(s.path)}" alt="${html(label+' '+s.name)}"></a>`+
      `<figcaption>${s.fresh?'<b>這次更新</b> ':''}${html(note)}<br><span>${html(s.name)}</span></figcaption></figure>`;
  };
  const venue=v=>`<section id="${v.id}"><h2>${html(v.name)}</h2>`+
    (v.missing.length?`<p class="gap">缺圖：${html(v.missing.join('、'))}</p>`:'<p class="full">五種畫面都有</p>')+
    v.slots.filter(s=>s.shots.length).map(s=>`<h3>${s.label}</h3><div class="row ${s.id}">${s.shots.map(x=>figure(x,s.id==='phone'?kinds[x.kind]:s.label)).join('')}</div>`+
      (s.hidden?`<p class="rest">另有 ${s.hidden} 張沒列出</p>`:'')).join('')+'</section>';
  const pr=`https://github.com/${repo}/pull/${number}`;
  const body=plan.venues.map(venue).join('')+
    (plan.loose.length?`<section id="loose"><h2>這次新增的其他截圖</h2><div class="row">${plan.loose.map(s=>figure(s,'截圖')).join('')}</div></section>`:'')||
    '<section><p class="gap">這個 PR 沒有改到場館，也沒有新增截圖。</p></section>';
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>截圖牆｜PR ${number}</title><style>
*{box-sizing:border-box}body{margin:0;background:#f4f5ef;color:#173b40;font:16px/1.5 system-ui,"PingFang TC","Noto Sans TC",sans-serif}
header{background:#123b41;color:#fff;padding:14px 16px}header a{color:#fff;display:inline-block;padding:10px 14px 10px 0}h1{font-size:20px;margin:0 0 2px}header p{margin:0;overflow-wrap:anywhere}
main{max-width:1180px;margin:auto;padding:4px 12px 40px}section{margin:18px 0 28px}h2{font-size:20px;margin:0}h3{font-size:16px;margin:14px 0 6px}
.gap{color:#a5241b;font-weight:600;margin:2px 0}.full{color:#0c6a5f;margin:2px 0}.rest,.note{color:#4d6265;font-size:14px;margin:6px 0}
.row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}figure{margin:0;min-width:0}figure.wide{grid-column:span 2}
img{display:block;width:100%;height:auto;max-height:78vh;object-fit:contain;object-position:left top;border-radius:6px;background:#e1e6dd}figcaption{font-size:13px;line-height:1.4;padding-top:4px;overflow-wrap:anywhere}figcaption b{color:#a84312}figcaption span{color:#4d6265}
@media(min-width:760px){.row{grid-template-columns:repeat(4,minmax(0,1fr))}}
</style></head><body data-sha="${html(sha)}"><header><h1>PR ${number} 截圖牆</h1><p>${html(title)}</p><a href="${pr}">回 PR</a><a href="knowledge-city.html">進入預覽島嶼</a></header><main>
<p class="note">取自倉庫現有的驗收截圖，沒有另外拍。標「沿用」的圖早於這次改動，只能當參考。版本 ${html(sha.slice(0,8))}</p>
${plan.shared.length?`<p class="note">也改到共用檔：${html(plan.shared.join('、'))}。其他場館可能受影響，這裡沒有逐館列圖。</p>`:''}${body}</main></body></html>
`;
}
