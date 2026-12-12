/* Follow the selected dot, then change scale. The two snapshots are the actual
   current galaxy view and the actual new solar view, not a second star model. */
window.galaxyArrival = (() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let close = null;
  const stop = () => close?.();
  function snapshot(canvas) {
    const copy=document.createElement('canvas');
    copy.width=canvas.width; copy.height=canvas.height;
    const ctx=copy.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(canvas,0,0);
    return copy;
  }
  function capture(canvas, from) {
    stop();
    if (motion.matches || !canvas.animate || !canvas.width || !canvas.height) return null;
    let galaxy;
    try {galaxy=snapshot(canvas)} catch {return null}
    if (!galaxy) return null;
    const oldWidth=canvas.clientWidth||canvas.width, oldHeight=canvas.clientHeight||canvas.height;
    return to => {
      let solar;
      try {solar=snapshot(canvas)} catch {return}
      if (!solar || motion.matches) return;
      const scene=canvas.parentElement, layer=document.createElement('div');
      layer.className='arrival-layer'; layer.setAttribute('aria-hidden','true');
      layer.append(solar,galaxy); canvas.after(layer);
      // The solar layout has a different drawing area from the galaxy layout.
      const originX=from.x*(canvas.clientWidth||canvas.width)/oldWidth;
      const originY=from.y*(canvas.clientHeight||canvas.height)/oldHeight;
      galaxy.style.transformOrigin=originX+'px '+originY+'px';
      solar.style.transformOrigin=to.x+'px '+to.y+'px';
      const dx=to.x-originX,dy=to.y-originY;
      const travel=(fraction,scale)=>'translate('+dx*fraction+'px,'+dy*fraction+'px) scale('+scale+')';
      const effects=[], options={duration:1080,easing:'linear',fill:'both'};
      const finish=()=>{
        if (close!==finish) return;
        close=null; for(const animation of effects) animation.cancel();
        layer.remove(); scene.classList.remove('arriving');
      };
      close=finish; scene.classList.add('arriving');
      try {
        effects.push(galaxy.animate([
          {offset:0,transform:travel(0,1),opacity:1,easing:'ease-in'},
          {offset:.52,transform:travel(.88,3.0),opacity:1,easing:'ease-out'},
          {offset:.79,transform:travel(1,4.5),opacity:0},
          {offset:1,transform:travel(1,4.5),opacity:0}
        ],options));
        effects.push(solar.animate([
          {offset:0,transform:'scale(.10)',opacity:0},
          {offset:.48,transform:'scale(.10)',opacity:0,easing:'ease-out'},
          {offset:.81,transform:'scale(.82)',opacity:1,easing:'ease-out'},
          {offset:1,transform:'scale(1)',opacity:1}
        ],options));
        Promise.all(effects.map(a=>a.finished)).then(finish,finish);
      } catch {finish()}
    };
  }
  motion.addEventListener?.('change',e=>{if(e.matches)stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop); window.addEventListener('resize',stop);
  return {capture,stop};
})();
