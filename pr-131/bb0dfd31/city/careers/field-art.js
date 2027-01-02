// Original museum prints. No maps, target geometry or real-world scaling.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const scene=(label,content,a='#2d787f',b='#ffd28c')=>`<svg viewBox="0 0 480 252" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" overflow="hidden">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <linearGradient id="skin" x2=".15" y2="1"><stop stop-color="#fff5da"/><stop offset=".52" stop-color="#ead7ad"/><stop offset="1" stop-color="#928d7e"/></linearGradient>
    <pattern id="grid" patternUnits="userSpaceOnUse" width="24" height="24"><path d="M24 0H0V24" fill="none" stroke="#cbe5e2" stroke-opacity=".18"/></pattern>
    <radialGradient id="hot"><stop stop-color="#fffddd"/><stop offset=".31" stop-color="#ffdc79"/><stop offset=".54" stop-color="#ff6b3b"/><stop offset=".77" stop-color="#df2478" stop-opacity=".7"/><stop offset="1" stop-color="#b31388" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="480" height="252" fill="url(#sky)"/>
  ${content}
</svg>`;

function woods(n){
  return repeat(n,i=>`<path d="M${i*23-12} 183l16 -${24+i%5*7} 15 ${24+i%5*7}Z" fill="${i%3?'#436962':'#53776a'}"/>`);
}
const mountains=`<path d="M0 133 94 75 117 86 147 83 218 129 294 71 352 115 450 61 480 81V200H0" fill="#729695"/>
  <path d="m271 89 23-18 25 19-20-9-7 5-5-5Z" fill="#daebcc"/>
  <path d="M0 111Q58 91 172 143T393 114L480 89V190H0" fill="#487572"/>`;
const winds=`<g fill="#fff5cf" fill-opacity=".65">
  <path d="M10 58h157l-16-4h-32l-12-8H72l-17 8H34Z"/>
  <path d="M263 29h140l-16-3h-32l-7-7h-28l-9 6h-28Z"/></g>`;
export function courtyard(){
  const hall=`<path d="M-58 119Q24 71 91 106L155 125 155 185H0Z" fill="#233f44"/>
    <path d="M0 99Q63 80 161 127L153 134Q58 97 0 118Z" fill="#506e6e"/>
    <path d="M0 111L154 136V183L0 200Z" fill="#c97550"/>
    <path d="M0 119 153 142V166L0 170Z" fill="#5d9b9a"/>
    ${repeat(8,i=>`<path d="M${14+i*19} ${118+i*3}v${52-i*4}" stroke="#24474b" stroke-width="4"/>`)}
    <path d="M92 134 125 138V188L92 191Z" fill="#163c44"/><path d="M96 137 113 140V187L96 189Z" fill="#32666a"/>`;
  return scene('斜陽下的展示中庭，兩間弧形屋頂展室分列兩旁',`
    <circle cx="149" cy="86" r="43" fill="#ffe3a7"/>
    ${winds}${mountains}${woods(24)}
    <path d="M0 179H480V252H0Z" fill="#749375"/>
    <path d="M220 178H260L388 252H85Z" fill="#f4d896"/>
    <path d="M0 221 480 180V193L135 252H0Z" fill="#193f4e" opacity=".22"/>
    ${hall}<g transform="translate(480) scale(-1 1)">${hall}</g>
    <path d="M181 185V115H299V186M176 140H304" fill="none" stroke="#173c44" stroke-width="6"/>
    <path d="m164 116 76-24 76 24" fill="none" stroke="#28454a" stroke-width="8"/>
    <path d="M241 98V41" stroke="#fff0cb" stroke-width="3"/><path d="M242 41h49l-10 11 10 11h-49Z" fill="#ee7347"/>
    <rect x="187" y="121" width="106" height="15" rx="2" fill="#244349"/>
    ${repeat(3,i=>`<rect x="${192+i*34}" y="125" width="28" height="7" rx="2" fill="#fcd595"/>`)}
    <path d="M239 195V208M239 219V241" stroke="#fff3cc" stroke-width="4"/>`,'#489698','#ffd495');
}

function mug(x,y,hot){
  return `<g transform="translate(${x} ${y})">
  <ellipse cx="12" cy="40" rx="79" ry="11" fill="#031735" opacity=".4"/>
  <path d="M29-19C96-48 85 26 37 21" stroke="${hot?'#fd8652':'#509dbe'}" fill="none" stroke-width="12"/>
  <path d="M-47-41H47L42 27Q42 42 0 42T-42 27Z" fill="${hot?'#f85455':'#357297'}"/>
  <ellipse cy="-41" rx="47" ry="14" fill="${hot?'#ffe6a5':'#91d5dc'}"/>
  <ellipse cy="-39" rx="39" ry="10" fill="${hot?'#fff9d5':'#285078'}"/>
  ${hot?'<ellipse cy="-9" rx="78" ry="70" fill="url(#hot)"/><path d="M-12-63Q-26-74-13-92M9-63Q-3-75 8-85" fill="none" stroke="#ffa873" stroke-width="5" stroke-linecap="round"/>':''}</g>`;
}
export function cups(right){
  return scene('紅外假色示意。'+(right?'右':'左')+'方水杯較暖，亮色區隨杯子換邊',`
    <rect width="480" height="252" fill="url(#grid)"/>
    <ellipse cx="240" cy="215" rx="217" ry="17" fill="#090e28" opacity=".5"/>
    <path d="M45 210H435" stroke="#94d9dc" opacity=".6"/>
    ${mug(134,149,!right)}${mug(339,149,right)}
    <path d="M56 46V28H92M386 28H424V46M56 190V209H92M386 209H424V190" fill="none" stroke="#a9e5de" stroke-width="3"/>
    ${repeat(8,i=>`<rect x="${158+21*i}" y="227" width="20" height="8" rx="1" fill="${['#245093','#4189c4','#a158b6','#ee397a','#ff6755','#ff9b55','#ffe585','#fffce8'][i]}"/>`)}`,'#1c3461','#201636');
}
export function catchBall(later){
  return scene('球場示意。'+(later?'手套和球在下一個位置相遇':'三個白點表示已看見的位置，虛線表示可能落點'),`
    ${winds}<circle cx="367" cy="53" r="29" fill="#fff6bd"/>${mountains}${woods(24)}
    <path d="M0 160H480V252H0Z" fill="#39846f"/><path d="M0 208 480 173V191L0 239Z" fill="#67aa84"/>
    <path d="M0 198 480 166M0 250 480 202" stroke="#f6dfad" fill="none" stroke-width="3"/>
    <path d="M53 145Q134 13 260 63" fill="none" stroke="#fffce1" stroke-width="4" stroke-linecap="round"/>
    <path d="M260 63Q336 94 378 162" fill="none" stroke="#ffe986" stroke-width="4" stroke-dasharray="7 8"/>
    ${[[53,145],[134,70],[231,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff6de" stroke="#244445" stroke-width="2"/>`).join('')}
    <g transform="translate(379 162) rotate(-26)">
      <path d="M-21 65 -25 36 18 34 24 65Z" fill="#203d54"/>
      <path d="M-29 25Q-49 11-38-22Q-34-36-25-25L-20-20V-30Q-14-47-6-30Q7-48 13-25Q25-38 29-13V7Q48-4 48 5L21 34Z" fill="#cf703c" stroke="#673e2c" stroke-width="4"/>
      <path d="M-17 31Q-36 3-20-12Q1-26 21 7L8 24Z" fill="#73432c"/>
    </g>
    <g transform="translate(${later?'376 157':'260 63'})"><circle r="16" fill="#fff7db" stroke="#86442e" stroke-width="3"/>
    <path d="M-13-8Q2 0-12 9M13-8Q-2 0 12 9" fill="none" stroke="#c75a31" stroke-width="3"/></g>`);
}

export function sky(swerve){
  const track=swerve?'M30 166Q90 21 181 109T336 98Q375 42 435 78':'M31 158 435 78';
  return scene('空中的熱點'+(swerve?'來回轉向':'直行')+'，虛線標出已經過的位置',`
    <circle cx="102" cy="68" r="34" fill="#fff2bf" opacity=".72"/>${winds}
    <g transform="translate(0,90)">${mountains}</g>
    <path d="M0 226 114 200 197 212 271 201 350 229 480 188V252H0" fill="#254d5f"/>
    <path d="${track}" fill="none" stroke="#174962" stroke-width="6" opacity=".77"/>
    <path d="${track}" fill="none" stroke="#ffecae" stroke-width="4" stroke-dasharray="10 7"/>
    <circle cx="435" cy="78" r="40" fill="url(#hot)"/>
    <g transform="translate(26 192) rotate(-8)"><path d="m0 0 33-4 24-28 15-4-10 30 61-5 42-45 18-2-19 45 91 2 22 6-24 8-90 2 24 33-18 2-46-32-60-1 13 19-13-2-27-18-30-1Z" fill="#224450" stroke="#173746" stroke-width="2"/>
    <path d="M16-4 221-12Q235-23 253-12L274-5 68 0Z" fill="url(#skin)"/>
    <path d="M221-13q13-9 26 0Z" fill="#348392"/>
    <path d="M40-11 55-29H67L64-22H53Z" fill="#e58547"/></g>`,'#1f6493','#b4ddd9');
}

export function coast(deep){
  const bottom=deep?226:166;
  return scene('海面上方低空飛行的示意輪廓。'+(deep?'海床變深，離水面的高度不變':'海床較淺，飛行物位在空中'),`
    <circle cx="383" cy="60" r="35" fill="#ffedb4"/>
    ${winds}
    <path d="M0 88 33 74 59 79 118 118H0ZM300 118 421 101 450 78 480 65V118" fill="#4c7c7c"/>
    <path d="M0 117H480V252H0Z" fill="#176781"/>
    <path d="M0 117H480V252H0Z" fill="url(#grid)"/>
    <path d="M0 117${repeat(20,()=> 'q6 -5 12 0t12 0')}" stroke="#b9f0e6" fill="none" stroke-width="4"/>
    <path d="M0 150Q80 ${bottom+20} 172 ${bottom}T360 ${bottom}L480 ${bottom-20}V252H0" fill="#615743"/>
    <path d="M0 150Q80 ${bottom+20} 172 ${bottom}T360 ${bottom}L480 ${bottom-20}" fill="none" stroke="#d2aa6a" stroke-width="7"/>
    <path d="M65 84H161" fill="none" stroke="#ffe0ad" stroke-width="4" stroke-dasharray="29 9"/>
    <path d="m160 75h24l-13-14h13l22 14h69l27 8-27 8h-69l-18 13h-14l11-13h-25Z" fill="#274956"/>
    <path d="M163 77H275L299 83H163Z" fill="#f3ecda"/><path d="M185 77H194V90H185Z" fill="#e6703a"/>
    <path d="M324 84H352M338 84V115M324 115H352" stroke="#fffce6" stroke-width="5" fill="none"/>
    <path d="M324 125H352M338 125V${bottom-7}M324 ${bottom-7}H352" stroke="#74efdf" stroke-width="4" fill="none"/>
  `,'#3f86a1','#ffca8a');
}
