import {stops,price} from './patrol-model.js';

// Small, original landmarks. The car sits on the current stop in place of
// the landmark symbol, leaving the name on the board throughout a move.
const icons=[
  '<path fill="#ecf7ff" d="M9 11h30v16H9z"/><path fill="#5e9fcd" d="M7 8h34v5H7zM13 16h6v7h-6zm16 0h6v7h-6z"/><path fill="#f9bd4d" d="m24 4 6 2v5q0 6-6 8-6-2-6-8V6z"/><path d="M23 21h2v6h-2z"/>',
  '<path fill="#5f8d81" d="m8 9 16-5 16 5v16l-16-4-16 4z"/><path fill="#fff7cd" d="M5 7q10-4 19 2 9-6 19-2v18q-10-4-19 2-9-6-19-2z"/><path fill="none" d="M24 9v18M10 12l8 1m-8 4 8 1m12-5 8-1m-8 6 8-1"/>',
  '<path fill="#fff2ca" d="M7 13h34v14H7z"/><path fill="#d26b45" d="M9 8h30l5 7H4z"/><path fill="#ffe3a7" d="M17 10l7-7 7 7v17H17z"/><circle cx="24" cy="12" r="4.2" fill="white"/><path d="M24 10v2h2m-15 7h2v4h-2zm24 0h2v4h-2zm-13 2h4v6h-4z"/>',
  '<path fill="#ffc56b" d="M9 11h30v16H9z"/><path fill="#fff" d="M9 6h30l5 9H4z"/><path fill="#e06954" d="m9 6-5 9h8l3-9zm12 0-1 9h8l-1-9zm12 0 3 9h8l-5-9z"/><path fill="#6eabaa" d="M13 18h22v5H13z"/>',
  '<path stroke-width="3" d="M15 20v7m16-9v9"/><path fill="#77af5b" d="M5 21 15 4l10 17z"/><circle fill="#459f77" cx="31" cy="13" r="10"/><path stroke="#305946" d="M31 14v10m0-6 4-4M5 27h38"/>'
];
const car='<path fill="#f5fbfd" d="m4 16 9-2 6-8h12l6 8 6 2v7H4z"/><path fill="#298bc4" d="M5 17h37v4H5zM20 8h4v6h-8zm7 0h3l4 6h-7z"/><path fill="#db5252" d="M21 3h7v3h-7z"/><circle cx="12" cy="24" r="4"/><circle cx="35" cy="24" r="4"/>';
const icon=shape=>`<svg aria-hidden="true" viewBox="0 0 48 30" stroke="#183c47" fill="#183c47" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${shape}</svg>`;
const position=([,x,y])=>'left:'+x/3.6+'%;top:'+y/3.04+'%';
const coast=`<defs>
  <pattern id="water" patternUnits="userSpaceOnUse" width="27" height="17">
    <path d="M1 4q4 3 8 0t8 0M12 12q3 2 6 0t6 0" stroke="#b5f4e4" opacity=".48" fill="none"/>
  </pattern>
  <pattern id="land" patternUnits="userSpaceOnUse" width="70" height="59" patternTransform="rotate(20)">
    <rect width="70" height="59" fill="#bdd59a"/>
    <path d="M2 0v59M0 22h70m-37 0v37" stroke="#e0e6bc" stroke-width="6"/>
    <path d="M11 10h26m2 23h15m-44 9h9" stroke="#abc590" stroke-width="10" stroke-linecap="round"/>
  </pattern>
  <g id="tree"><ellipse rx="6" ry="3" cy="5" fill="#63895e"/><circle r="6" fill="#589566"/><circle cx="-2" cy="-2" r="4" fill="#82b962"/></g>
</defs>
<rect width="360" height="304" fill="url(#water)"/>
<path d="M52 88q44-6 58-61t102-10q32 22 74 24t40 57q-6 26 27 42t-20 53q-33 11-39 48t-52 27q-29-12-53 18t-81-18Q85 246 51 239T26 192Q42 172 17 157T6 114Q21 93 52 88Z" fill="url(#land)" stroke="#ffe6ac" stroke-width="8"/>
${[[114,49],[104,59],[249,50],[259,61],[269,54],[58,211],[50,204],[255,248],[265,241],[137,199],[231,114],[138,112],[130,105],[224,197],[284,101],[273,97],[225,203]].map(([x,y])=>`<use href="#tree" x="${x}" y="${y}"/>`).join('')}
<g stroke="#edfdfd" fill="#fff9e6" stroke-width="2"><path d="M19 56h25l-4 5H24zM30 51V36l-9 15z"/><path d="M304 267h26l-4 5h-18zM315 262v-16l10 16z"/></g>`;

function road(s,[a,b,n]){
  const [,x,y]=stops[a],[,u,v]=stops[b];
  const used=s.path.some((id,i,list)=>i&&((id===a&&list[i-1]===b)||(id===b&&list[i-1]===a)));
  const active=n&&(a===s.at||b===s.at);
  const color=used?'#2d7b74':active?'#354b60':'#63777d';
  return `<path d="M${x} ${y}L${u} ${v}" stroke="#fcf3d8" stroke-width="19"/>
    <path d="M${x} ${y}L${u} ${v}" stroke="${n?color:'#aa5b40'}" stroke-width="14"/>
    <path d="M${x} ${y}L${u} ${v}" stroke="${used?'#8ffad4':'white'}" stroke-dasharray="${n?'5 6':'1 4'}" stroke-width="${used?4:2}"/>
    <g transform="translate(${(x+u)/2} ${(y+v)/2})">
      <circle r="12.4" fill="${n?'#fffaf0':'#a52e28'}" stroke="${n?color:'#ffeccb'}" stroke-width="2"/>
      <text y="6" fill="${n?'#192f42':'white'}" font-weight="850" text-anchor="middle" font-size="18">${n||'×'}</text>
    </g>`;
}

export function mapBoard(s,pending,button){
  const links=s.roads.map(([a,b,n])=>stops[a][0]+'到'+stops[b][0]+(n?n+' 步':'封閉'));
  const tiles=stops.map(([name],i)=>{
    const cost=price(s,i),current=i===s.at;
    const open=s.phase==='play'&&cost>0&&cost<=s.remaining;
    const visited=i!==0&&s.path.includes(i);
    const label=name+(current?'，目前位置':visited?'，已到過':'')+(cost?'，'+cost+' 步':'');
    const symbol=current&&pending===null?car:icons[i];
    return button('walk-link',icon(symbol)+'<span>'+name+'</span>',
      `class="route-place${current?' here':''}${open?' open':''}${visited?' visited':''}" data-value="${i}" style="${position(stops[i])}" aria-label="${label}" ${open&&pending===null?'':'disabled'}`);
  });
  const moving=pending===null?'':`<div class="patrol-car" style="${position(stops[pending])};--ox:${stops[s.at][1]/3.6}%;--oy:${stops[s.at][2]/3.04}%">${icon(car)}</div>`;
  return `<div class="route-map" role="group" aria-label="巡邏棋盤">
    <svg viewBox="0 0 360 304" role="img" aria-label="${links.join('，')}">${coast}${s.roads.map(r=>road(s,r)).join('')}</svg>
    ${tiles.join('')}${moving}</div>`;
}
