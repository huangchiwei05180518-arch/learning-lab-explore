// Four original, self-contained cut-paper illustrations. No texture or font request.
const sky=`
  <defs>
    <linearGradient id="evening" x2="0" y2="1">
      <stop stop-color="#244065"/><stop offset=".52" stop-color="#bb7977"/><stop offset=".82" stop-color="#ffc181"/>
    </linearGradient>
    <linearGradient id="street" x2=".1" y2="1">
      <stop stop-color="#714c63"/><stop offset="1" stop-color="#192942"/>
    </linearGradient>
  </defs>
  <path fill="url(#evening)" d="M0 0h420v238H0z"/>
  <circle cx="264" cy="112" r="48" fill="#ffdd9c"/>
  <path d="M0 58h33q20-13 48 0l111 3H0m204 19h79q12-8 28-3l109 4H204" fill="#f5c0a1" opacity=".43"/>
  <path d="M0 145l36-23 13 1 45-13 39 18 43 3 47-23 51 19 57-16 89 14v78H0" fill="#875d6e"/>
  <path d="M0 106h30v42h26v-15h46v12h32v-21h22v18h9v-24h31v27h25v-11h35v6h36v-14h82V91h31v22h15v74H0" fill="#514565"/>
  <path stroke="#ffc683" stroke-width="4" stroke-dasharray="3 6" d="M7 115h20m-20 9h20m145 3h18m-18 9h18m190-32h15m-15 8h15"/>
  <path d="M0 177h420v61H0z" fill="url(#street)"/>
  <path d="M141 238l81-61 18 0-45 61m12 0 44-61h6l-35 61" fill="#ffae86" opacity=".28"/>
  <path stroke="#e8ad91" opacity=".45" d="M0 188h420M0 207h420M5 226h410"/>`;
function lamp(x,y){
  return `<g transform="translate(${x} ${y})">
    <path d="M0 0v63m-5 0H5M-7-9H7" stroke="#1c2940" stroke-width="4"/>
    <path d="M-6-10 0-17l6 7" fill="#1c2940"/><path d="M-5-7H5L3 3h-6" fill="#ffe799"/>
    <circle cy="-3" r="15" fill="#ffd79d" opacity=".15"/></g>`;
}
const plaza=`
  <path d="M24 176v-57l43-15 70 16v56" fill="#293452"/>
  <path d="M57 175V69l48-14 23 18v102" fill="#d78159"/>
  <path d="M57 175V69l17 5v101m32 0V69l22 4v102" fill="#873e49"/>
  <path d="M54 70 91 29l37 41 5 5H49z" fill="#203650"/><path fill="#41617b" d="M91 29 54 70h25z"/>
  <path d="M91 17v18M50 75h81M56 115h70" stroke="#162b45" stroke-width="4"/>
  <circle cx="91" cy="94" r="16" fill="#ffe2a5" stroke="#762f31" stroke-width="4"/>
  <path d="M79.6 97.7 91 94l1.4 8.9" fill="none" stroke="#5c3942" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M81 172v-35a10 10 0 0 1 20 0v35" fill="#382c45"/><path d="M91 129v14M65 87v18m52-18v18" stroke="#ffc975" stroke-width="4"/>
  <path d="M211 171v-43l85-33 94 34v42" fill="#c5674f"/>
  <path d="M294 103l96 26v42h-96" fill="#793f49"/>
  <path d="m201 130 94-43 102 39v8l-102-21-94 25z" fill="#18354b"/>
  <path d="m211 135 84-21v7l-84 19z" fill="#ffd080"/>
  ${[0,1,2,3].map(i=>`<path d="M${222+i*41} 171v-21a16 16 0 0 1 32 0v21" fill="#26354b" stroke="#ffad74" stroke-width="3"/>`).join('')}
  <path d="M205 172h185m-191 5h199" stroke="#36304b" stroke-width="5"/>
  <path d="M310 157c12-13-15-15-7-35-29-15-10-38-30-48-29 0-38-13-28-26-22-22-8-43 10-52h135c21 33-18 54-52 48 2 17-13 19-21 29 25 15 26 31 7 49 5 10 0 27-14 35" fill="#41425c" opacity=".85"/>
  <path d="M308 149c-14-19 9-37-13-50-5-30-49-15-36-44-23-3-47-4-40-28-31-15-97-1-113-31h131c-10 33 69 21 40 60 30 5 12 21 27 30 29 14 3 28 13 43z" fill="#b4a4aa" opacity=".57"/>
  ${lamp(169,117)}${lamp(402,129)}
  <path d="M0 186c43-13 44-3 70 5 27 9 28 31 82 47H0m420-56c-54 6-58 41-107 56h107" fill="#17283d"/>`;

