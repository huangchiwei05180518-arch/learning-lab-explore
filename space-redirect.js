// Compatibility for bookmarks to the retired Moon hub. Never delete old URLs.
(() => {
 const destinations={earth:'moon.html#page=3',surface:'moon.html#page=4',history:'moon.html#page=7',research:'moon-research.html#page=5',reading:'moon.html#page=1',explore:'moon.html#page=1'};
 let name=location.hash.slice(1);try{name=decodeURIComponent(name)}catch{}name=name.replace(/^(panel-|tab-)/,'');
 const dest=new URL(Object.hasOwn(destinations,name)?destinations[name]:'moon.html#page=1',location.href);
 const old=new URLSearchParams(location.search);
 if(['paged','scroll'].includes(old.get('mode')))dest.searchParams.set('mode',old.get('mode'));
 if(old.get('from')==='galaxy')dest.searchParams.set('from','galaxy');
 const path=dest.pathname+dest.search+dest.hash;
 const a=document.getElementById('destination');a.href=path;
 location.replace(path);
})();
