import { bodyReturn, fromBloodCheck } from './human-body-state.js?v=blood-return-2';

const page = new URL(location.href);
const saved = bodyReturn(page.searchParams.get('bodyReturn'), page);
if (saved) {
  for (const link of document.querySelectorAll('[data-body-return]')) {
    const target = new URL(saved);
    if (link.hasAttribute('data-blood-check') && target.searchParams.get('system') === 'circulation') {
      target.searchParams.set('bloodReading', 'check');
    }
    link.href = target.pathname + target.search;
    link.textContent = '回到剛才的人體視角';
  }
  if (page.pathname.replace(/\.html$/, '') === '/learning-lab-explore/human-circulation' &&
      page.hash === '#check' && fromBloodCheck(saved)) {
    const heading = document.querySelector('#check > h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  }
}
