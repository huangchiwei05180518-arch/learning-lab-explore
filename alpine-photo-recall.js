/* Keep the observation and its landscape in one reading stop. Without dialog
   support the same native link still opens the original credited image. */
(() => {
  const trigger=document.querySelector('a[data-alpine-recall]');
  const photo=document.getElementById('alpine-photo-recall');
  if (!trigger || !photo || typeof photo.showModal!=='function') return;
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',photo.id);
  trigger.addEventListener('click',event=>{
    if (event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!photo.open) photo.showModal();
  });
  photo.addEventListener('close',()=>trigger.focus({preventScroll:true}));
})();
