(() => {
  const reader = document.getElementById("amp-reading");
  if (!reader) return;
  const sync = () => document.body.classList.toggle("amp-reading-open",reader.open);
  const originalTarget = hash => {
    try { const id=decodeURIComponent(hash.replace(/^#/,""));const target=document.getElementById(id);
      const n=/^page=(\d+)(?:\.\d+)?$/.exec(id);
      if(n) { const sections=[...document.querySelectorAll("main.article-flow section.story-section")]; const section=sections[Math.max(0,Math.min(Number(n[1])-1,sections.length-1))]; return reader.contains(section); }
      return Boolean(target && reader.contains(target)); } catch {return false;}
  };
  const params=new URLSearchParams(location.search);
  const hasContext=["from","fromCard","resume","searchReturn","graphConcept","graphReader","seriesReturn","readingReturn","returnTo"].some(k=>params.has(k));
  reader.open=Boolean(originalTarget(location.hash)||hasContext);
  reader.addEventListener("toggle",sync);sync();
  function revealHash(){if(originalTarget(location.hash)){reader.open=true;sync();}}
  addEventListener("hashchange",revealHash);addEventListener("pageshow",revealHash);
  document.addEventListener("click",e=>{const a=e.target.closest?.('a[href^="#"]');if(a&&originalTarget(a.getAttribute("href"))){reader.open=true;sync();}},true);
  const figure=document.querySelector(".amp-flow"),buttons=[...document.querySelectorAll("[data-amp-choice]")],connector=document.querySelector("[data-amp-connector]"),operation=document.querySelector("[data-amp-operation]"),outcome=document.querySelector("[data-amp-outcome]"),result=document.querySelector("[data-amp-result]");
  buttons.forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{
    const marked=b.dataset.ampChoice==="marked";
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button===b)));
    figure.hidden=false;figure.dataset.ampMode=marked?"marked":"indistinguishable";
    connector.textContent=marked?"↓　兩個可區分的結果　↓":"↓　同一偵測結果　↓";
    operation.textContent=marked?"各自算機率 → 再把機率相加":"先合成振幅 → 再算機率";
    outcome.textContent=marked?"仍有落點機會":"理想相消";
    result.textContent=marked?"完整路徑資訊使兩個結果可區分；合看所有落點時，這格的機率要各自計算後相加。":"兩條路徑無法區分時，等長反向的振幅先合成，在理想情況下相消，這格的偵測機率為零。";
  });});
})();
