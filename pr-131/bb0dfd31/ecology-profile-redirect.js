// Keep the standalone scene URLs as entry points to the shared landscape.
(() => {
  const from = new URL(location.href);
  const {scene, overview, skipHash, keepHash} = document.currentScript.dataset;
  if (from.hash === skipHash) return;
  const target = new URL('ecology-profile.html', from);
  const mountainZones = {peak:'ridge', grass:'grass', forest:'conifer', mixed:'mixed', broad:'broadleaf'};
  const zone = from.hash.slice(1);
  const id = scene === 'ecosystem-alpine' && Object.hasOwn(mountainZones, zone)
    ? 'ecosystem-' + mountainZones[zone]
    : scene;
  if (id) target.searchParams.set('scene', id);
  if (id) {
    for (const name of ['ecoWater', 'ecoTide']) {
      const level = from.searchParams.get(name);
      if (level === 'low' || level === 'high') target.searchParams.set(name, level);
    }
    if (from.searchParams.get('ecoEntry') === 'island') target.searchParams.set('ecoEntry', 'island');
  }
  const mapAnchor = overview !== undefined && /^#map-text-[a-z-]+$/.test(from.hash);
  if (mapAnchor || (from.hash && keepHash?.split(' ').includes(from.hash))) target.hash = from.hash;
  for (const name of ['from', 'via', 'group', 'mapText', 'band', 'ecoPoint', 'ecoReading', 'ecoTrail', 'ecoTrailStop', 'searchReturn']) {
    const value = from.searchParams.get(name);
    if (value) target.searchParams.set(name, value);
  }
  const focus = from.searchParams.get('ecoFocus');
  if (target.searchParams.has('ecoPoint') && ['list','map'].includes(focus)) {
    target.searchParams.set('ecoFocus', focus);
  }
  location.replace(target);
})();
