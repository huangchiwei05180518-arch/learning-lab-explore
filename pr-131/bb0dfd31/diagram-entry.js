// A published diagram exposes #diagram as its first indexed section.
// Use the catalogue ID even when it differs from the reader (e.g. forest).
export function diagramEntry(id){
  if(typeof knowledgeArticleSections==='undefined')return;
  const first=knowledgeArticleSections[id]?.[0];
  if(first&&/^[a-z0-9-]+\.html#diagram$/.test(first.href))return first;
}

export function diagrams(){
  if(typeof knowledgeArticleListings==='undefined')return [];
  return knowledgeArticleListings.filter(item=>diagramEntry(item.id));
}

export function findDiagram(file){
  return diagrams().find(item=>item.id===file||diagramEntry(item.id).href===file+'#diagram');
}
