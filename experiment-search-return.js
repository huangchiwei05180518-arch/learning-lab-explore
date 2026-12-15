(() => {
  const back = document.querySelector('[data-experiment-search-return]');
  const params = new URLSearchParams(location.search);
  const landmark = /^\/learning-lab-explore\/knowledge-city(?:\.html)?$/.test(location.pathname) &&
    ['island-station','old-taichung-station','fire-station'].includes(params.get('exhibit'));
  const source = params.get(landmark ? 'searchReturn' : 'returnTo');
  if (!back || !source) return;
  try {
    const url = new URL(source, location.origin + '/learning-lab-explore/');
    if (url.origin !== location.origin || url.username || url.password || !['/learning-lab-explore/articles', '/learning-lab-explore/articles.html'].includes(url.pathname)) return;
    back.href = url.pathname + url.search + url.hash;
    back.textContent = '回搜尋結果';
    back.hidden = false;
  } catch {}
})();
