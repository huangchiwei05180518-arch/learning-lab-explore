(() => {
  const reader = document.getElementById("slits-reading");
  if (!reader) return;
  const sync = () => document.body.classList.toggle("slits-reading-open",reader.open);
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
  const figure=document.querySelector(".slits-amplitude"),buttons=[...document.querySelectorAll("[data-slits-choice]")],arrow=document.querySelector("[data-slits-arrow]"),sum=document.querySelector("[data-slits-sum]"),result=document.querySelector("[data-slits-result]");
  buttons.forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{
    const same=b.dataset.slitsChoice==="same";
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button===b)));
    figure.hidden=false;figure.dataset.slitsState=same?"same":"opposite";arrow.textContent=same?"→":"←";sum.textContent=same?"→→":"0";
    result.textContent=same?"等長同向的振幅加成，兩支振幅的合成長度變成單支的兩倍。":"等長反向的振幅抵銷，理想情況下總振幅為零；這個位置形成暗帶。";
  });});
})();
