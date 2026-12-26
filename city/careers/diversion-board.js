import {lanes,closed,size,free} from './diversion-model.js';

const rows=[68,260];
const paint=['#60e5cf','#ffcf70'];
const xAt=n=>476-n*66;
const route=(i,x,end)=>`M${x} 164H108 C174 164 132 ${rows[i]} 211 ${rows[i]} H${end}`;

function defs(){
  return `<defs>
    <linearGradient id="ground" x2=".32" y2="1">
      <stop stop-color="#326064"/><stop offset="1" stop-color="#204451"/>
    </linearGradient>
    <linearGradient id="car" x2="0" y2="1">
      <stop stop-color="#ffffff" stop-opacity=".5"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#08273e" stop-opacity=".33"/>
    </linearGradient>
    <pattern id="stripe" patternUnits="userSpaceOnUse" width="18" height="16" patternTransform="rotate(33)">
      <rect width="18" height="16" fill="#fff7de"/><rect width="9" height="16" fill="#e55627"/>
    </pattern>
    <g id="halt" stroke="#17283b" stroke-width="3">
      <path d="M-20 -15H-12V14H-20Z M12 -15H20V14H12Z" fill="#cadaee"/>
      <rect x="-29" y="-9" width="58" height="18" rx="3" fill="url(#stripe)"/>
      <circle cx="-16" cy="-18" r="5" fill="#ffce64"/><circle cx="16" cy="-18" r="5" fill="#ffce64"/>
    </g>
    <g id="tree">
      <ellipse cx="6" cy="8" rx="17" ry="13" fill="#071827" opacity=".4"/>
      <circle r="15" fill="#236457"/><circle cx="-2" cy="-3" r="13" fill="#559665"/>
      <circle cx="-5" cy="-7" r="8" fill="#90ba76"/>
      <path d="m0 4 -2 -6 5 -5" stroke="#ecefb0" stroke-opacity=".55" fill="none" stroke-width="2"/>
    </g>
    <g id="auto">
      <rect x="-26" y="-13" width="56" height="34" rx="11" fill="#020d1e" opacity=".6"/>
      <path d="M-17-16h9m17 0h8m-34 32h9m17 0h8" stroke="#000d1f" stroke-width="5" stroke-linecap="round"/>
      <rect x="-26" y="-15" width="52" height="30" rx="9" fill="currentColor" stroke="#142333" stroke-width="2"/>
      <rect x="-26" y="-15" width="52" height="30" rx="9" fill="url(#car)"/>
      <rect x="-18" y="-12" width="33" height="24" rx="6" fill="#193047"/>
      <path d="M9-10 14-6V6L9 10Z" fill="#92c5db"/><path d="M-16-7V7" stroke="#567f9e" stroke-width="3"/>
      <rect x="-11" y="-10" width="17" height="20" rx="4" fill="currentColor"/>
      <path d="M23-10v5m0 10v5" stroke="#fffbd5" stroke-linecap="round" stroke-width="4"/>
      <path d="M-24-9v5m0 8v5" stroke="#d73a3f" stroke-width="4"/>
    </g>
  </defs>`;
}

function lane(s,i){
  const y=rows[i],color=paint[i],blocked=closed(s,i),n=free(s,i);
  const slots=Array.from({length:s.limit[i]},(_,j)=>{
    const x=xAt(j);
    const frame=`<rect x="${x-29}" y="${y-21}" width="58" height="42" stroke="${color}" stroke-width="2.3"
      rx="8" fill="${color}" fill-opacity=".08" stroke-dasharray="${j<s.taken[i]?'0':'6 5'}"/>`;
    return frame+(j<s.taken[i]?`<use href="#auto" x="${x}" y="${y}" color="${color}"/>`:'');
  }).join('');
  return `<g>
    <path d="M61 ${y}H200" stroke="${color}" fill="none" stroke-width="3" stroke-dasharray="3 8"/>
    <rect x="13" y="${y-25}" width="95" height="50" rx="18" fill="#102336" stroke="${color}" stroke-width="2"/>
    <text x="60" y="${y+10}" fill="${color}" text-anchor="middle" font-weight="850" font-size="29">${lanes[i]} · ${n}</text>
    ${slots}
    ${blocked?`<use href="#halt" transform="translate(215 ${y}) rotate(-90)"/>`:
      `<path d="m200 ${y-10} 12 10 -12 10m14 -20 12 10 -12 10" stroke="${color}" stroke-width="5" stroke-linejoin="round" fill="none"/>`}
  </g>`;
}

function convoy(s,pending){
  return Array.from({length:size(s)},(_,j)=>{
    const x=94-j*59;
    if(pending==null)return `<use href="#auto" color="#f9efe2" x="${x}" y="164"/>`;
    const path=route(pending,x,xAt(s.taken[pending]+j));
    return `<g><use href="#auto" color="#fff1de"/><animateMotion path="${path}" dur=".9s" rotate="auto" fill="freeze"/></g>`;
  }).join('');
}

export function board(s,pending){
  const ways=lanes.map((_,i)=>route(i,0,542)).join(' ')+' M90 164H540';
  const title=lanes.map((key,i)=>key+' 餘 '+free(s,i)+' 格'+(closed(s,i)?'，暫封':'')).join('。');
  return `<svg class="fork-board" viewBox="0 0 540 328" role="img" aria-label="車棋分流台。${title}。白色車棋 ${size(s)} 枚。">
    ${defs()}
    <rect width="540" height="328" fill="url(#ground)"/>
    <path d="M-15 15H333Q375 15 403 -7 M368 328L399 310H565M203 95L240 127H432Q449 127 457 110L473 89M34 0L147 145 M40 328L160 196"
       stroke="#bbd7ba" stroke-opacity=".4" stroke-width="9" fill="none"/>
    <path d="M0 164H550" stroke="#101d31" stroke-width="67"/>
    <path d="${ways}" stroke="#132638" stroke-width="71" fill="none"/>
    <path d="${ways}" stroke="#839c9f" stroke-width="64" fill="none"/>
    <path d="${ways}" stroke="#24364b" stroke-width="56" fill="none"/>
    <path d="M175 164H540" stroke="#ccd9db" stroke-width="3" stroke-dasharray="16 11"/>
    ${[[14,16,1],[178,18,.9],[203,10,.75],[502,21,1],[237,112,.78],[263,120,.66],[391,116,.77],
      [488,120,1],[514,113,.77],[14,312,.91],[128,292,1.13],[141,311,.83],[386,213,.72],[404,207,.63],
      [258,216,.8],[428,309,1],[453,314,.7]].map(([x,y,k])=>`<use href="#tree" transform="translate(${x} ${y}) scale(${k})"/>`).join('')}
    <use href="#halt" transform="translate(265 164) rotate(-90)"/>
    <use href="#halt" transform="translate(430 164) rotate(90)"/>
    <rect x="286" y="141" width="123" height="46" rx="10" fill="#562d28" stroke="#ff9768" stroke-width="2"/>
    <text x="347" y="173" text-anchor="middle" fill="#ffdeb7" font-size="26" font-weight="800">事故卡</text>
    ${lane(s,0)}${lane(s,1)}
    ${pending==null?'':`<path d="${route(pending,100,xAt(s.taken[pending]))}" fill="none" stroke="${paint[pending]}" stroke-width="6" stroke-dasharray="5 9"/>`}
    ${convoy(s,pending)}
  </svg>`;
}
