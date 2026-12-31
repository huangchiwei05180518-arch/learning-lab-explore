// Tiny, unscaled silhouettes to identify each case. All artwork is original.
const outlines={
  stinger:`<g transform="rotate(-9 100 36)">
    <path d="M12 26h169v19H12z" fill="#95ad8a"/>
    <path d="M18 29H177" stroke="#ced6b9" stroke-width="4"/>
    <path d="M45 26v19m95-19v19" stroke="#405e50" stroke-width="10"/>
    <path d="M14 21V50M180 21V50" stroke="#647c6f" stroke-width="12"/>
    <path d="M101 44h47l-5 12h-20l-8 9h-9l4-12h-9ZM143 26V13h16v13" fill="#83998d"/>
    <path d="M69 26V45" stroke="#f8bb57" stroke-width="4"/></g>`,
  patriot:`<path d="M23 53H182V61H23Z" fill="#cdbb90"/>
    <path d="M67 49H139V55H67Z" fill="#908a73"/>
    <path d="M42 49 88 9 134 49Z" stroke="#a0987e" stroke-width="5" fill="none"/>
    <path d="M124 55 144 19H154L143 55" fill="#d4c6aa"/>
    <path d="M31 15 102 6 117 39 42 46Z" fill="#a28b61" stroke="#d7bd91" stroke-width="3"/>
    <path d="M45 23 99 16M48 30 102 24M50 38 105 32" stroke="#d6bc8e" stroke-width="4"/>
    <path d="M147 15H185V44H148Z" fill="#73836f"/><path d="M157 21H178V32H157Z" fill="#264849"/>
    <path d="M115 58H69" stroke="#646251" stroke-width="9"/>
    <g stroke="#555849" fill="#c6c794" stroke-width="5"><circle cx="45" cy="61" r="7"/><circle cx="64" cy="61" r="7"/><circle cx="164" cy="61" r="7"/></g>`,
  aim:`<path d="M24 30 15 11H28L49 30H150L161 24 160 30H180Q198 36 180 42H160L161 48 150 42H49L28 61H15L24 42H15V30Z" fill="#dce1de"/>
    <path d="M135 30H180Q198 36 180 42H135Z" fill="#96a6ae"/>
    <path d="M15 38H178" stroke="#829ca9" stroke-width="3"/>
    <path d="M111 30V42" stroke="#fbb35b" stroke-width="6"/>`,
  hf:`<path d="M7 27H34L24 13H36L59 27H97L82 6H93L128 27H162L196 36 162 45H128L93 66H82L97 45H59L36 59H24L34 45H7Z" fill="#92b3bc"/>
    <path d="M9 29H158V38H9Z" fill="#cad5ce"/><path d="M36 36H117L113 46H30Z" fill="#7f9196"/>
    <path d="M146 27V45" stroke="#f2b55e" stroke-width="5"/>`
};
const cases={
 'camp-compare':[['stinger','刺針 · 感測'],['patriot','愛國者 · 預測']],
 'air-sidewinder':[['aim','響尾蛇 · AIM-9X']],
 'port-hf3':[['hf','雄風三型 · HF-3']]
};
export function profiles(key,index){
  const entries=cases[key];
  if(!entries)return '';
  return `<div class="shelf" role="group" aria-label="器材輪廓示意，非同比例">
    ${entries.map(([id,label],i)=>`<div class="${index==null||index===i?'viewing':''}">
      <svg viewBox="0 0 200 72" aria-hidden="true">${outlines[id]}</svg><span>${label}</span>
    </div>`).join('')}</div>`;
}
