// Preserve links to the original slideshow after introducing its home page.
if (/^#(?:page=\d+|sources|phases)$/.test(location.hash)) {
  location.replace('moon.html' + location.hash);
}

for (const shelf of document.querySelectorAll('[data-home-shelf]')) {
  const track = shelf.querySelector('.home-track');
  const controls = shelf.querySelector('.home-shelf-controls');
  const previous = controls.querySelector('[data-shelf-prev]');
  const next = controls.querySelector('[data-shelf-next]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function updateControls() {
    const limit = track.scrollWidth - track.clientWidth;
    controls.hidden = limit < 2;
    track.tabIndex = controls.hidden ? -1 : 0;
    previous.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft >= limit - 2;
  }

  function move(direction) {
    const [first, second] = track.children;
    if (!second || controls.hidden) return;
    const step = second.offsetLeft - first.offsetLeft;
    const gap = step - first.offsetWidth;
    const visible = Math.max(1, Math.floor((track.clientWidth + gap + 1) / step));
    track.scrollBy({left: direction * visible * step, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', updateControls, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.target !== track || controls.hidden || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  new ResizeObserver(updateControls).observe(track);
  updateControls();
}
