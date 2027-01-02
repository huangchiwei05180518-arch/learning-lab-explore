// The slider resolves one degree. Remember the displayed degree, not playback,
// private browser storage or camera position. A fresh entry still opens at 90°.
export function phaseFrom(url) {
  const raw = url.searchParams.get('angle');
  return raw !== null && /^\d{1,3}$/.test(raw) && Number(raw) <= 360 ? Number(raw) : 90;
}
export function withPhase(url, angle) {
  const degree = Math.round(angle);
  if (!Number.isFinite(degree) || degree < 0 || degree > 360 ||
      url.searchParams.get('angle') === String(degree) ||
      (!url.searchParams.has('angle') && degree === 90)) return null;
  const next = new URL(url.href);
  next.searchParams.set('angle',String(degree));
  return next;
}
