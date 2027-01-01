// The public reader is the only editable copy of the lesson. Project its
// indexed headings, inline term and vector covers for the existing catalogue.
// These are reviewed, static R1.1 pages. Fail on unexpected markup.
import assert from 'node:assert/strict';

const text=html=>html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g,' ')
  .replace(/<\/?(?:p|header|section|li|dd|ol|summary|figcaption|aside|div|h\d|dt|ul|details)\b[^>]*>/g,' ')
  .replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')
  .replace(/\s+/g,' ').trim();
function inner(html,re){
  const result=html.match(re);
  assert.ok(result,'Missing '+re);
  return result[1];
}
// Reuse the author's own recall question in the portable learning kit.
export function readingCue(page){
  const block=inner(page,/<section id="observe"[^>]*>([\s\S]*?)<\/section>/);
  const observe=text(inner(block,/<p>([\s\S]*?)<\/p>/));
  const check=text(inner(block,/<details[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/));
  assert.ok(observe&&check);
  return {observe,check};
}
const credit='原創圖解・非實拍';
export function reading(row,place,tools){
  const {read,stage,insert,esc,topic,id,publishedOn,guideURL,topicURL}=tools;
  const {file,card,figure,aliases,terms}=row.reading;
  assert.match(file,/^[a-z0-9-]+\.html$/);
  for(const id of [card,figure])assert.match(id,/^[a-z0-9-]+$/);
  let page=read(file);
  const body=inner(page,/<!-- dot:R1\.1 -->([\s\S]*?)<!-- \/dot -->/);
  assert.doesNotMatch(body,/私用候選|<script|<iframe|\son\w+=/i);
  const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const key of ['sources',card,figure,'observe'])assert.ok(ids.includes(key),file+'#'+key);

  const name=text(inner(body,/<h1>([\s\S]*?)<\/h1>/));
  const summary=text(inner(body,/<p class="(?:lead|intro)">([\s\S]*?)<\/p>/));
  const content=body.slice(body.indexOf('id="'+card+'"'));
  const description=text(inner(content,/<p>([\s\S]*?)<\/p>/)).replace(/^一句話：/,'');
  const reference=inner(body,/<a href="(https:\/\/[^"]+)"/);
  const svgs=[...body.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(m=>m[0]);
  const graphic=svgs.find(s=>s.includes('id="'+figure+'"'))||
    body.slice(body.indexOf('id="'+figure+'"')).match(/<svg\b[\s\S]*?<\/svg>/)?.[0];
  assert.ok(graphic&&svgs.includes(graphic));
  function cover(svg,suffix=''){
    const path='assets/'+id+'/'+file.slice(0,-5)+suffix+'.svg';
    const alt=text(inner(svg,/<title\b[^>]*>(.*?)<\/title>/));
    // Carry the SVG's page-scoped text colour into its standalone preview.
    const style=page.match(/\bsvg text\{([^}]*)\}/)?.[1]||'font-family:system-ui,sans-serif';
    const fill=page.match(/\bsvg\{[^}]*\bbackground:([#a-zA-Z0-9]+)/)?.[1]||'#fcfcf7';
    const svgRoot=svg.replace(/ xmlns="http:\/\/www.w3.org\/2000\/svg"/,'')
      .replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" style="background:'+fill+'" ')
      .replace('</svg>','<style>text{'+style+'}</style></svg>');
    stage(path,svgRoot+'\n');
    return {path,alt};
  }
  const hero=cover(svgs[0]),diagram=graphic===svgs[0]?hero:cover(graphic,'-card');
  const spans=[...body.matchAll(/<(section|aside|footer|details) id="([^"]+)"/g)];
  const chapter=(title,key,s)=>({title,text:text(s),href:file+'#'+key,...(key==='sources'?{references:true}:{})});
  const sections=[chapter(name,'diagram',body.slice(0,spans[0].index))];
  const chapters={};
  for(const [i,m]of spans.entries()){
    const part=body.slice(m.index,spans[i+1]?.index);
    const key=m[2],title=key===card?row.term:text(inner(part,/<h2\b[^>]*>([\s\S]*?)<\/h2>/));
    sections.push(chapter(title,key,part));
    if(m[1]==='section'&&key!=='sources')chapters[key]=title;
  }
  const meta={topic:id,type:'article',publishedOn,aliases:[...new Set([row.subject,row.term,...aliases])]};
  const listing={type:'article',id:file,href:file,name,summary,topic,aliases:meta.aliases,src:hero.path,credit};
  const teaser=description.split('。')[0]+'。';
  const word={
    id:card,topic:id,kind:'mechanism',name:row.term,label:topic,aliases:terms.join(' '),
    description,teaser:name,article:file+'#'+figure,articleTitle:name,reference,diagram
  };
  const entry={
    type:'card',id:card,href:'articles.html?content=card&card='+card+'#found-card-'+card,
    name:row.term,summary:teaser,detail:description,aliases:[...terms,row.subject+'圖解'],topic,src:diagram.path,credit
  };
  // The topic guide and the article share a specific stop, including on a
  // no-script visit. The lab's return controller can replace the first link.
  const nav='<div class="article-header" role="navigation" aria-label="閱讀導覽">'+
    '<span data-article-context><a href="'+guideURL+'#'+row.id+'">回三站導覽</a></span>'+
    '<a href="'+topicURL+'">'+topic+'</a>'+
    '<a data-go-site href="'+esc(place.href)+'">'+esc(place.name)+' →</a></div>';
  let quick='<div id="top" class="article-classification" data-reading-article="'+file+'"></div>';
  if(!/<summary>[^<]*目錄/.test(body)){
    const links=Object.entries(chapters).filter(([k])=>k!=='observe').map(
      ([k,v])=>'<a href="#'+k+'">'+esc(v)+'</a>');
    quick+='<details class="reading-index"><summary>圖解目錄</summary>'+links.join('')+
      '<a href="#'+card+'">詞卡 · '+esc(row.term)+'</a><a href="#observe">觀察題</a><a href="#sources">來源</a></details>';
  }
  page=insert(page,'reading-meta','\n<title>'+esc(name)+'｜知識實驗室</title>\n<meta name="description" content="'+esc(summary)+'">\n');
  page=insert(page,'reading-nav',nav);
  page=insert(page,'reading-start',quick);
  stage(file,page);
  return {file,card,meta,listing,sections,word,entry,resume:{href:file,name,chapters}};
}