const violin=`
  <path d="M0 0h420v238H0" fill="#172743"/>
  <path d="M0 0h81l-8 238H0m420 0h-84L319 0h101" fill="#71313b"/>
  <path d="M0 0q25 144 114 172Q74 176 71 238H0m420 0h-64q-2-54-41-66 73-38 84-172" fill="#ab4241"/>
  <path d="M0 191h420v47H0z" fill="#613b41"/>
  <path d="M162 0 24 204q128 46 375 0L254 0" fill="#ebb36b" opacity=".23"/>
  <ellipse cx="213" cy="207" rx="144" ry="17" fill="#e19259"/>
  <ellipse cx="219" cy="211" rx="92" ry="7" fill="#643443" opacity=".75"/>
  <g stroke="#261e32" stroke-linecap="round" stroke-width="8">
    <path d="m161 126-9 82m102-84 12 83M144 53l29 151m98-152-33 151"/>
    <path d="M145 42q59-19 126 1l-4 47q-56-15-117-2Z" fill="#c25b3d"/>
    <path d="M137 132q71-14 139 1v15q-60 8-138-1z" fill="#8c4240"/>
  </g>
  <path fill="#f2a955" d="M151 46q59-15 115 0l-1 4q-59-9-114 1m-10 84q68-10 130 1l1 6q-60-6-131-3"/>
  <g transform="translate(201 103)rotate(39)" stroke="#482237" stroke-width="3" stroke-linejoin="round">
    <path d="M-4-97h8v84h-8z" fill="#ffce79"/>
    <path d="M-16-20q-8-22 16-22t16 22q-10 9 4 17C39 26 6 41-12 31Q-36 20-20-3q11-9 4-17Z" fill="#ec7e37"/>
    <path d="M-14-9Q-6-4-13 3m25-12Q4-4 11 3M-8 23H7M-3-100l-1 77h8v-77" fill="none"/>
    <path d="M-8-87H8m-16 7H8"/><circle cy="-99" r="6" fill="#ffc869"/>
    <path stroke="#fff6b5" stroke-width="1.7" d="M0-89v111m-10-29h20"/>
  </g>
  <path d="M124 133 279 117" stroke="#ffdd8b" stroke-width="3"/>`;

const list=`
  <path d="M0 193q47-74 115-57l-5 102H0m420-63q-48-27-83-19l-5 82h88" fill="#17384a"/>
  ${lamp(95,110)}${lamp(336,118)}
  <g transform="rotate(-6 202 129)">
    <rect x="134" y="18" width="158" height="214" rx="12" fill="#183148"/>
    <path d="M146 35h134v178H146z" fill="#ffedca"/>
    <path d="M182 22h61v21h-61" fill="#ca5e3d"/><circle cx="212" cy="24" r="10" fill="#ca5e3d"/>
    <path d="M162 64h58" stroke="#214559" stroke-width="7"/>
    ${[91,116,141,166,191].map((y,i)=>`<g transform="translate(164 ${y})">
      <path d="M0 0h13v-13H0Z" stroke="#888382" stroke-width="1.5" fill="none"/>
      <path d="M22-5h${i%2?48:67}" stroke="#c39e7e" stroke-width="4"/>
      ${i!==2?'<path d="m2-8 5 5 9-12" stroke="#086057" fill="none" stroke-width="3"/>':''}</g>`).join('')}
    <ellipse cx="206" cy="135" rx="59" ry="14" stroke="#bf4226" fill="none" stroke-width="3"/>
    <path d="m262 179 51-115 9 4-52 115-11 12z" fill="#ffa63e" stroke="#714141" stroke-width="3"/>
  </g>`;
function figure(x,y,s,color){
  return `<g transform="translate(${x} ${y})scale(${s})">
    <path d="M-11 22-17 85h9L4 45 14 85h10L13 20" fill="#13263d"/>
    <path d="M-13-11q12-13 24-3l19 34-6 6L11 13l6 23h-34l5-32-17 13-5-6Z" fill="${color}"/>
    <circle cy="-28" r="13" fill="#ffc294"/>
    <path d="M-10-16q-14-24 7-28 13-4 19 11L5-35-4-28v12Z" fill="#162841"/>
  </g>`;
}
const dusk=`
  <path d="M0 122 108 83l69 23v8H0m0 0h124v62H0" fill="#1e3549"/>
  <path stroke="#f9ac64" stroke-width="6" stroke-dasharray="16 6" d="M7 134h107"/>
  <path d="M0 28q198 105 420 11" stroke="#173645" fill="none" stroke-width="2"/>
  ${Array.from({length:12},(_,i)=>`<circle cx="${15+i*35}" cy="${83-1.5*(i-5.7)**2}" r="3.5" fill="#ffecab"/>`).join('')}
  ${lamp(133,120)}${lamp(371,128)}
  <ellipse cx="234" cy="208" rx="76" ry="5" opacity=".7" fill="#39263b"/>
  ${figure(185,112,1.12,'#145462')}${figure(240,143,.76,'#df5840')}${figure(300,137,.82,'#e2a341')}
  <path d="M173 97q22 14 43-16" fill="none" stroke="#137480" stroke-width="10" stroke-linecap="round"/>
  <path d="M0 232q128-42 163 6H0m420-30-110 30h110" fill="#182941"/>`;

const views={clock:sky+plaza,violin,list:sky+list,dusk:sky+dusk};
export function illustration(scene){
  return `<svg viewBox="0 0 420 238" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${views[scene]}</svg>`;
}
