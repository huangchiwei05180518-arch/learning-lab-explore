(()=>{
'use strict';
const figure=document.querySelector(".slits-amplitude"),buttons=[...document.querySelectorAll("[data-slits-choice]")],arrow=document.querySelector("[data-slits-arrow]"),sum=document.querySelector("[data-slits-sum]"),result=document.querySelector("[data-slits-result]");
  buttons.forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{
    const same=b.dataset.slitsChoice==="same";
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button===b)));
    figure.hidden=false;figure.dataset.slitsState=same?"same":"opposite";arrow.textContent=same?"→":"←";sum.textContent=same?"→→":"0";
    result.textContent=same?"等長同向的振幅加成，兩支振幅的合成長度變成單支的兩倍。":"等長反向的振幅抵銷，理想情況下總振幅為零；這個位置形成暗帶。";
  });});
})();
