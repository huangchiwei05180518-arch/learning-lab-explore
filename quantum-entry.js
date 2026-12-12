(()=>{
  const entry=document.getElementById('quantum-enter-3d');
  const target=new URL(entry.href);
  const incoming=new URL(location.href).searchParams.get('returnTo');
  if(incoming)target.searchParams.set('returnTo',incoming);
  entry.href=target.href;
})();
