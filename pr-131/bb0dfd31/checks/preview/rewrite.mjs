// The site is written for one address. A preview lives under another one, so
// its copy needs root-relative links moved and search engines turned away.
export const SITE='/learning-lab-explore/';
const escape=s=>s.replaceAll('/','\\/');
const before='(?<![\\w.%-])';   // leaves https://host/learning-lab-explore/ alone
export function rewrite(text,base){
  return text
    .replace(new RegExp(before+SITE,'g'),()=>base)
    .replaceAll(escape(SITE),()=>escape(base))
    .replaceAll(encodeURIComponent(SITE),()=>encodeURIComponent(base));
}
export const tag='<meta name="robots" content="noindex,nofollow">';
export function hide(html){
  const at=html.match(/<head\b[^>]*>/i)||html.match(/<!doctype[^>]*>/i);
  const end=at?at.index+at[0].length:0;
  return html.slice(0,end)+tag+html.slice(end);
}
export const textual=path=>/\.(html|js|mjs|css|json|svg)$/.test(path)&&!path.startsWith('checks/');
export function convert(path,text,base){
  const moved=textual(path)?rewrite(text,base):text;
  return /\.html$/.test(path)?hide(moved):moved;
}
