// node checks/island/learning/kit/build.mjs /tmp/island-notebook
import {strict as assert} from 'node:assert';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {extract} from './extract.mjs';
import {render} from './render.mjs';
const out=process.argv[2];
assert.ok(out&&resolve(out)!==process.cwd(),'Give a separate output folder');
const book=extract();
const {base,groups,cases,diagrams,cards,voice,source}=book;
const href=path=>new URL(path,base).href;
mkdirSync(out,{recursive:true});
const save=(name,text)=>writeFileSync(join(out,name),text);
const csv=(name,keys,rows)=>{
  const quote=s=>{
    const cell=String(s??'');
    assert.ok(!/^\s*[=+@-]/.test(cell),cell);
    return '"'+cell.replaceAll('"','""')+'"';
  };
  assert.ok(rows.every(r=>r.length===keys.length));
  save(name+'.csv','\ufeff'+[keys,...rows].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n');
};
save('kit.json',JSON.stringify(book,null,2)+'\n');
csv('trials',['位置 ID','島上目標 ID','對照代號','設備','問題','唯一變因','保持相同','先','再','單位','先讀到','再讀到','核對理由','上島操作','限制','程式依據','入口'],cases.map(c=>{
  const g=groups.find(r=>r.key===c.group);
  return [c.group,g.goal,c.id,g.label,c.question,c.variable,c.kept,...c.data.map(r=>r.label),c.unit,
    ...c.data.map(r=>r.value.toFixed(c.digits)),c.why,c.retry,g.scope,book.siteRoot+g.model,href(g.href)];
}));
csv('illustrations',['原始 ID','圖解','地點 ID','觀察題草案','核對要點','原圖解','原圖解來源區'],
  diagrams.map(r=>[r.id,r.name,r.at.join(' '),r.observe,r.check,href(r.href),href(r.credits)]));
csv('terms',['共用 ID','正式詞名','現場異名','原有別名','地點 ID','原卡','原卡資料依據'],
  cards.map(c=>[c.id,c.name,c.terms.join('、'),c.aliases,c.at.join(' '),href(c.href),c.reference]));
csv('credits',['共用 ID','名稱','站內素材','原替代文字','原圖署名','來源','原授權標示','授權網址','備註'],
  cards.flatMap(c=>c.images.map(p=>[c.id,c.name,p.path,p.alt,p.credit,p.source,p.licenseLabel,p.license,p.photoNote||(!p.credit?'站內示意。無獨立授權欄，沿原卡查看。':'')])));
csv('scripts',['設備 ID','樓層','島上顯示名','開場看哪裡','操作提示','回想核對','dot 核定逐字稿','起司原聲','已登記','核對來源版本'],
  voice.map(c=>[c.id,c.floor,c.title,c.look,c.do,c.confirm,'','',c.track?'已登記':'未登記',source]));
render(out);
console.log({source,examples:cases.length,cards:cards.length,diagrams:diagrams.length,voice:voice.length,
  photos:cards.flatMap(c=>c.images).filter(s=>s.credit).length,hasAudio:voice.filter(v=>v.track).length});
