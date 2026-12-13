(()=>{
  const entry=document.getElementById('quantum-enter-3d');
  const target=new URL(entry.href);
  const incoming=new URL(location.href).searchParams.get('returnTo');
  target.searchParams.set('returnTo',incoming||'quantum.html#experiment');
  entry.href=target.href;
})();
