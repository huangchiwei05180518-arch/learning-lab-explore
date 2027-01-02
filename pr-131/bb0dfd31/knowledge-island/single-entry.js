(() => {
  const from = new URL(location.href);
  const code = from.searchParams.get('county')?.toUpperCase();
  const county = Object.hasOwn(window.ISLAND_COUNTIES ?? {}, code) ? code : null;
  if (!county) return;
  const link = document.getElementById('world-entry');
  const target = new URL(link.href);
  target.searchParams.set('county', county);
  link.href = target.href;
  if (from.hash === '#city-entry') location.replace(target.href);
})();
