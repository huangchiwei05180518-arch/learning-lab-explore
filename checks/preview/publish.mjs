// Puts one pull request on the preview branch, or takes it off. Only Git
// objects are written: nothing is checked out and main is never touched.
//   node checks/preview/publish.mjs add     (PR, HEAD_SHA, BASE_SHA, TITLE, REPO, PREVIEW_ROOT)
//   node checks/preview/publish.mjs remove  (PR)
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,appendFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {convert,textual,SITE} from './rewrite.mjs';
import {choose,render,isProof} from './wall.mjs';

const BRANCH='pr-preview',WALL='screenshot-wall.html';
const git=(args,{input,env,quiet}={})=>execFileSync('git',['-c','core.quotepath=off',...args],
  {input,env:{...process.env,...env},encoding:'utf8',maxBuffer:1<<28,stdio:['pipe','pipe',quiet?'ignore':'inherit']}).trimEnd();
const lines=s=>s?s.split('\n'):[];

export function tree({number,head,base,title,repo,root,entry}){
  // The host caches an address for minutes. A folder per version is new at
  // once, and never mixes modules from two versions.
  const version=head.slice(0,8),address=`${root}${entry}/${version}/`,path=new URL(address).pathname;
  const files=lines(git(['ls-tree','-r',head])).map(l=>{const [meta,name]=l.split('\t'),[mode,,sha]=meta.split(' ');return {mode,sha,name};})
    .filter(f=>!f.name.startsWith('.github/'));
  const changed=lines(git(['diff','--name-only','--diff-filter=d',`${base}...${head}`]));
  const needle=SITE.slice(1,-1),hits=new Set(lines(git(['grep','-lI',needle,head,'--'],{quiet:true})).map(l=>l.slice(head.length+1)));
  const dir=mkdtempSync(join(tmpdir(),'preview-')),index={GIT_INDEX_FILE:join(dir,'index')};
  try{
    git(['read-tree',head],{env:index});
    const swap=[];
    for(const f of files){
      if(f.mode==='120000'||!(f.name.endsWith('.html')||hits.has(f.name)&&textual(f.name)))continue;
      const old=git(['cat-file','blob',f.sha]),next=convert(f.name,old,path);
      if(next!==old)swap.push(`${f.mode} ${git(['hash-object','-w','--stdin'],{input:next})}\t${f.name}`);
    }
    const plan=choose({changed,images:files.map(f=>f.name)});
    const shown=[...plan.loose,...plan.venues.flatMap(v=>v.slots.flatMap(s=>s.shots))].filter(s=>!s.fresh);
    const dates=Object.fromEntries(shown.map(s=>[s.path,git(['log','-1','--format=%cs',head,'--',s.path])]));
    const wall=convert(WALL,render({plan,number,title,sha:head,repo,dates}),path);
    swap.push(`100644 ${git(['hash-object','-w','--stdin'],{input:wall})}\t${WALL}`);
    for(const p of lines(git(['ls-files'],{env:index})))if(p.startsWith('.github/'))swap.push(`0 ${'0'.repeat(40)}\t${p}`);
    git(['update-index','--index-info'],{env:index,input:swap.join('\n')+'\n'});
    const site=git(['write-tree'],{env:index});
    return {id:git(['mktree'],{input:`040000 tree ${site}\t${version}\n`}),version,plan,changed,address,wall:address+WALL,rewritten:swap.length};
  }finally{rmSync(dir,{recursive:true,force:true});}
}

// The branch is one commit without history, so a removed preview is gone. A
// push loses the race when another pull request lands first, and tries again.
export function put(entry,subtree,{open,remote='origin',tries=6}={}){
  for(let n=1;;n++){
    const old=git(['ls-remote',remote,'refs/heads/'+BRANCH]).split('\t')[0];
    if(old)git(['fetch','-q','--depth=1',remote,old]);
    const rows=old?lines(git(['ls-tree',old])).filter(l=>{
      const name=l.split('\t')[1],pr=name.match(/^pr-(\d+)$/)?.[1];
      return pr&&name!==entry&&(!open||open.has(Number(pr)));
    }):[];
    if(!old&&!subtree)return [];
    if(subtree)rows.push(`040000 tree ${subtree}\t${entry}`);
    const note=git(['hash-object','-w','--stdin'],{input:'# PR 預覽\n\n由 `.github/workflows/pr-preview.yml` 自動產生，請勿手動修改。PR 關閉後會移除對應資料夾。\n'});
    const root=git(['mktree'],{input:[...rows,`100644 blob ${note}\tREADME.md`].join('\n')+'\n'});
    const who={GIT_AUTHOR_NAME:'github-actions[bot]',GIT_AUTHOR_EMAIL:'41898282+github-actions[bot]@users.noreply.github.com'};
    const commit=git(['commit-tree',root,'-m',`Preview ${rows.length} open pull request(s)`],
      {env:{...who,GIT_COMMITTER_NAME:who.GIT_AUTHOR_NAME,GIT_COMMITTER_EMAIL:who.GIT_AUTHOR_EMAIL}});
    try{
      git(['push','-q',`--force-with-lease=refs/heads/${BRANCH}:${old}`,remote,`${commit}:refs/heads/${BRANCH}`]);
      return rows.map(r=>r.split('\t')[1]);
    }catch(error){
      if(n>=tries)throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,n*1500);
    }
  }
}

// Conflicted pull requests close without running a workflow, so each run also
// drops the folders of any that are no longer open.
async function opened(repo,token){
  const found=new Set();
  for(let page=1;;page++){
    const r=await fetch(`https://api.github.com/repos/${repo}/pulls?state=open&per_page=100&page=${page}`,
      {headers:{authorization:'Bearer '+token,accept:'application/vnd.github+json'}});
    if(!r.ok)throw new Error('Open pull requests: '+r.status);
    const list=await r.json();
    list.forEach(p=>found.add(p.number));
    if(list.length<100)return found;
  }
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const {PR,HEAD_SHA,BASE_SHA,TITLE='',REPO,PREVIEW_ROOT,GITHUB_TOKEN,GITHUB_OUTPUT}=process.env,number=Number(PR);
  if(!Number.isInteger(number)||number<1)throw new Error('PR number');
  const entry='pr-'+number,open=await opened(REPO,GITHUB_TOKEN);
  if(process.argv[2]==='add'){
    const made=tree({number,head:HEAD_SHA,base:BASE_SHA,title:TITLE,repo:REPO,root:PREVIEW_ROOT,entry});
    console.log('On the branch:',put(entry,made.id,{open:open.add(number)}).join(', '));
    const pages=made.changed.filter(p=>/^[^/]+\.html$/.test(p)).slice(0,8);
    const out={address:made.address,wall:made.wall,pages:JSON.stringify(pages),
      venues:JSON.stringify(made.plan.venues.map(v=>({name:v.name,missing:v.missing,shots:v.slots.reduce((n,s)=>n+s.shots.length,0)}))),
      loose:made.plan.loose.length};
    console.log(out,made.rewritten,'files rewritten');
    if(GITHUB_OUTPUT)appendFileSync(GITHUB_OUTPUT,Object.entries(out).map(([k,v])=>`${k}=${v}\n`).join(''));
  }else if(process.argv[2]==='remove'){
    open.delete(number);
    console.log('Left on the branch:',put(entry,null,{open}).join(', ')||'none');
  }else throw new Error('add or remove');
}
