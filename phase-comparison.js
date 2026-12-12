// Keep one set of real controls: no mirrored inputs, duplicate IDs, or second experiment.
export function dockPhaseComparison(group,slot,media) {
  const anchor=group.nextElementSibling;
  const home=group.parentElement;
  const presets=group.querySelector('.phase-presets');
  function sync(){
    const parent=media.matches ? slot : home;
    if(group.parentElement===parent)return;
    const focused=group.ownerDocument.activeElement;
    const restore=focused&&group.contains(focused);
    if(media.matches){slot.append(group);group.prepend(presets)}
    else{home.insertBefore(group,anchor);group.append(presets)}
    if(restore)focused.focus({preventScroll:true});
  }
  sync();
  media.addEventListener('change',sync);
}
export function describePhaseControls(slider,buttons,angle,name,percent){
  const degree=Math.round(angle),value=degree+' 度，'+name+'，可見月面受光約 '+percent+'%';
  if(slider.getAttribute('aria-valuetext')!==value)slider.setAttribute('aria-valuetext',value);
  for(const button of buttons){
    const selected=String((angle%360)===Number(button.dataset.angle));
    if(button.getAttribute('aria-pressed')!==selected)button.setAttribute('aria-pressed',selected);
  }
}

// Overview camera points at the origin. Along its horizontal axis the Sun model
// extends to x=12.7; leave a little margin for its label in a portrait canvas.
export function phoneOverviewScale(width,height){
  if(!(width>0&&height>0))return 1;
  return Math.max(1,14.2/(Math.hypot(12,19)*Math.tan(21*Math.PI/180)*width/height));
}
