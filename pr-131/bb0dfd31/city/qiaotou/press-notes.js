// Read the existing apparatus notes only when the visitor requests them.
// Copy text and HTTPS citations only, never the second canvas or its script.
export async function mount(root){
  const src=new URL('qiaotou-experiment.html',location.href);
  const file=await fetch(src,{mode:'same-origin'});
  if(!file.ok)throw new Error('Missing exhibit notes');
  const doc=new DOMParser().parseFromString(await file.text(),'text/html');
  const paragraphs=doc.querySelectorAll('.experiment-more > p');
  const notes=document.createDocumentFragment();
  let cited=false;
  for(const p of paragraphs){
    const line=document.createElement('p');
    for(const node of p.childNodes){
      if(node.nodeName==='A'){
        const url=new URL(node.getAttribute('href'),src);
        if(url.protocol!=='https:')continue;
        const a=document.createElement('a');
        a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=node.textContent;
        line.append(a);
        cited=true;
      }else line.append(node.textContent);
    }
    notes.append(line);
    if(cited)break;
  }
  if(!cited)throw new Error('Missing attribution');
  if(root.isConnected)root.replaceChildren(notes);
}
