// Preserve old water-side bookmarks without an intermediate page or arbitrary redirect.
(() => {
  function settle() {
    if(location.hash!=='#nearshore')return;
    const params=new URLSearchParams(location.search),dest=new URL('ecosystem-nearshore.html#nearshore',location.href);
    if(params.get('from')==='eco-map'){
      dest.searchParams.set('from','eco-map');
      for(const [key,accepted] of [['group',['land','fresh','shore','sea']],['mapText',['intertidal','nearshore']]]){
        const value=params.get(key);if(accepted.includes(value))dest.searchParams.set(key,value);
      }
    }
    location.replace(dest.href);
  }
  settle();window.addEventListener('hashchange',settle);
})();
