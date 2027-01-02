// One observation can be opened from a hotspot or the scene's text alternative.
// Keep only known identifiers, in this tab and in this scene; no account or tracking.
window.sceneObservations = function (storageKey, ids, sharedIds = ids, onChange) {
  const allowed = new Set(ids), shared = new Set(sharedIds), seen = new Set();
  const progress = document.querySelector('#progress');
  const nextStory = document.querySelector('[data-scene-next]');
  const buttons = [...document.querySelectorAll('button[data-species]')];
  function restore() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
      if (Array.isArray(stored)) for (const id of stored) if (shared.has(id)) seen.add(id);
    } catch {} // Reading may be unavailable; this page still works.
  }
  function paint() {
    const opened = [...allowed].filter(id=>seen.has(id)).length;
    if (progress) progress.textContent = '已開啟 '+opened+' / '+allowed.size+' 張觀察卡';
    if (nextStory) nextStory.hidden = opened !== allowed.size;
    for (const button of buttons) {
      if (!seen.has(button.dataset.species)) continue;
      button.classList.add('visited');
      button.setAttribute('aria-description','觀察卡已開啟');
      const mark = button.querySelector('i');
      if (mark) mark.textContent='✓';
    }
    onChange?.(opened, allowed.size, seen);
  }
  function refresh() { restore(); paint(); }
  refresh();
  window.addEventListener('pageshow',refresh);
  return (id) => {
    if (!allowed.has(id)) return;
    restore();
    seen.add(id);
    try {sessionStorage.setItem(storageKey,JSON.stringify([...seen]))} catch {}
    paint();
  };
};
