import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {rewrite,hide,convert,tag} from './rewrite.mjs';
import {choose,render,view} from './wall.mjs';
import {tree,put} from './publish.mjs';

// 1. Links move, other addresses stay.
const base='/o/r/pr-preview/pr-7/';
assert.equal(rewrite('<a href="/learning-lab-explore/a.html">',base),`<a href="${base}a.html">`);
assert.equal(rewrite("x==='/learning-lab-explore/'+f",base),`x==='${base}'+f`);
assert.equal(rewrite('?returnTo=%2Flearning-lab-explore%2Fm.html',base),'?returnTo=%2Fo%2Fr%2Fpr-preview%2Fpr-7%2Fm.html');
const pattern=rewrite('/^\\/learning-lab-explore\\/a(?:\\.html)?$/',base);
assert.ok(new RegExp(pattern.slice(1,-1)).test(base+'a.html'));
for(const same of ['https://x.github.io/learning-lab-explore/a.html','https://github.com/o/learning-lab-explore/pull/1'])assert.equal(rewrite(same,base),same);
assert.ok(hide('<!doctype html><html><head><title>a').includes('<head>'+tag));
assert.ok(hide('<!doctype html><meta charset="utf-8">').startsWith('<!doctype html>'+tag));
assert.equal(convert('a.js','1',base),'1');

// 2. The wall picks by changed venue, names gaps and never claims old pictures are new.
const proof=n=>'checks/island/proof/'+n,images=['post-office-front-1280.webp','post-office-front-390.webp','post-office-hall-1280.webp',
  'post-office-exit-lintel-1280.webp','rail-trees-1280.webp','06.webp'].map(proof).concat('checks/island/civic-landmarks/proof/school-before.png');
const post=choose({changed:['city/architecture/post-inside.min.js',proof('post-office-hall-1280.webp')],images});
assert.deepEqual(post.venues.map(v=>v.id),['post-office']);
assert.deepEqual(post.venues[0].missing,['招牌正面（沒有單獨截圖，看門前）']);
const at=id=>post.venues[0].slots.find(s=>s.id===id).shots;
assert.deepEqual([at('front')[0].fresh,at('inside')[0].fresh,at('back').length,at('phone')[0].width],[false,true,1,390]);
assert.equal(choose({changed:['city/architecture/school.js'],images}).venues[0].missing.length,5,'an old picture fills no slot');
assert.deepEqual(choose({changed:['README.md'],images}).venues,[]);
assert.deepEqual(choose({changed:[proof('06.webp')],images}).loose.map(s=>s.name),['06']);
assert.deepEqual(choose({changed:['knowledge-city.html'],images}).shared,['knowledge-city.html']);
assert.equal(view('a/post-office-exit-lintel-390.webp').kind,'back');
const page=render({plan:post,number:7,title:'<script>x</script>',sha:'a'.repeat(40),repo:'o/r',dates:{[proof('post-office-front-1280.webp')]:'2027-01-02'}});
assert.ok(page.includes('&lt;script&gt;x')&&page.includes('沿用 2027-01-02')&&page.includes('缺圖：招牌正面'));

// 3. A throwaway remote: two previews, one replaced, one removed, closed ones swept.
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim(),home=mkdtempSync(join(tmpdir(),'remote-'));
try{
  git('init','-q','--bare',home);
  const head=git('rev-parse','HEAD'),made=tree({number:7,head,base:head,title:'t',repo:'o/r',root:'https://host/o/r/pr-preview/',entry:'pr-7'});
  const remote={remote:home},names=()=>git('-C',home,'ls-tree','--name-only','pr-preview').split('\n');
  const show=p=>git('-C',home,'show',`pr-preview:pr-7/${made.version}/${p}`);
  assert.deepEqual(put('pr-7',made.id,remote),['pr-7']);
  put('pr-8',made.id,remote);
  assert.deepEqual(names(),['README.md','pr-7','pr-8']);
  assert.ok(show('articles/index.html').includes(`${base}${made.version}/articles.html`)&&show('articles/index.html').includes(tag));
  assert.ok(show('screenshot-wall.html').includes('noindex'));
  const pages=git('-C',home,'ls-tree','-r','--name-only','pr-preview','pr-7').split('\n');
  assert.ok(!pages.some(p=>p.includes('/.github/')));
  const shown=new Set(git('-C',home,'grep','-l','content="noindex','pr-preview','--','pr-7/*.html').split('\n').map(l=>l.split(':')[1]));
  assert.deepEqual(pages.filter(p=>p.endsWith('.html')&&!shown.has(p)),[]);
  put('pr-8',null,remote);
  assert.deepEqual(names(),['README.md','pr-7']);
  put('pr-9',made.id,{...remote,open:new Set([9])});
  assert.deepEqual(names(),['README.md','pr-9'],'closed without a run');
  put('pr-9',null,remote);
  assert.deepEqual(names(),['README.md']);
  assert.equal(git('-C',home,'rev-list','--count','pr-preview'),'1');
  console.log('OK links, wall, publish, replace, sweep and removal;',pages.length,'files,',shown.size,'pages hidden from search');
}finally{rmSync(home,{recursive:true,force:true});}
