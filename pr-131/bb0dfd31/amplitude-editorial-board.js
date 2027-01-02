(()=>{
'use strict';
const figure=document.querySelector(".amp-flow"),buttons=[...document.querySelectorAll("[data-amp-choice]")],connector=document.querySelector("[data-amp-connector]"),operation=document.querySelector("[data-amp-operation]"),outcome=document.querySelector("[data-amp-outcome]"),result=document.querySelector("[data-amp-result]");
  buttons.forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{
    const marked=b.dataset.ampChoice==="marked";
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button===b)));
    figure.hidden=false;figure.dataset.ampMode=marked?"marked":"indistinguishable";
    connector.textContent=marked?"↓　兩個可以分辨的結果　↓":"↓　同一個偵測結果　↓";
    operation.textContent=marked?"各自算機率 → 再把機率相加":"先合成振幅 → 再算機率";
    outcome.textContent=marked?"0.1² + 0.1² = 0.02（2%）":"|0.1 + (−0.1)|² = 0";
    result.textContent=marked?"記下路徑後，兩條路成了可以分辨的結果：各自平方成機率再相加，這格是 2%，暗帶消失。":"兩條路無法分辨：等長反向的振幅先相加，抵銷為零，這格的機率是 0，是暗帶。";
  });});
})();
