(()=>{
'use strict';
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
