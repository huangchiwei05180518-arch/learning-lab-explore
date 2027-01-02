// Keeps one comment per pull request up to date.
//   node checks/preview/comment.mjs ready|removed
import {pathToFileURL} from 'node:url';
const MARK='<!-- pr-preview -->';
const json=(s,or)=>{try{return JSON.parse(s);}catch{return or;}};
const code=s=>'`'+String(s).replace(/[`\r\n]/g,' ')+'`';
export function body(state,env){
  const sha=(env.HEAD_SHA||'').slice(0,8);
  if(state==='removed')return `${MARK}\n### PR 預覽已移除\n\n這個 PR 已關閉，預覽和截圖牆都已刪除。看過的網址在主機快取裡可能再留二十分鐘左右，甚至更久。\n`;
  const pages=json(env.PAGES,[]),venues=json(env.VENUES,[]),problems=json(env.PROBLEMS,null),loose=Number(env.LOOSE)||0;
  const link=p=>`[${p.replace(/[[\]]/g,'')}](${env.ADDRESS}${encodeURI(p)})`;
  const list=venues.map(v=>`- ${v.name}：${v.shots} 張${v.missing.length?'，缺'+v.missing.join('、'):''}`);
  if(loose)list.push(`- 這次新增的其他截圖：${loose} 張`);
  const check=problems===null?'手機寬開頁檢查沒有完成，請看 Actions 紀錄。':
    problems.length?'**手機寬開頁檢查發現問題：**\n'+problems.map(p=>'- '+code(p)).join('\n'):'手機寬（390）開頁檢查通過：島嶼、轉址、截圖牆都打得開，連結沒有跳回正式站。';
  return `${MARK}
### PR 預覽

- [進入預覽島嶼](${env.ADDRESS}knowledge-city.html)
- [截圖牆](${env.WALL})
${pages.filter(p=>p!=='knowledge-city.html').length?'- 這次改到的頁面：'+pages.filter(p=>p!=='knowledge-city.html').map(link).join('、')+'\n':''}
第一次開會先看到 raw.githack.com 的提醒頁，按「Open the page」就會進來，同一個瀏覽器一天一次。

**截圖牆內容**

${list.join('\n')||'- 這個 PR 沒有改到場館，也沒有新增截圖。'}

${check}

版本 ${code(sha)}，更新後舊連結會失效，請從這則留言點。預覽不是正式站，護照與進度不會互通，關閉 PR 後會自動移除。模擬手機寬不等於實機驗收。
`;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const {REPO,PR,GITHUB_TOKEN}=process.env,text=body(process.argv[2],process.env);
  const api=async(path,method='GET',data)=>{
    const r=await fetch(`https://api.github.com/repos/${REPO}/${path}`,{method,body:data&&JSON.stringify(data),
      headers:{authorization:'Bearer '+GITHUB_TOKEN,accept:'application/vnd.github+json'}});
    if(!r.ok)throw new Error(`${method} ${path}: ${r.status} ${await r.text()}`);
    return r.json();
  };
  let mine;
  for(let page=1;!mine;page++){
    const list=await api(`issues/${Number(PR)}/comments?per_page=100&page=${page}`);
    mine=list.find(c=>c.user.login==='github-actions[bot]'&&c.body.startsWith(MARK));
    if(list.length<100)break;
  }
  if(mine)await api('issues/comments/'+mine.id,'PATCH',{body:text});
  else if(process.argv[2]!=='removed')await api(`issues/${Number(PR)}/comments`,'POST',{body:text});
}
