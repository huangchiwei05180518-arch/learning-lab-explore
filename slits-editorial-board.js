(()=>{
'use strict';
const figure=document.querySelector(".slits-amplitude"),buttons=[...document.querySelectorAll("[data-slits-choice]")],arrow=document.querySelector("[data-slits-arrow]"),sum=document.querySelector("[data-slits-sum]"),result=document.querySelector("[data-slits-result]");
  buttons.forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{
    const same=b.dataset.slitsChoice==="same";
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button===b)));
    figure.hidden=false;figure.dataset.slitsState=same?"same":"opposite";arrow.textContent=same?"→":"←";sum.textContent=same?"→→":"0";
    result.textContent=same?"等長同向的振幅疊加，合成長度是單支的兩倍，機率變成單開一條縫時的 4 倍：這裡是亮帶。":"等長反向的振幅互相抵銷，合成長度為零，理想情況下電子不會落在這裡：這裡是暗帶。";
  });});
})();
