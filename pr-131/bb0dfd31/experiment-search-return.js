(() => {
  const back = document.querySelector('[data-experiment-search-return]');
  const params = new URLSearchParams(location.search);
  const landmark = /^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/knowledge-city(?:\.html)?$/.test(location.pathname) &&
    ['island-station','old-taichung-station','fire-station'].includes(params.get('exhibit'));
  const source = params.get(landmark ? 'searchReturn' : 'returnTo');
  if (!back || !source) return;
  try {
    const url = new URL(source, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
    if (url.origin !== location.origin || url.username || url.password || !['/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/articles', '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/articles.html'].includes(url.pathname)) return;
    back.href = url.pathname + url.search + url.hash;
    back.textContent = '回搜尋結果';
    back.hidden = false;
  } catch {}
})();